const mqtt = require('mqtt');
const { mqttConfig, topics } = require('../config/mqtt');
const TestGas = require('../models/testgas');
const TestDHT = require('../models/testdht');
const TestLog = require('../models/testlog');
const TestAnemo = require('../models/testanemo');
const TestECS = require('../models/testecs');

class MQTTService {
  constructor() {
    this.client = null;
    this.isConnected = false;
  }

  connect() {
    const brokerUrl = `${mqttConfig.broker}:${mqttConfig.port}`;
    
    console.log(`[MQTT] Connecting to ${brokerUrl}...`);

    this.client = mqtt.connect(mqttConfig.broker, {
      port: mqttConfig.port,
      username: mqttConfig.username,
      password: mqttConfig.password,
      clientId: mqttConfig.clientId,
      clean: mqttConfig.clean,
      reconnectPeriod: mqttConfig.reconnectPeriod,
      connectTimeout: mqttConfig.connectTimeout,
    });

    this.client.on('connect', () => {
      console.log('[MQTT] ✓ Connected to broker');
      this.isConnected = true;
      this.subscribe();
    });

    this.client.on('error', (error) => {
      console.error('[MQTT] ✗ Connection error:', error.message);
      this.isConnected = false;
    });

    this.client.on('reconnect', () => {
      console.log('[MQTT] Attempting to reconnect...');
    });

    this.client.on('offline', () => {
      console.log('[MQTT] Client offline');
      this.isConnected = false;
    });

    this.client.on('message', (topic, message) => {
      this.handleMessage(topic, message);
    });
  }

  subscribe() {
    const topicsToSubscribe = [
      topics.gas, 
      topics.dht, 
      topics.status,
      topics.anemo,
      topics.ecs
    ];

    topicsToSubscribe.forEach((topic) => {
      this.client.subscribe(topic, { qos: 1 }, (err) => {
        if (err) {
          console.error(`[MQTT] ✗ Failed to subscribe to ${topic}:`, err.message);
        } else {
          console.log(`[MQTT] ✓ Subscribed to topic: ${topic}`);
        }
      });
    });
  }

  async handleMessage(topic, message) {
    try {
      const payload = message.toString();
      console.log(`\n[MQTT] Message received on ${topic}`);
      console.log(`[MQTT] Payload: ${payload}`);

      // Parse JSON
      let data;
      try {
        data = JSON.parse(payload);
      } catch (parseError) {
        console.error('[MQTT] ✗ Invalid JSON format:', parseError.message);
        await TestLog.create(`Invalid JSON from ${topic}: ${payload}`);
        return;
      }

      // Route berdasarkan topic
      if (topic === topics.gas) {
        await this.handleGasData(data);
      } else if (topic === topics.dht) {
        await this.handleDHTData(data);
      } else if (topic === topics.status) {
        await this.handleStatusLog(data);
      } else if (topic === topics.anemo) {
        await this.handleAnemoData(data);
      } else if (topic === topics.ecs) {
        await this.handleECSData(data);
      }

    } catch (error) {
      console.error('[MQTT] ✗ Error handling message:', error.message);
    }
  }

  async handleGasData(data) {
    try {
      const result = await TestGas.create(data);
      console.log(`[DATABASE] ✓ Gas data saved (ID: ${result.id})`);
      console.log(`  CO2: ${data.co2} ppm, CH4: ${data.ch4} ppm, Temp: ${data.sht31Temp}°C`);
    } catch (error) {
      console.error('[DATABASE] ✗ Failed to save gas data:', error.message);
      await TestLog.create(`Failed to save gas data: ${error.message}`);
    }
  }

  async handleDHTData(data) {
    try {
      const result = await TestDHT.create(data);
      console.log(`[DATABASE] ✓ DHT22 data saved (ID: ${result.id})`);
      console.log(`  Temp: ${data.dht22Temp}°C, Humidity: ${data.dht22Humi}%`);
    } catch (error) {
      console.error('[DATABASE] ✗ Failed to save DHT data:', error.message);
      await TestLog.create(`Failed to save DHT data: ${error.message}`);
    }
  }

  async handleAnemoData(data) {
    try {
      const result = await TestAnemo.create(data);
      console.log(`[DATABASE] ✓ Anemometer data saved (ID: ${result.id})`);
      const anemo = data.anemometer || {};
      console.log(`  N: ${anemo.utara}, S: ${anemo.selatan}, E: ${anemo.timur}, W: ${anemo.barat} m/s`);
    } catch (error) {
      console.error('[DATABASE] ✗ Failed to save anemometer data:', error.message);
      await TestLog.create(`Failed to save anemometer data: ${error.message}`);
    }
  }

  async handleECSData(data) {
    try {
      const result = await TestECS.create(data);
      console.log(`[DATABASE] ✓ ECS combined data saved (ID: ${result.id})`);
      console.log(`  DataID: ${data.dataID}, Timestamp: ${data.timestamp_ms}ms`);
    } catch (error) {
      console.error('[DATABASE] ✗ Failed to save ECS data:', error.message);
      await TestLog.create(`Failed to save ECS data: ${error.message}`);
    }
  }

  async handleStatusLog(data) {
    try {
      const logMessage = data.message || data.status || JSON.stringify(data);
      const result = await TestLog.create(logMessage);
      console.log(`[DATABASE] ✓ Status log saved (ID: ${result.id}): ${logMessage}`);
    } catch (error) {
      console.error('[DATABASE] ✗ Failed to save status log:', error.message);
    }
  }

  disconnect() {
    if (this.client) {
      this.client.end();
      console.log('[MQTT] Disconnected');
    }
  }
}

module.exports = new MQTTService();
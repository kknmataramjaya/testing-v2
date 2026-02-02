require('dotenv').config();

const mqttConfig = {
  broker: process.env.MQTT_BROKER,
  port: parseInt(process.env.MQTT_PORT),
  username: process.env.MQTT_USERNAME,
  password: process.env.PASSWORDMQTT,
  clientId: `backend_${Math.random().toString(16).slice(3)}`,
  clean: true,
  reconnectPeriod: 5000,
  connectTimeout: 30000,
};

const topics = {
  gas: process.env.TOPIC_GAS,
  dht: process.env.TOPIC_DHT,
  status: process.env.TOPIC_STATUS,
  anemo: process.env.TOPIC_ANEMO,
  ecs: process.env.TOPIC_ECS,
};

module.exports = { mqttConfig, topics };
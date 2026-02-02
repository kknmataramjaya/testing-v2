const pool = require('../config/database');

class TestECS {
  static async create(data) {
    const query = `
      INSERT INTO testecs (
        timestamp,
        co2,
        ch4,
        h2osht31,
        sht31humi,
        sht31temp,
        bmp388pressure,
        bmp388temp,
        bmp388approxaltitude,
        selatan,
        timur,
        utara,
        barat,
        bawah,
        atas
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
      RETURNING *;
    `;

    // Ambil data dari nested objects
    const gas = data.gas || {};
    const anemometer = data.anemometer || {};
    
    const values = [
      data.timestamp || new Date(),
      gas.co2,
      gas.ch4,
      gas.H2OSHT31,
      gas.sht31Humi,
      gas.sht31Temp,
      gas.bmp388Pressure,
      gas.bmp388Temp,
      gas.bmp388ApprxAltitude,
      anemometer.selatan,
      anemometer.timur,
      anemometer.utara,
      anemometer.barat,
      anemometer.bawah,
      anemometer.atas,
    ];

    try {
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      console.error('[MODEL-TESTECS] Error inserting data:', error.message);
      throw error;
    }
  }

  static async getLatest(limit = 10) {
    const query = `
      SELECT * FROM testecs 
      ORDER BY created_at DESC 
      LIMIT $1;
    `;
    
    try {
      const result = await pool.query(query, [limit]);
      return result.rows;
    } catch (error) {
      console.error('[MODEL-TESTECS] Error fetching data:', error.message);
      throw error;
    }
  }
}

module.exports = TestECS;
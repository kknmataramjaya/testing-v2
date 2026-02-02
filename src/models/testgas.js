const pool = require('../config/database');

class TestGas {
  static async create(data) {
    const query = `
      INSERT INTO testgas (
        timestamp,
        co2,
        ch4,
        h2osht31,
        sht31humi,
        sht31temp,
        bmp388pressure,
        bmp388temp,
        bmp388approxaltitude
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *;
    `;

    const values = [
      data.timestamp || new Date(),
      data.co2,
      data.ch4,
      data.H2OSHT31,
      data.sht31Humi,
      data.sht31Temp,
      data.bmp388Pressure,
      data.bmp388Temp,
      data.bmp388ApprxAltitude,
    ];

    try {
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      console.error('[MODEL-TESTGAS] Error inserting data:', error.message);
      throw error;
    }
  }

  static async getLatest(limit = 10) {
    const query = `
      SELECT * FROM testgas 
      ORDER BY created_at DESC 
      LIMIT $1;
    `;
    
    try {
      const result = await pool.query(query, [limit]);
      return result.rows;
    } catch (error) {
      console.error('[MODEL-TESTGAS] Error fetching data:', error.message);
      throw error;
    }
  }
}

module.exports = TestGas;

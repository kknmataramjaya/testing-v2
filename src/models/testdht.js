const pool = require('../config/database');

class TestDHT {
  static async create(data) {
    const query = `
      INSERT INTO testdht (
        timestamp,
        dht22temp,
        dht22humi,
        dht22heatindex
      ) VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;

    const values = [
      data.timestamp || new Date(),
      data.dht22Temp,
      data.dht22Humi,
      data.dht22HeatIndex,
    ];

    try {
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      console.error('[MODEL-TESTDHT] Error inserting data:', error.message);
      throw error;
    }
  }

  static async getLatest(limit = 10) {
    const query = `
      SELECT * FROM testdht 
      ORDER BY created_at DESC 
      LIMIT $1;
    `;
    
    try {
      const result = await pool.query(query, [limit]);
      return result.rows;
    } catch (error) {
      console.error('[MODEL-TESTDHT] Error fetching data:', error.message);
      throw error;
    }
  }
}

module.exports = TestDHT;

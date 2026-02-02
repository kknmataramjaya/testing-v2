const pool = require('../config/database');

class TestAnemo {
  static async create(data) {
    const query = `
      INSERT INTO testanemo (
        timestamp,
        selatan,
        timur,
        utara,
        barat,
        bawah,
        atas
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;

    // Ambil data dari nested object anemometer
    const anemometer = data.anemometer || {};
    
    const values = [
      data.timestamp || new Date(),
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
      console.error('[MODEL-TESTANEMO] Error inserting data:', error.message);
      throw error;
    }
  }

  static async getLatest(limit = 10) {
    const query = `
      SELECT * FROM testanemo 
      ORDER BY created_at DESC 
      LIMIT $1;
    `;
    
    try {
      const result = await pool.query(query, [limit]);
      return result.rows;
    } catch (error) {
      console.error('[MODEL-TESTANEMO] Error fetching data:', error.message);
      throw error;
    }
  }
}

module.exports = TestAnemo;
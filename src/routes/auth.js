const router = require('express').Router();
const { pool } = require('../config/db');
const { generateToken } = require('../utils/token');
//jahsjdaskdasdklasdkldsjfnh




router.post('/reg', async (req, res) => {
  const { id, name, password } = req.body;
  // Here you would normally check the username and password against your database
  const connection = await pool.getConnection();
  try {
    // Note: In a production environment, passwords should be hashed
    const query = 'INSERT INTO user (id, name, pass) VALUES (?, ?, ?)';
    const rows = await connection.query(query, [id, name, password]);
    const status = rows.affectedRows > 0;
    return res.send(status ? { success: true } : { success: false });

  }
  catch (err) {
    console.error(err);
    return res.status(500).send('Server error');
  } finally {
    connection.release();
  }
});

module.exports = router;
const router = require('express').Router();
const { pool } = require('../config/db');

const auth_mid = require('../middleware/auth_mid');


router.use(auth_mid);

// Get current user's information
router.get('/', async (req, res) => {
    const id = req.user_id;

    // Here you would normally check the username and password against your database
    const connection = await pool.getConnection();
    try {
      const query = 'SELECT id, name, updated_by FROM user WHERE id = ?';
      const rows = await connection.query(query, [id]);

      return res.send(rows);

    }
    catch (err) {
      console.error(err);
      return res.status(500).send('Server error');
    } finally {
      connection.release();
    }

});

// Get specific user's information (with authorization check)
router.get('/:id', async (req, res) => {
    const requestingUserId = req.user_id; // The user making the request
    const targetUserId = req.params.id; // The user being accessed

    // Check if the requesting user is authorized to access this user profile
    if(requestingUserId !== targetUserId) {
        return res.status(403).send('Not authorized to access this user');
    }

    const connection = await pool.getConnection();
    try {
      const query = 'SELECT id, name, updated_by FROM user WHERE id = ?';
      const rows = await connection.query(query, [targetUserId]);

      return res.send(rows);

    }
    catch (err) {
      console.error(err);
      return res.status(500).send('Server error');
    } finally {
      connection.release();
    }

});

// Add a route to update user information with tracking
router.put('/:id', async (req, res) => {
    const requestingUserId = req.user_id; // The user making the request
    const targetUserId = req.params.id; // The user being updated

    // Check if the requesting user is authorized to update this user profile
    if(requestingUserId !== targetUserId) {
        return res.status(403).send('Not authorized to update this user');
    }

    const { name } = req.body;
    const connection = await pool.getConnection();
    try {
        const query = 'UPDATE user SET name = ?, updated_by = ? WHERE id = ?';
        const rows = await connection.query(query, [name, requestingUserId, targetUserId]);
        const status = rows.affectedRows > 0;

        if(status) {
            return res.send({ success: true, message: 'User updated successfully' });
        } else {
            return res.status(404).send({ success: false, message: 'User not found' });
        }
    }
    catch (err) {
        console.error(err);
        return res.status(500).send('Server error');
    } finally {
        connection.release();
    }
});

module.exports = router;
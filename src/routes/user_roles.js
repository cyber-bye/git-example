const router = require('express').Router();
const { pool } = require('../config/db');
const auth_mid = require('../middleware/auth_mid');

router.use(auth_mid);

// Assign role to user
router.post('/', async (req, res) => {
    const { userId, roleId } = req.body;
    const byUserId = req.user_id;

    if (!userId || roleId === undefined) {
        return res.status(400).send('User ID and Role ID are required');
    }

    const connection = await pool.getConnection();
    try {
        // Check if assignment already exists
        const checkQuery = 'SELECT * FROM permissions WHERE user_id = ? AND role_id = ?';
        const existing = await connection.query(checkQuery, [userId, roleId]);

        if (existing.length > 0) {
            return res.status(409).send('User already has this role');
        }

        const query = 'INSERT INTO permissions (user_id, role_id, by_user_id) VALUES (?, ?, ?)';
        await connection.query(query, [userId, roleId, byUserId]);

        res.send({ success: true, message: 'Role assigned successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    } finally {
        connection.release();
    }
});

// Revoke role from user
router.delete('/', async (req, res) => {
    const { userId, roleId } = req.body;

    if (!userId || roleId === undefined) {
        return res.status(400).send('User ID and Role ID are required');
    }

    const connection = await pool.getConnection();
    try {
        const query = 'DELETE FROM permissions WHERE user_id = ? AND role_id = ?';
        const result = await connection.query(query, [userId, roleId]);

        if (result.affectedRows === 0) {
            return res.status(404).send('Role assignment not found');
        }

        res.send({ success: true, message: 'Role revoked successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    } finally {
        connection.release();
    }
});

module.exports = router;

const router = require('express').Router();
const { pool } = require('../config/db');
const auth_mid = require('../middleware/auth_mid');

router.use(auth_mid);

// List all roles
router.get('/', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        const query = 'SELECT * FROM roles';
        const rows = await connection.query(query);
        res.send(rows);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    } finally {
        connection.release();
    }
});

// Create a new role
router.post('/', async (req, res) => {
    const { id, name, des } = req.body;
    if (!id || !name) {
        return res.status(400).send('ID and Name are required');
    }

    const connection = await pool.getConnection();
    try {
        const query = 'INSERT INTO roles (id, name, des) VALUES (?, ?, ?)';
        await connection.query(query, [id, name, des]);
        res.send({ success: true, message: 'Role created successfully' });
    } catch (err) {
        console.error(err);
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).send('Role ID or Name already exists');
        }
        res.status(500).send('Server error');
    } finally {
        connection.release();
    }
});

// Update a role
router.put('/:id', async (req, res) => {
    const roleId = req.params.id;
    const { name, des } = req.body;

    const connection = await pool.getConnection();
    try {
        const query = 'UPDATE roles SET name = ?, des = ? WHERE id = ?';
        const result = await connection.query(query, [name, des, roleId]);
        
        if (result.affectedRows === 0) {
            return res.status(404).send('Role not found');
        }
        
        res.send({ success: true, message: 'Role updated successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    } finally {
        connection.release();
    }
});

// Delete a role
router.delete('/:id', async (req, res) => {
    const roleId = req.params.id;

    const connection = await pool.getConnection();
    try {
        const query = 'DELETE FROM roles WHERE id = ?';
        const result = await connection.query(query, [roleId]);
        
        if (result.affectedRows === 0) {
            return res.status(404).send('Role not found');
        }
        
        res.send({ success: true, message: 'Role deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    } finally {
        connection.release();
    }
});

module.exports = router;

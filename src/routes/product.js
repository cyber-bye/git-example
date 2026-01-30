const router = require('express').Router();
const { pool } = require('../config/db');
const auth_mid = require('../middleware/auth_mid');


// Apply auth middleware to all routes
router.use(auth_mid);

router.get('/', async (req, res) => {
    const connection = await pool.getConnection();
    try {
      const query = 'SELECT * FROM products';
      const rows = await connection.query(query);
      res.json(rows);
    }
    catch (error) {
      console.error('Error fetching products:', error);
      res.status(500).send('Internal Server Error');
    }
    finally {
      connection.release();
    }
});

router.get('/:id', async (req, res) => {
    const { id } = req.params;
    const connection = await pool.getConnection();
    try {
      const query = 'SELECT * FROM products WHERE id = ?';
      const rows = await connection.query(query, [id]);
      res.json(rows);
    }
    catch (error) {
      console.error('Error fetching product:', error);
      res.status(500).send('Internal Server Error');
    }
    finally {
      connection.release();
    }
});

router.post('/', async (req, res) => {
    const {id, name, url} = req.body;
    const userId = req.user_id; // Get the authenticated user ID from the middleware
    const connection = await pool.getConnection();
    try {
      const query = 'INSERT INTO products (id, name, url, created_by, updated_by) VALUES (?, ?, ?, ?, ?)';
      const rows = await connection.query(query, [id, name, url, userId, userId]);
      const status1 = rows.affectedRows;
      console.log(status1);
      res.send(status1 ? `Product Created with ID: ${id}` : 'Product Creation Failed');
    }
    catch (error) {
      console.error('Error creating product:', error);
      res.status(500).send('Internal Server Error');
    }
    finally {
      connection.release();
    }
});

router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { name, url } = req.body;
    const userId = req.user_id; // Get the authenticated user ID from the middleware
    const connection = await pool.getConnection();
    try {
      const query = 'UPDATE products SET name = ?, url = ?, updated_by = ? WHERE id = ?';
      const rows = await connection.query(query, [name, url, userId, id]);
      const status1 = rows.affectedRows;
      console.log(status1);
      res.send(status1 ? `Product Updated with ID: ${id}` : 'Product Update Failed');
    }
    catch (error) {
      console.error('Error updating product:', error);
      res.status(500).send('Internal Server Error');
    }
    finally {
      connection.release();
    }
});

router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    const userId = req.user_id; // Get the authenticated user ID from the middleware
    const connection = await pool.getConnection();
    try {
      // Optionally log who deleted the product by updating a deleted_by field if such column exists
      // Or add soft delete functionality
      const query = 'DELETE FROM products WHERE id = ?';
      const rows = await connection.query(query, [id]);
      const status1 = rows.affectedRows;
      console.log(status1);
      res.send(status1 ? `Product Deleted with ID: ${id}` : 'Product Deletion Failed');
    }
    catch (error) {
      console.error('Error deleting product:', error);
      res.status(500).send('Internal Server Error');
    }
    finally {
      connection.release();
    }
});

















module.exports = router;
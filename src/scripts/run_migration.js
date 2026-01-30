const { pool } = require('../config/db');

async function runMigration() {
  let conn;
  try {
    console.log('Attempting to connect to database...');
    conn = await pool.getConnection();
    console.log('Connected successfully!');

    // Add tracking columns to products table one by one
    console.log('Adding tracking columns to products table...');

    try {
      await conn.query(`ALTER TABLE products ADD COLUMN created_by VARCHAR(255)`);
      console.log('✓ Added created_by column to products table');
    } catch (err) {
      if (err.errno === 1060) { // Column already exists
        console.log('- created_by column already exists in products table');
      } else {
        throw err;
      }
    }

    try {
      await conn.query(`ALTER TABLE products ADD COLUMN updated_by VARCHAR(255)`);
      console.log('✓ Added updated_by column to products table');
    } catch (err) {
      if (err.errno === 1060) { // Column already exists
        console.log('- updated_by column already exists in products table');
      } else {
        throw err;
      }
    }

    // Add tracking column to user table
    console.log('Adding tracking column to user table...');
    try {
      await conn.query(`ALTER TABLE user ADD COLUMN updated_by VARCHAR(255)`);
      console.log('✓ Added updated_by column to user table');
    } catch (err) {
      if (err.errno === 1060) { // Column already exists
        console.log('- updated_by column already exists in user table');
      } else {
        throw err;
      }
    }

    console.log('\n✓ Database migration completed successfully!');
    console.log('Products table now has created_by and updated_by columns');
    console.log('User table now has updated_by column');

  } catch (err) {
    console.error('❌ Migration error:', err.message);
    if (err.code === 'ECONNREFUSED') {
      console.error('\nMake sure your MySQL/MariaDB server is running on localhost:3306');
      console.error('You can start it with: sudo systemctl start mysql');
    }
  } finally {
    if (conn) conn.release();
    await pool.end();
  }
}

runMigration();
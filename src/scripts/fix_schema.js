const { pool } = require('../config/db');

async function fixSchema() {
  let conn;
  try {
    console.log('Connecting to database...');
    conn = await pool.getConnection();
    console.log('Connected successfully!');

    // Temporarily drop the foreign key constraint
    console.log('Dropping foreign key constraint...');
    try {
      await conn.query('ALTER TABLE tokens DROP FOREIGN KEY tokens_ibfk_1');
      console.log('✓ Dropped foreign key constraint');
    } catch (dropErr) {
      console.log('- Foreign key constraint may not exist or already dropped');
    }

    // Change the id column in user table to VARCHAR to accept string IDs
    console.log('Altering user table id column to VARCHAR(255)...');
    await conn.query('ALTER TABLE user MODIFY COLUMN id VARCHAR(255)');
    console.log('✓ Changed user.id to VARCHAR(255)');

    // Change the user_id column in tokens table to VARCHAR to match
    console.log('Altering tokens table user_id column to VARCHAR(255)...');
    await conn.query('ALTER TABLE tokens MODIFY COLUMN user_id VARCHAR(255)');
    console.log('✓ Changed tokens.user_id to VARCHAR(255)');

    // Recreate the foreign key constraint
    console.log('Recreating foreign key constraint...');
    try {
      await conn.query('ALTER TABLE tokens ADD CONSTRAINT tokens_ibfk_1 FOREIGN KEY (user_id) REFERENCES user(id)');
      console.log('✓ Recreated foreign key constraint');
    } catch (addErr) {
      console.log('- Could not recreate foreign key constraint:', addErr.message);
    }

    console.log('\n✓ Schema fix completed successfully!');
    console.log('Both user.id and tokens.user_id now accept string IDs');

  } catch (err) {
    console.error('❌ Schema fix error:', err.message);
    if (err.code === 'ECONNREFUSED') {
      console.error('\nMake sure your MySQL/MariaDB server is running on localhost:3306');
    }
  } finally {
    if (conn) conn.release();
    await pool.end();
  }
}

fixSchema();
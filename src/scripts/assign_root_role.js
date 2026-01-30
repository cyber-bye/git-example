const { pool } = require('../config/db');

async function assignRootRoleToUser() {
  let conn;
  try {
    console.log('Attempting to connect to database...');
    conn = await pool.getConnection();
    console.log('Connected successfully!');

    // Check if user with ID '1' exists
    console.log("Checking if user with ID '1' exists...");
    const userResult = await conn.query('SELECT id, name FROM user WHERE id = ?', ['1']);

    if (userResult.length === 0) {
      console.log("❌ User with ID '1' does not exist in the database.");
      return;
    }

    const user = userResult[0];
    console.log(`✓ Found user: ID=${user.id}, Name=${user.name}`);

    // Check if this user already has the root role assigned
    console.log("Checking if user already has root role (role_id = 0)...");
    const permissionCheck = await conn.query(
      'SELECT * FROM permissions WHERE user_id = ? AND role_id = ?',
      ['1', 0]
    );

    if (permissionCheck.length > 0) {
      console.log("⚠️  User already has root role assigned.");
      return;
    }

    // Insert the permission record to assign root role to the user
    console.log("Assigning root role (role_id = 0) to user...");
    await conn.query(
      'INSERT INTO permissions (user_id, role_id, by_user_id) VALUES (?, ?, ?)',
      ['1', 0, null]  // user_id='1', role_id=0 (root), by_user_id=null
    );

    console.log("✓ Root role successfully assigned to user with ID '1'");
    console.log("✓ Permission record inserted: user_id='1', role_id=0, by_user_id=null");

  } catch (err) {
    console.error('❌ Error during role assignment:', err.message);
    if (err.code === 'ECONNREFUSED') {
      console.error('\nMake sure your MySQL/MariaDB server is running on localhost:3306');
      console.error('You can start it with: sudo systemctl start mysql');
    }
  } finally {
    if (conn) conn.release();
    await pool.end();
  }
}

assignRootRoleToUser();
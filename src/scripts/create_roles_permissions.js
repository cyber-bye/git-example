const { pool } = require('../config/db');

async function runRolesPermissionsMigration() {
  let conn;
  try {
    console.log('Attempting to connect to database...');
    conn = await pool.getConnection();
    console.log('Connected successfully!');

    console.log('Creating roles table...');
    await conn.query(`
      CREATE TABLE IF NOT EXISTS roles (
        id INT PRIMARY KEY,
        name VARCHAR(50) NOT NULL UNIQUE,
        des TEXT
      );
    `);
    console.log('✓ Roles table created successfully!');

    console.log('Creating permissions table...');
    await conn.query(`
      CREATE TABLE IF NOT EXISTS permissions (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        role_id INT NOT NULL,
        assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        by_user_id VARCHAR(255),
        FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
      );
    `);
    console.log('✓ Permissions table created successfully!');

    console.log('Creating indexes...');
    try {
      await conn.query('CREATE INDEX idx_permissions_user_id ON permissions(user_id);');
      console.log('✓ User ID index created successfully!');
    } catch (indexErr) {
      if (indexErr.errno === 1061) { // Duplicate key name
        console.log('- User ID index already exists');
      } else {
        throw indexErr;
      }
    }

    try {
      await conn.query('CREATE INDEX idx_permissions_role_id ON permissions(role_id);');
      console.log('✓ Role ID index created successfully!');
    } catch (indexErr) {
      if (indexErr.errno === 1061) { // Duplicate key name
        console.log('- Role ID index already exists');
      } else {
        throw indexErr;
      }
    }

    // Insert predefined roles with specific IDs
    console.log('Inserting predefined roles...');

    const roles = [
      { id: 0, name: 'root', des: 'Root user with highest privileges' },
      { id: 1, name: 'superadmin', des: 'Super administrator with almost all privileges' },
      { id: 2, name: 'admin', des: 'Administrator with most privileges' },
      { id: 3, name: 'manager', des: 'Manager with limited administrative privileges' },
      { id: 4, name: 'user', des: 'Regular user with basic privileges' }
    ];

    for (const role of roles) {
      try {
        await conn.query(
          'INSERT INTO roles (id, name, des) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE name=VALUES(name), des=VALUES(des)',
          [role.id, role.name, role.des]
        );
        console.log(`✓ Role '${role.name}' (ID: ${role.id}) inserted or updated successfully`);
      } catch (err) {
        console.error(`❌ Error inserting role '${role.name}':`, err.message);
      }
    }

    console.log('\n✓ Database migration completed successfully!');
    console.log('Roles table now has predefined roles with specific IDs');
    console.log('Permissions table is ready for assigning user-role relationships');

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

runRolesPermissionsMigration();
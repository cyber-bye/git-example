#!/bin/bash

# Start server in background
node server.js > server_verified.log 2>&1 &
SERVER_PID=$!
echo "Server started with PID $SERVER_PID"
sleep 5

TEST_USER_ID="999"
TEST_USER_PASS="password"

# Create root user for testing
echo "Creating test user $TEST_USER_ID..."
curl -s -X POST http://localhost:3000/api/auth/reg -H "Content-Type: application/json" -d "{\"id\":\"$TEST_USER_ID\", \"name\":\"root_test\", \"password\":\"$TEST_USER_PASS\"}"

# Assign root role to test user via DB
echo "Assigning root role to $TEST_USER_ID via DB..."
node -e "
const { pool } = require('./src/config/db');
(async () => {
  let conn;
  try {
    conn = await pool.getConnection();
    // Clean up existing permissions for this test user if any
    await conn.query('DELETE FROM permissions WHERE user_id = ?', ['$TEST_USER_ID']);
    // Clean up existing test roles if any
    await conn.query('DELETE FROM roles WHERE id = ?', [10]);
    
    // Assign root (0)
    await conn.query('INSERT INTO permissions (user_id, role_id) VALUES (?, ?)', ['$TEST_USER_ID', 0]);
    console.log('Assigned root role');
  } catch (err) {
    console.error(err);
    process.exit(1);
  } finally {
    if (conn) conn.release();
    pool.end();
  }
})();
"

# Login to get token
echo "Logging in..."
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "{\"id\":\"$TEST_USER_ID\", \"password\":\"$TEST_USER_PASS\"}" | jq -r .token)
echo "Token: $TOKEN"

if [ "$TOKEN" == "null" ] || [ -z "$TOKEN" ]; then
    echo "Login failed. Check server log:"
    cat server_verified.log
    kill $SERVER_PID
    exit 1
fi

echo "--------------------------------"
echo "Testing Create Role"
curl -s -X POST http://localhost:3000/api/roles -H "token: $TOKEN" -H "Content-Type: application/json" -d '{"id": 10, "name": "test_role", "des": "test description"}'
echo -e "\n--------------------------------"

echo "Testing List Roles"
curl -s -X GET http://localhost:3000/api/roles -H "token: $TOKEN"
echo -e "\n--------------------------------"

echo "Testing Update Role"
curl -s -X PUT http://localhost:3000/api/roles/10 -H "token: $TOKEN" -H "Content-Type: application/json" -d '{"name": "updated_role", "des": "updated description"}'
echo -e "\n--------------------------------"

echo "Testing Assign Role to user 2 (creating user 888 for target)"
TARGET_USER_ID="888"
curl -s -X POST http://localhost:3000/api/auth/reg -H "Content-Type: application/json" -d "{\"id\":\"$TARGET_USER_ID\", \"name\":\"target_user\", \"password\":\"password\"}"

echo "Assigning role 10 to user $TARGET_USER_ID"
curl -s -X POST http://localhost:3000/api/user-roles -H "token: $TOKEN" -H "Content-Type: application/json" -d "{\"userId\": \"$TARGET_USER_ID\", \"roleId\": 10}"
echo -e "\n--------------------------------"

echo "Testing Revoke Role from user $TARGET_USER_ID"
curl -s -X DELETE http://localhost:3000/api/user-roles -H "token: $TOKEN" -H "Content-Type: application/json" -d "{\"userId\": \"$TARGET_USER_ID\", \"roleId\": 10}"
echo -e "\n--------------------------------"

echo "Testing Delete Role"
curl -s -X DELETE http://localhost:3000/api/roles/10 -H "token: $TOKEN"
echo -e "\n--------------------------------"

# Kill server
kill $SERVER_PID
echo "Server stopped"

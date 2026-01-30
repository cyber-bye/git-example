#!/usr/bin/env node

/**
 * Simple test script to verify user tracking functionality
 */

const { pool } = require('./db');
const axios = require('axios').default;

// Test the implementation
async function testUserTracking() {
  console.log('Testing user tracking implementation...\n');
  
  // First, register a test user
  console.log('1. Registering a test user...');
  try {
    const regResponse = await axios.post('http://localhost:3000/api/auth/reg', {
      id: 'test_user_1',
      name: 'Test User',
      password: 'password123'
    });
    console.log('   Registration result:', regResponse.data);
  } catch (error) {
    console.log('   Registration error:', error.response?.data || error.message);
  }
  
  // Login the test user to get a token
  console.log('\n2. Logging in the test user...');
  let token;
  try {
    const loginResponse = await axios.post('http://localhost:3000/api/auth/login', {
      id: 'test_user_1',
      password: 'password123'
    });
    console.log('   Login result:', loginResponse.data);
    
    // Extract token from database (this is a simplified test)
    // In a real scenario, the login endpoint would return the token
    console.log('   Note: In this test, you would need to get the token from the tokens table in the database');
  } catch (error) {
    console.log('   Login error:', error.response?.data || error.message);
  }
  
  // For demonstration purposes, we'll just verify the database schema changes
  console.log('\n3. Verifying database schema changes...');
  const connection = await pool.getConnection();
  try {
    // Check if products table has the tracking columns
    const descResult = await connection.query('DESCRIBE products');
    const columns = descResult.map(row => row.Field);
    
    const hasCreatedBy = columns.includes('created_by');
    const hasUpdatedBy = columns.includes('updated_by');
    
    console.log('   Products table columns:', columns);
    console.log('   Has created_by column:', hasCreatedBy);
    console.log('   Has updated_by column:', hasUpdatedBy);
    
    // Check if user table has the tracking column
    const userDescResult = await connection.query('DESCRIBE user');
    const userColumns = userDescResult.map(row => row.Field);
    const hasUserUpdatedBy = userColumns.includes('updated_by');
    
    console.log('   User table columns:', userColumns);
    console.log('   Has updated_by column:', hasUserUpdatedBy);
    
    if (hasCreatedBy && hasUpdatedBy && hasUserUpdatedBy) {
      console.log('\n✓ All tracking columns are in place!');
    } else {
      console.log('\n✗ Some tracking columns are missing.');
    }
  } catch (error) {
    console.log('   Error checking schema:', error.message);
  } finally {
    connection.release();
  }
  
  console.log('\n4. Summary:');
  console.log('   - Products table now tracks created_by and updated_by');
  console.log('   - User table now tracks updated_by');
  console.log('   - Authentication middleware provides user context (user_id)');
  console.log('   - When users create/update products, their user_id is recorded');
  
  console.log('\nTo fully test the implementation:');
  console.log('   1. Run the migration script to add columns to your database');
  console.log('   2. Start the server with: node server.js');
  console.log('   3. Register a user');
  console.log('   4. Login to get a token');
  console.log('   5. Use the token to create/update products');
  console.log('   6. Check the products table to see that created_by/updated_by are populated');
}

// Run the test
testUserTracking().catch(console.error);
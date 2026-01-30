const app = require('express')();
const express = require('express');
const pool = require('./src/config/db').pool;
const allRoutes = require('./src/routes/all_routes');

// // temp imports
// const logger = require('./src/middleware/mid');

// // Use logging middleware
// app.use(logger);

//middleware to parse JSON bodies
app.use(express.json());

// Use the routes defined in all_routes.js
app.use('/api', allRoutes);














app.listen(3000, () => {
  console.log('Server is running on port 3000');
});
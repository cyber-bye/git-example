const router = require('express').Router();
const authRoutes = require('./auth');
const productRoutes = require('./product');
const userRoutes = require('./user');
// // temp imports
// const logger = require('../middleware/mid');

// // // Use logging middleware
// router.use(logger);


// Use authentication routes
router.use('/auth', authRoutes);

router.use('/products', productRoutes);

router.use('/user', userRoutes);
const rolesRoutes = require('./roles');
const userRolesRoutes = require('./user_roles');

router.use('/roles', rolesRoutes);
router.use('/user-roles', userRolesRoutes);
router.get('/status', (req, res) => {
    res.json({ status: 'OK' });
});















module.exports = router;
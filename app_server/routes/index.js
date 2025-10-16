const express = require('express');
const router = express.Router();

// Import controllers
const ctrlOrders = require('../controllers/orders');
const ctrlKitchen = require('../controllers/kitchen');
const ctrlAdmin = require('../controllers/admin');
const ctrlOthers = require('../controllers/others');

router.get('/', ctrlOrders.homepage);
router.get('/track', ctrlOrders.trackPage);

router.get('/order/:orderId', ctrlOrders.orderStatus);
router.post('/order', ctrlOrders.createOrder);
router.get('/kitchen/dashboard', ctrlKitchen.dashboard);
router.get('/admin', ctrlAdmin.analytics);
router.get('/about', ctrlOthers.about);



module.exports = router;

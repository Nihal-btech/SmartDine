const express = require('express');
const router = express.Router();

// Import controllers
const ctrlOrders = require('../controllers/orders');
const ctrlKitchen = require('../controllers/kitchen');
const ctrlAdmin = require('../controllers/admin');
const ctrlOthers = require('../controllers/others');

// Import authentication middleware
const { requireAuth, requireStaff, requireStudent } = require('../middleware/auth');
const ctrlMenu = require('../controllers/menu');

// Public routes
router.get('/about', ctrlOthers.about);

// Root: send staff to kitchen, students to homepage
router.get('/', requireAuth, (req, res, next) => {
  if (req.user && req.user.role === 'staff') {
    return res.redirect('/kitchen/dashboard');
  }
  return ctrlOrders.homepage(req, res, next);
});
router.get('/track', requireStudent, ctrlOrders.trackPage);
router.get('/order/:orderId', requireStudent, ctrlOrders.orderStatus);
router.post('/order', requireStudent, ctrlOrders.createOrder);

// Staff-only routes
router.get('/kitchen/dashboard', requireStaff, ctrlKitchen.dashboard);
router.get('/admin', requireStaff, ctrlAdmin.analytics);

// Staff menu management
router.get('/staff/menu', requireStaff, ctrlMenu.managePage);
router.post('/staff/menu', requireStaff, ctrlMenu.createItem);
router.post('/staff/menu/:id/update', requireStaff, ctrlMenu.updateItem);
router.post('/staff/menu/:id/delete', requireStaff, ctrlMenu.deleteItem);
router.post('/staff/menu/:id/toggle', requireStaff, ctrlMenu.toggleAvailability);

// Kitchen order status updates
router.post('/kitchen/order/:id/status', requireStaff, ctrlKitchen.updateStatus);
router.post('/kitchen/order/:id/delete', requireStaff, ctrlKitchen.deleteCompleted);



module.exports = router;

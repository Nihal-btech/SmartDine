const Order = require('../models/order');

const dashboard = async (req, res, next) => {
  try {
    const activeOrders = await Order.find({ status: { $in: ['placed', 'preparing', 'ready'] } })
      .sort({ createdAt: -1 })
      .lean();
    res.render('kitchen_dashboard', { title: 'Kitchen Dashboard', orders: activeOrders });
  } catch (err) {
    next(err);
  }
};

module.exports = {dashboard};
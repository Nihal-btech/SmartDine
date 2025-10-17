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

const updateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // expected: placed | preparing | ready | completed | cancelled
    const allowed = ['placed', 'preparing', 'ready', 'completed', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    await Order.findByIdAndUpdate(id, { status });
    // After update, redirect back to dashboard for UX simplicity
    res.redirect('/kitchen/dashboard');
  } catch (err) {
    next(err);
  }
};

const deleteCompleted = async (req, res, next) => {
  try {
    const { id } = req.params;
    await Order.deleteOne({ _id: id, status: 'completed' });
    res.redirect('/kitchen/dashboard');
  } catch (err) {
    next(err);
  }
};

module.exports = {dashboard, updateStatus, deleteCompleted};
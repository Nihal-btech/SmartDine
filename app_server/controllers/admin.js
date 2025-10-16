const Order = require('../models/order');

const analytics = async (req, res, next) => {
  try {
    const totals = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          revenueCents: { $sum: '$totalCents' }
        }
      }
    ]);

    const summary = totals.reduce(
      (acc, t) => {
        acc.byStatus[t._id] = { count: t.count, revenueCents: t.revenueCents };
        acc.totalOrders += t.count;
        acc.totalRevenueCents += t.revenueCents;
        return acc;
      },
      { byStatus: {}, totalOrders: 0, totalRevenueCents: 0 }
    );

    res.render('admin', { title: 'Admin Dashboard', summary });
  } catch (err) {
    next(err);
  }
};

module.exports = {analytics};
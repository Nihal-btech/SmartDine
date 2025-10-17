const MenuItem = require('../models/menuItem');
const Order = require('../models/order');

const homepage = async (req, res, next) => {
  try {
    const menuItems = await MenuItem.find({ isAvailable: true }).sort({ category: 1, name: 1 }).lean();
    res.render('home', { title: 'Order Placement', menuItems });
  } catch (err) {
    next(err);
  }
};

const orderStatus = async (req, res, next) => {
  try {
    const idOrCode = req.params.orderId;
    let order = null;
    // Try by ObjectId first
    if (idOrCode && idOrCode.match(/^[0-9a-fA-F]{24}$/)) {
      order = await Order.findById(idOrCode).lean();
    }
    // If not found, try by trackingCode (case-insensitive)
    if (!order) {
      order = await Order.findOne({ trackingCode: String(idOrCode).toUpperCase() }).lean();
    }
    if (!order) {
      return res.status(404).render('error', { message: 'Order not found', error: { status: 404 } });
    }
    res.render('order_status', { title: 'Order Status', order });
  } catch (err) {
    next(err);
  }
};

const createOrder = async (req, res, next) => {
  try {
    const { quantities } = req.body;
    const customerName = req.user.fullName; // Use authenticated user's name

    // quantities is expected as an object: { [menuItemId]: quantity }
    if (!quantities || typeof quantities !== 'object') {
      return res.status(400).render('error', { message: 'No items selected', error: { status: 400 } });
    }

    const entries = Object.entries(quantities)
      .map(([menuItemId, qty]) => ({ menuItemId, quantity: Number(qty) }))
      .filter(e => e.quantity && e.quantity > 0);

    if (entries.length === 0) {
      return res.status(400).render('error', { message: 'Please select at least one item', error: { status: 400 } });
    }

    const ids = entries.map(e => e.menuItemId);
    const items = await MenuItem.find({ _id: { $in: ids }, isAvailable: true }).lean();
    const idToItem = new Map(items.map(i => [String(i._id), i]));

    const orderItems = [];
    for (const { menuItemId, quantity } of entries) {
      const mi = idToItem.get(String(menuItemId));
      if (!mi) continue;
      orderItems.push({
        menuItem: mi._id,
        nameSnapshot: mi.name,
        priceCentsSnapshot: mi.priceCents,
        quantity
      });
    }

    if (orderItems.length === 0) {
      return res.status(400).render('error', { message: 'Selected items are not available', error: { status: 400 } });
    }

    const totalCents = orderItems.reduce((sum, it) => sum + it.priceCentsSnapshot * it.quantity, 0);
    const created = await Order.create({ customerName: customerName.trim(), items: orderItems, totalCents, status: 'placed' });
    return res.redirect(`/order/${created._id}`);
  } catch (err) {
    next(err);
  }
};

const trackPage = (req, res) => {
  res.render('index', { title: 'Track Order' });
};

module.exports = {
  homepage,
  orderStatus,
  createOrder,
  trackPage
};
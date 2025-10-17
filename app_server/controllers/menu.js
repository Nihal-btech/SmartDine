const MenuItem = require('../models/menuItem');

const managePage = async (req, res, next) => {
  try {
    const items = await MenuItem.find({}).sort({ category: 1, name: 1 }).lean();
    res.render('staff_menu', { title: 'Manage Menu', items });
  } catch (err) {
    next(err);
  }
};

const createItem = async (req, res, next) => {
  try {
    const { name, description, priceCents, category, imageUrl } = req.body;
    if (!name || !priceCents) {
      return res.status(400).render('error', { message: 'Name and price are required', error: { status: 400 } });
    }
    await MenuItem.create({ name, description, priceCents: Number(priceCents), category, imageUrl });
    res.redirect('/staff/menu');
  } catch (err) {
    next(err);
  }
};

const updateItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, priceCents, category, imageUrl } = req.body;
    await MenuItem.findByIdAndUpdate(id, { name, description, priceCents: Number(priceCents), category, imageUrl });
    res.redirect('/staff/menu');
  } catch (err) {
    next(err);
  }
};

const deleteItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    await MenuItem.findByIdAndDelete(id);
    res.redirect('/staff/menu');
  } catch (err) {
    next(err);
  }
};

const toggleAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;
    const item = await MenuItem.findById(id);
    if (!item) {
      return res.status(404).render('error', { message: 'Menu item not found', error: { status: 404 } });
    }
    item.isAvailable = !item.isAvailable;
    await item.save();
    res.redirect('/staff/menu');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  managePage,
  createItem,
  updateItem,
  deleteItem,
  toggleAvailability
};



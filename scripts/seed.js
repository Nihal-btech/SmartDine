/* eslint-disable no-console */
const path = require('path');
const mongoose = require('mongoose');

// Ensure db initialization side effects (listeners) are in place
require(path.join('..', 'app_server', 'models', 'db'));

const MenuItem = require(path.join('..', 'app_server', 'models', 'menuItem'));
const Order = require(path.join('..', 'app_server', 'models', 'order'));

async function clearCollections() {
  await MenuItem.deleteMany({});
  await Order.deleteMany({});
}

async function seedMenuItems() {
  const items = [
    {
      name: 'Margherita Pizza',
      description: 'Classic with basil',
      priceCents: 899,
      category: 'Pizza',
      imageUrl: 'https://images.unsplash.com/photo-ID?w=800&q=80&auto=format&fit=crop'
    },
    {
      name: 'Veggie Burger',
      description: 'Plant-based patty',
      priceCents: 749,
      category: 'Burger',
      imageUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&q=80&auto=format&fit=crop'
    },
    {
      name: 'Caesar Salad',
      description: 'Crisp romaine & dressing',
      priceCents: 599,
      category: 'Salad',
      imageUrl: 'https://images.unsplash.com/photo-1551892374-ecf8754cf8a7?w=800&q=80&auto=format&fit=crop'
    },
    {
      name: 'Espresso',
      description: 'Strong and bold',
      priceCents: 299,
      category: 'Beverage',
      imageUrl: 'https://images.unsplash.com/photo-1494314671902-399b18174975?w=800&q=80&auto=format&fit=crop'
    },
    {
      name: 'Chicken Alfredo',
      description: 'Creamy pasta with grilled chicken',
      priceCents: 1099,
      category: 'Pasta',
      imageUrl: 'https://images.unsplash.com/photo-1523986371872-9d3ba2e2f642?w=800&q=80&auto=format&fit=crop'
    },
    {
      name: 'French Fries',
      description: 'Crispy golden fries',
      priceCents: 399,
      category: 'Sides',
      imageUrl: 'https://images.unsplash.com/photo-1541599188778-cdc73298e8f8?w=800&q=80&auto=format&fit=crop'
    },
    {
      name: 'Grilled Sandwich',
      description: 'Cheese and tomato on sourdough',
      priceCents: 649,
      category: 'Sandwich',
      imageUrl: ''
    },
    {
      name: 'Chocolate Cake',
      description: 'Rich and moist slice',
      priceCents: 499,
      category: 'Dessert',
      imageUrl: 'https://images.unsplash.com/photo-1542826438-1c3a0904b3a8?w=800&q=80&auto=format&fit=crop'
    }
  ];
  const created = await MenuItem.insertMany(items);
  return created;
}

function computeTotalCents(items) {
  return items.reduce((sum, it) => sum + it.priceCentsSnapshot * it.quantity, 0);
}

async function seedOrders(menuItems) {
  const order1Items = [
    {
      menuItem: menuItems[0]._id,
      nameSnapshot: menuItems[0].name,
      priceCentsSnapshot: menuItems[0].priceCents,
      quantity: 1
    },
    {
      menuItem: menuItems[3]._id,
      nameSnapshot: menuItems[3].name,
      priceCentsSnapshot: menuItems[3].priceCents,
      quantity: 2
    }
  ];

  const order2Items = [
    {
      menuItem: menuItems[1]._id,
      nameSnapshot: menuItems[1].name,
      priceCentsSnapshot: menuItems[1].priceCents,
      quantity: 1
    },
    {
      menuItem: menuItems[2]._id,
      nameSnapshot: menuItems[2].name,
      priceCentsSnapshot: menuItems[2].priceCents,
      quantity: 1
    }
  ];

  const orders = [
    {
      customerName: 'Alice',
      status: 'preparing',
      items: order1Items,
      notes: 'Extra napkins',
      totalCents: computeTotalCents(order1Items)
    },
    {
      customerName: 'Bob',
      status: 'placed',
      items: order2Items,
      notes: '',
      totalCents: computeTotalCents(order2Items)
    }
  ];

  await Order.insertMany(orders);
}

async function main() {
  try {
    console.log('Clearing collections...');
    await clearCollections();
    console.log('Seeding menu items...');
    const menuItems = await seedMenuItems();
    console.log('Seeding orders...');
    await seedOrders(menuItems);
    console.log('Seed complete.');
  } catch (err) {
    console.error('Seed failed:', err);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
}

main();



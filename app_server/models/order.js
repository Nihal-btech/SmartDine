const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
    nameSnapshot: { type: String, required: true },
    priceCentsSnapshot: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true },
    status: { type: String, enum: ['placed', 'preparing', 'ready', 'completed', 'cancelled'], default: 'placed' },
    items: { type: [orderItemSchema], default: [] },
    notes: { type: String, default: '' },
    totalCents: { type: Number, required: true, min: 0 },
    trackingCode: { type: String, unique: true, index: true }
  },
  { timestamps: true }
);

// Generate unique tracking code: "SD" + 4 alphanumeric characters
orderSchema.pre('save', async function(next) {
  if (this.trackingCode) return next();
  try {
    const generateCode = () => {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let suffix = '';
      for (let i = 0; i < 4; i++) {
        suffix += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return `SD${suffix}`;
    };
    let attempts = 0;
    while (attempts < 10) {
      const candidate = generateCode();
      const exists = await mongoose.model('Order').exists({ trackingCode: candidate });
      if (!exists) {
        this.trackingCode = candidate;
        return next();
      }
      attempts++;
    }
    return next(new Error('Failed to generate unique tracking code'));
  } catch (err) {
    return next(err);
  }
});

module.exports = mongoose.model('Order', orderSchema);



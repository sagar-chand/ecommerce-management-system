
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [160, 'Product name cannot exceed 160 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Product slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    compareAtPrice: {
      type: Number,
      min: [0, 'Compare-at price cannot be negative'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    brand: {
      type: String,
      trim: true,
      default: '',
    },
    images: {
      type: [String],
      default: [],
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    stock: {
      type: Number,
      required: [true, 'Stock is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    countInStock: {
      type: Number,
      min: [0, 'Count in stock cannot be negative'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

productSchema.index({ name: 'text', description: 'text' });

productSchema.pre('validate', function syncLegacyProductFields() {
  if (this.countInStock == null) this.countInStock = this.stock;
  if (this.stock == null) this.stock = this.countInStock;

  if (this.image) {
    if (!this.images || this.images.length === 0) this.images = [this.image];
  } else if (this.images && this.images.length > 0) {
    this.image = this.images[0];
  }
});

productSchema.pre(['findOneAndUpdate', 'updateOne', 'updateMany'], function syncLegacyProductUpdates() {
  if (Array.isArray(this.getUpdate())) return;
  const update = this.getUpdate() || {};
  const set = update.$set ? { ...update.$set } : { ...update };

  if (Object.prototype.hasOwnProperty.call(set, 'stock')) set.countInStock = set.stock;
  if (Object.prototype.hasOwnProperty.call(set, 'countInStock')) set.stock = set.countInStock;
  if (Object.prototype.hasOwnProperty.call(set, 'images')) set.image = set.images[0] || '';
  if (Object.prototype.hasOwnProperty.call(set, 'image')) set.images = set.image ? [set.image] : [];

  if (update.$set) {
    this.setUpdate({ ...update, $set: set });
  } else {
    this.setUpdate(set);
  }
});

module.exports = mongoose.model('Product', productSchema);

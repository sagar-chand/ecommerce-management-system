const config = require('./src/config/env');
const { connectDatabase, disconnectDatabase } = require('./src/config/db');
const Category = require('./src/models/Category');
const Product = require('./src/models/Product');

const categories = [
  { name: 'Electronics', slug: 'electronics', description: 'Devices and electronics' },
  { name: 'Accessories', slug: 'accessories', description: 'Everyday accessories' },
  { name: 'Home & Living', slug: 'home-living', description: 'Products for the home' },
];

const products = [
  {
    name: 'Wireless Noise-Cancelling Headphones',
    slug: 'wireless-noise-cancelling-headphones',
    description: 'Comfortable over-ear headphones with active noise cancellation and long battery life.',
    price: 199.99,
    category: 'electronics',
    brand: 'SoundWave',
    countInStock: 18,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Smart Watch',
    slug: 'smart-watch',
    description: 'A fitness-focused smartwatch with health tracking and notifications.',
    price: 149.5,
    category: 'electronics',
    brand: 'NovaTech',
    countInStock: 12,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Everyday Backpack',
    slug: 'everyday-backpack',
    description: 'A durable everyday backpack with padded storage and a clean design.',
    price: 79.99,
    category: 'accessories',
    brand: 'TrailMint',
    countInStock: 24,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Ceramic Table Lamp',
    slug: 'ceramic-table-lamp',
    description: 'A warm, minimal ceramic table lamp for desks and bedside tables.',
    price: 64,
    category: 'home-living',
    brand: 'Haven',
    countInStock: 9,
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=80',
  },
];

async function seed() {
  await connectDatabase(config.mongoUri);

  for (const category of categories) {
    await Category.updateOne(
      { slug: category.slug },
      { $set: category, $setOnInsert: { isActive: true } },
      { upsert: true, runValidators: true },
    );
  }

  for (const product of products) {
    const category = await Category.findOne({ slug: product.category }).select('_id');
    if (!category) throw new Error(`Category not found: ${product.category}`);

    const { category: categorySlug, countInStock, image, ...fields } = product;
    await Product.updateOne(
      { slug: fields.slug },
      {
        $set: {
          ...fields,
          category: category._id,
          stock: countInStock,
          countInStock,
          images: [image],
          image,
          isActive: true,
        },
      },
      { upsert: true, runValidators: true },
    );
  }

  console.log(`Seeded ${categories.length} categories and ${products.length} products.`);
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });

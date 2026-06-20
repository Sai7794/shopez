/**
 * ShopEZ Database Seeder
 * Run: node seed.js
 * Creates admin user and sample products
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Product = require('./models/Product');
const Cart = require('./models/Cart');
const Transaction = require('./models/Transaction');

const products = [
  {
    name: 'Apple iPhone 15 Pro Max',
    price: 134900,
    description: 'The most powerful iPhone ever with A17 Pro chip, titanium design, and a 48MP camera system.',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400',
    stock: 50,
    rating: 4.9,
    isFeatured: true,
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    price: 129999,
    description: 'Samsung\'s flagship with built-in S Pen, 200MP camera, and Snapdragon 8 Gen 3.',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1707196702982-72b6a9cef61b?w=400',
    stock: 35,
    rating: 4.8,
    isFeatured: true,
  },
  {
    name: 'Sony WH-1000XM5 Headphones',
    price: 29990,
    description: 'Industry-leading noise cancellation with 30-hour battery life and premium audio quality.',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=400',
    stock: 80,
    rating: 4.7,
    isFeatured: true,
  },
  {
    name: 'MacBook Pro 14" M3',
    price: 199900,
    description: 'Apple M3 chip delivers breakthrough performance for professional workflows.',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400',
    stock: 20,
    rating: 4.9,
    isFeatured: true,
  },
  {
    name: 'Nike Air Max 270',
    price: 10995,
    description: 'Lifestyle shoe with the largest Max Air unit for all-day comfort and bold style.',
    category: 'Clothing',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
    stock: 150,
    rating: 4.6,
    isFeatured: false,
  },
  {
    name: 'Levi\'s 501 Original Jeans',
    price: 3999,
    description: 'The original blue jean since 1873. Classic straight fit with button fly.',
    category: 'Clothing',
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400',
    stock: 200,
    rating: 4.4,
    isFeatured: false,
  },
  {
    name: 'The Psychology of Money',
    price: 399,
    description: 'Timeless lessons on wealth, greed, and happiness by Morgan Housel.',
    category: 'Books',
    image: 'https://images.unsplash.com/photo-1592496431122-2349e0fbc666?w=400',
    stock: 500,
    rating: 4.8,
    isFeatured: true,
  },
  {
    name: 'Dyson V15 Vacuum Cleaner',
    price: 52900,
    description: 'Laser detects hidden dust with powerful suction and intelligent auto mode.',
    category: 'Home & Garden',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
    stock: 40,
    rating: 4.7,
    isFeatured: false,
  },
  {
    name: 'Yoga Mat Premium',
    price: 1499,
    description: 'Non-slip 6mm thick yoga mat with alignment lines and carrying strap.',
    category: 'Sports',
    image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400',
    stock: 300,
    rating: 4.5,
    isFeatured: false,
  },
  {
    name: 'L\'Oreal Paris Serum',
    price: 799,
    description: '1.5% Pure Hyaluronic Acid serum for intense hydration and glowing skin.',
    category: 'Beauty',
    image: 'https://images.unsplash.com/photo-1556228720-da3d7ef42e92?w=400',
    stock: 400,
    rating: 4.3,
    isFeatured: false,
  },
  {
    name: 'LEGO Star Wars Set',
    price: 5999,
    description: 'Build the Millennium Falcon with 1351 pieces. For ages 9+.',
    category: 'Toys',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
    stock: 75,
    rating: 4.8,
    isFeatured: false,
  },
  {
    name: 'iPad Pro 12.9" M2',
    price: 112900,
    description: 'Supercharged by M2 chip with Liquid Retina XDR display and Apple Pencil support.',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400',
    stock: 30,
    rating: 4.8,
    isFeatured: true,
  },
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    await Cart.deleteMany({});
    await Transaction.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create admin user
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash('Admin@123', salt);

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@shopez.com',
      password: 'Admin@123',
      role: 'admin',
    });
    console.log('👤 Admin created: admin@shopez.com / Admin@123');

    // Create test user
    const user = await User.create({
      name: 'Test User',
      email: 'user@shopez.com',
      password: 'User@123',
    });
    console.log('👤 User created: user@shopez.com / User@123');

    // Create products
    const createdProducts = await Product.insertMany(
      products.map((p) => ({ ...p, createdBy: admin._id }))
    );
    console.log(`📦 Created ${createdProducts.length} products`);

    // Create sample transaction for test user
    const sampleTransaction = await Transaction.create({
      userId: user._id,
      products: [
        {
          productId: createdProducts[0]._id,
          name: createdProducts[0].name,
          quantity: 1,
          price: createdProducts[0].price,
          image: createdProducts[0].image,
        },
      ],
      total: createdProducts[0].price,
      status: 'completed',
    });

    // Update user's owned products
    await User.findByIdAndUpdate(user._id, {
      $push: { ownedProducts: createdProducts[0]._id },
    });

    console.log('💳 Sample transaction created');
    console.log('\n✅ Database seeded successfully!');
    console.log('─────────────────────────────────');
    console.log('Admin → admin@shopez.com / Admin@123');
    console.log('User  → user@shopez.com  / User@123');
    console.log('─────────────────────────────────\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedDB();

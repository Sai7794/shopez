const Transaction = require('../models/Transaction');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const User = require('../models/User');

// @desc    Create transaction (Place Order)
// @route   POST /api/transaction
// @access  Private
const createTransaction = async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod } = req.body;

    // Get user's cart
    const cart = await Cart.findOne({ userId: req.user._id }).populate(
      'items.productId'
    );

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart is empty. Add items before placing order.',
      });
    }

    // Build products array & calculate total
    let total = 0;
    const products = [];
    const ownedProductIds = [];

    for (const item of cart.items) {
      const product = item.productId;

      if (!product) {
        return res.status(400).json({
          success: false,
          message: 'One or more products are no longer available',
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for: ${product.name}`,
        });
      }

      const itemTotal = product.price * item.quantity;
      total += itemTotal;
      ownedProductIds.push(product._id);

      products.push({
        productId: product._id,
        name: product.name,
        quantity: item.quantity,
        price: product.price,
        image: product.image,
      });

      // Deduct stock
      await Product.findByIdAndUpdate(product._id, {
        $inc: { stock: -item.quantity },
      });
    }

    // Create transaction
    const transaction = await Transaction.create({
      userId: req.user._id,
      products,
      total: parseFloat(total.toFixed(2)),
      status: 'completed',
      shippingAddress,
      paymentMethod: paymentMethod || 'Card',
    });

    // Add products to user's ownedProducts
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { ownedProducts: { $each: ownedProductIds } },
    });

    // Clear the cart
    await Cart.findOneAndUpdate({ userId: req.user._id }, { items: [] });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      transaction,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get transactions
// @route   GET /api/transaction
// @access  Private (User gets own, Admin gets all)
const getTransactions = async (req, res, next) => {
  try {
    let query = {};

    // Regular users only see their own transactions
    if (req.user.role !== 'admin') {
      query.userId = req.user._id;
    }

    const transactions = await Transaction.find(query)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single transaction
// @route   GET /api/transaction/:id
// @access  Private
const getTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id).populate(
      'userId',
      'name email'
    );

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    // Non-admin can only access own transactions
    if (
      req.user.role !== 'admin' &&
      transaction.userId._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.status(200).json({ success: true, transaction });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard analytics (Admin)
// @route   GET /api/transaction/analytics
// @access  Admin
const getAnalytics = async (req, res, next) => {
  try {
    const totalTransactions = await Transaction.countDocuments();
    const totalRevenue = await Transaction.aggregate([
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]);

    const totalProducts = await Product.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'user' });

    // Monthly revenue (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRevenue = await Transaction.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Category-wise sales
    const categorySales = await Transaction.aggregate([
      { $unwind: '$products' },
      {
        $lookup: {
          from: 'products',
          localField: 'products.productId',
          foreignField: '_id',
          as: 'productInfo',
        },
      },
      { $unwind: '$productInfo' },
      {
        $group: {
          _id: '$productInfo.category',
          sales: { $sum: { $multiply: ['$products.quantity', '$products.price'] } },
          count: { $sum: '$products.quantity' },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      analytics: {
        totalTransactions,
        totalRevenue: totalRevenue[0]?.total || 0,
        totalProducts,
        totalUsers,
        monthlyRevenue,
        categorySales,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createTransaction, getTransactions, getTransaction, getAnalytics };

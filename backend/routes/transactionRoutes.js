const express = require('express');
const router = express.Router();
const {
  createTransaction,
  getTransactions,
  getTransaction,
  getAnalytics,
} = require('../controllers/transactionController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

router.post('/', protect, createTransaction);
router.get('/', protect, getTransactions);
router.get('/analytics', protect, adminOnly, getAnalytics);
router.get('/:id', protect, getTransaction);

module.exports = router;

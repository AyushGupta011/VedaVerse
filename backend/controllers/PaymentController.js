import Razorpay from 'razorpay';
import crypto from 'crypto';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Create Razorpay order
export const createPaymentOrder = async (req, res) => {
  try {
    const { amount } = req.body;
    
    if (!amount || amount < 1) {
      return res.status(400).json({ message: 'Invalid amount. Minimum ₹1 required.' });
    }

    // Create Razorpay order
    const options = {
      amount: amount * 100, // Razorpay expects amount in paise
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      notes: {
        userId: req.user.id,
        purpose: 'Wallet Top-up'
      }
    };

    const order = await razorpay.orders.create(options);

    // Create pending transaction
    const transaction = new Transaction({
      user: req.user.id,
      type: 'credit',
      amount: amount,
      description: 'Wallet Top-up',
      status: 'pending',
      paymentMethod: 'razorpay',
      razorpayOrderId: order.id,
      metadata: {
        orderDetails: order
      }
    });

    await transaction.save();

    return res.status(200).json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency
      },
      transactionId: transaction._id,
      key: process.env.RAZORPAY_KEY_ID
    });

  } catch (error) {
    console.error('Error creating payment order:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Failed to create payment order',
      error: error.message 
    });
  }
};

// Verify payment and update wallet
export const verifyPayment = async (req, res) => {
  try {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      transactionId 
    } = req.body;

    // Verify signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    const isAuthentic = expectedSignature === razorpay_signature;

    if (!isAuthentic) {
      // Update transaction as failed
      await Transaction.findByIdAndUpdate(transactionId, {
        status: 'failed',
        metadata: { error: 'Invalid signature' }
      });

      return res.status(400).json({
        success: false,
        message: 'Payment verification failed'
      });
    }

    // Payment is authentic - update transaction and wallet
    const transaction = await Transaction.findById(transactionId);
    
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    // Update transaction
    transaction.status = 'success';
    transaction.razorpayPaymentId = razorpay_payment_id;
    transaction.razorpaySignature = razorpay_signature;
    await transaction.save();

    // Update user wallet
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.wallet = (user.wallet || 0) + transaction.amount;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Payment successful',
      wallet: user.wallet,
      transaction: {
        id: transaction._id,
        amount: transaction.amount,
        reference: transaction.reference,
        status: transaction.status
      }
    });

  } catch (error) {
    console.error('Error verifying payment:', error);
    return res.status(500).json({
      success: false,
      message: 'Payment verification failed',
      error: error.message
    });
  }
};

// Get user transactions
export const getUserTransactions = async (req, res) => {
  try {
    const { limit = 50, skip = 0 } = req.query;

    const transactions = await Transaction.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .select('-razorpaySignature -metadata');

    const total = await Transaction.countDocuments({ user: req.user.id });

    return res.status(200).json({
      success: true,
      transactions,
      total,
      hasMore: skip + transactions.length < total
    });

  } catch (error) {
    console.error('Error fetching transactions:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch transactions',
      error: error.message
    });
  }
};

// Get wallet balance (existing function, keeping for compatibility)
export const getWalletBalance = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('wallet');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.status(200).json({ 
      success: true,
      wallet: user.wallet || 0 
    });
  } catch (error) {
    console.error('Error fetching wallet balance:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
};

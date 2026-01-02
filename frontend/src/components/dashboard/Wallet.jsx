import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Wallet as WalletIcon, CreditCard, Plus, Minus, History, Download, Shield, Clock, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { paymentsAPI } from '../../utils/api';
import { useAuth } from '../../utils/auth';

const Wallet = () => {
  const { user, updateProfile } = useAuth();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddMoney, setShowAddMoney] = useState(false);
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    fetchWalletData();
  }, []);

  const fetchWalletData = async () => {
    setIsLoading(true);
    try {
      const [balanceRes, transactionsRes] = await Promise.all([
        paymentsAPI.getWallet(),
        paymentsAPI.getTransactions({ limit: 50 })
      ]);
      
      const walletBalance = balanceRes.data.wallet || 0;
      setBalance(walletBalance);
      
      // Update user context with fetched wallet balance
      updateProfile({ wallet: walletBalance });
      
      // Set real transactions from backend
      if (transactionsRes.data.success && transactionsRes.data.transactions) {
        const formattedTransactions = transactionsRes.data.transactions.map(txn => ({
          id: txn._id,
          type: txn.type,
          amount: txn.amount,
          description: txn.description,
          date: txn.createdAt,
          status: txn.status,
          reference: txn.reference
        }));
        setTransactions(formattedTransactions);
      }
      
    } catch (error) {
      console.error('Error fetching wallet data:', error);
      toast.error('Failed to load wallet data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddMoney = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    const amountValue = parseFloat(amount);

    setIsProcessing(true);
    try {
      // Create Razorpay order
      const orderResponse = await paymentsAPI.createOrder(amountValue);
      
      if (!orderResponse.data.success) {
        throw new Error('Failed to create payment order');
      }

      const { order, transactionId, key } = orderResponse.data;

      // Initialize Razorpay checkout
      const options = {
        key: key,
        amount: order.amount,
        currency: order.currency,
        name: 'VedaVerse',
        description: 'Wallet Top-up',
        order_id: order.id,
        handler: async function (response) {
          try {
            // Verify payment on backend
            const verifyResponse = await paymentsAPI.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              transactionId: transactionId
            });

            if (verifyResponse.data.success) {
              const newWalletBalance = verifyResponse.data.wallet;
              setBalance(newWalletBalance);
              updateProfile({ wallet: newWalletBalance });
              
              // Refresh transactions
              await fetchWalletData();
              
              setShowAddMoney(false);
              setAmount('');
              toast.success(`Successfully added ₹${amountValue} to your wallet!`);
            } else {
              toast.error('Payment verification failed');
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            toast.error('Payment verification failed. Please contact support.');
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: user?.phone || ''
        },
        theme: {
          color: '#F59E0B'
        },
        modal: {
          ondismiss: function() {
            setIsProcessing(false);
            toast.error('Payment cancelled');
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();

    } catch (error) {
      console.error('Error adding money:', error);
      toast.error('Failed to initiate payment. Please try again.');
      setIsProcessing(false);
    }
  };

  const quickAmounts = [100, 500, 1000, 2000, 5000];

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const handleRefresh = () => {
    fetchWalletData();
  };

  const handleExportTransactions = () => {
    // Create CSV content
    const headers = ['Date', 'Description', 'Type', 'Amount', 'Status', 'Reference'];
    const csvContent = [
      headers.join(','),
      ...transactions.map(txn => [
        formatDate(txn.date),
        `"${txn.description}"`,
        txn.type,
        txn.amount,
        txn.status,
        txn.reference
      ].join(','))
    ].join('\n');
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `astrotalk-transactions-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    toast.success('Transactions exported successfully!');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading wallet data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">My Wallet</h1>
            <p className="text-gray-600">Manage your wallet balance and view transaction history</p>
          </div>
          <button
            onClick={handleRefresh}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Balance Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl shadow-xl p-6 mb-8"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-white text-lg font-medium mb-1">Current Balance</h2>
            <div className="text-4xl font-bold text-white">₹{balance.toLocaleString()}</div>
            <p className="text-white/80 text-sm mt-2">
              Last updated: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
          <div className="relative">
            <WalletIcon className="w-16 h-16 text-white opacity-80" />
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center">
              <span className="text-yellow-600 font-bold">₹</span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => setShowAddMoney(true)}
            className="flex-1 flex items-center justify-center space-x-2 bg-white text-yellow-700 py-3 rounded-lg font-bold hover:bg-yellow-50 hover:shadow-lg transition-all duration-300"
          >
            <Plus className="w-5 h-5" />
            <span>Add Money</span>
          </button>
          <button 
            onClick={() => document.getElementById('transaction-section')?.scrollIntoView({ behavior: 'smooth' })}
            className="flex-1 flex items-center justify-center space-x-2 bg-white/20 text-white py-3 rounded-lg font-bold hover:bg-white/30 transition-colors"
          >
            <History className="w-5 h-5" />
            <span>View History</span>
          </button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Plus className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-800">
                ₹{transactions.filter(t => t.type === 'credit').reduce((sum, t) => sum + t.amount, 0).toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">Total Added</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <Minus className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-800">
                ₹{transactions.filter(t => t.type === 'debit').reduce((sum, t) => sum + t.amount, 0).toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">Total Spent</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-800">
                {transactions.length}
              </div>
              <div className="text-sm text-gray-600">Total Transactions</div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Money Modal */}
      {showAddMoney && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-800">Add Money to Wallet</h3>
                <button
                  onClick={() => setShowAddMoney(false)}
                  className="text-gray-500 hover:text-gray-700 p-1 hover:bg-gray-100 rounded"
                  disabled={isProcessing}
                >
                  <Minus className="w-6 h-6 rotate-45" />
                </button>
              </div>

              {/* Quick Amounts */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-700 mb-3">Quick Select</h4>
                <div className="grid grid-cols-3 gap-3">
                  {quickAmounts.map((amt) => (
                    <button
                      key={amt}
                      onClick={() => setAmount(amt.toString())}
                      disabled={isProcessing}
                      className={`py-3 rounded-lg border transition-all ${
                        amount === amt.toString()
                          ? 'border-yellow-500 bg-yellow-50 text-yellow-700'
                          : 'border-gray-300 hover:border-yellow-300 hover:bg-gray-50'
                      } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      ₹{amt}
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      if (isProcessing) return;
                      const custom = prompt('Enter custom amount:');
                      if (custom && !isNaN(custom) && parseFloat(custom) > 0) {
                        setAmount(custom);
                      }
                    }}
                    disabled={isProcessing}
                    className={`col-span-3 py-3 border border-dashed rounded-lg transition-colors ${
                      isProcessing 
                        ? 'border-gray-300 text-gray-400 cursor-not-allowed' 
                        : 'border-gray-300 hover:border-yellow-300 text-gray-600 hover:text-yellow-700 hover:bg-yellow-50'
                    }`}
                  >
                    Custom Amount
                  </button>
                </div>
              </div>

              {/* Amount Input */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enter Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">₹</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    disabled={isProcessing}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 disabled:bg-gray-100 disabled:cursor-not-allowed"
                    min="1"
                    step="1"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">Minimum amount: ₹10</p>
              </div>

              {/* Payment Methods */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-700 mb-3">Payment Method</h4>
                <div className="space-y-2">
                  {[
                    { id: 'upi', label: 'UPI', icon: '📱', description: 'Instant transfer via UPI ID' },
                    { id: 'card', label: 'Credit/Debit Card', icon: '💳', description: 'Visa, Mastercard, RuPay' },
                    { id: 'netbanking', label: 'Net Banking', icon: '🏦', description: 'All major banks supported' }
                  ].map((method) => (
                    <label
                      key={method.id}
                      className={`flex items-start space-x-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                        paymentMethod === method.id
                          ? 'border-yellow-500 bg-yellow-50'
                          : 'border-gray-300 hover:border-yellow-300'
                      } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.id}
                        checked={paymentMethod === method.id}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="text-yellow-500 mt-1"
                        disabled={isProcessing}
                      />
                      <span className="text-2xl">{method.icon}</span>
                      <div className="flex-1">
                        <div className="font-medium">{method.label}</div>
                        <div className="text-sm text-gray-500">{method.description}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Security Info */}
              <div className="mb-6 p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Shield className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-blue-700">All transactions are 100% secure</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowAddMoney(false)}
                  disabled={isProcessing}
                  className="flex-1 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddMoney}
                  disabled={isProcessing || !amount}
                  className="flex-1 py-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5" />
                      <span>Add ₹{amount || '0'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Recent Transactions */}
      <div id="transaction-section" className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-gray-800">Recent Transactions</h3>
            <p className="text-gray-600 text-sm mt-1">Last 30 days activity</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleExportTransactions}
              className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span className="text-sm font-medium">Export CSV</span>
            </button>
            <button 
              onClick={handleRefresh}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>

        {transactions.length > 0 ? (
          <div className="space-y-4">
            {transactions.map((txn) => (
              <motion.div
                key={txn.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    txn.type === 'credit' ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    {txn.type === 'credit' ? (
                      <Plus className={`w-6 h-6 ${txn.type === 'credit' ? 'text-green-600' : 'text-red-600'}`} />
                    ) : (
                      <Minus className={`w-6 h-6 ${txn.type === 'credit' ? 'text-green-600' : 'text-red-600'}`} />
                    )}
                  </div>
                  <div>
                    <div className="font-medium text-gray-800">{txn.description}</div>
                    <div className="flex items-center space-x-4 mt-1">
                      <div className="text-sm text-gray-500">{formatDate(txn.date)}</div>
                      <div className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded">
                        Ref: {txn.reference}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-lg font-bold ${txn.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                    {txn.type === 'credit' ? '+' : '-'}₹{txn.amount}
                  </div>
                  <div className={`text-xs px-2 py-1 rounded-full inline-block mt-2 ${
                    txn.status === 'success' 
                      ? 'bg-green-100 text-green-800' 
                      : txn.status === 'pending'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {txn.status.charAt(0).toUpperCase() + txn.status.slice(1)}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <CreditCard className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-800 mb-2">No transactions yet</h4>
            <p className="text-gray-600 mb-6">Your transaction history will appear here</p>
            <button
              onClick={() => setShowAddMoney(true)}
              className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-medium transition-colors"
            >
              Make Your First Transaction
            </button>
          </div>
        )}

        {transactions.length > 0 && (
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="text-sm text-gray-600">
                Showing {transactions.length} transactions
              </div>
              <div className="flex space-x-3">
                <button className="px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors">
                  Filter
                </button>
                <button className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-medium transition-colors">
                  View All Transactions
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h4 className="font-bold text-gray-800">Secure Payments</h4>
              <p className="text-gray-600 text-sm mt-1">
                All transactions are encrypted and secure with bank-level security.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h4 className="font-bold text-gray-800">Instant Processing</h4>
              <p className="text-gray-600 text-sm mt-1">
                Wallet top-ups are processed instantly. No waiting time required.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Download className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h4 className="font-bold text-gray-800">Export Records</h4>
              <p className="text-gray-600 text-sm mt-1">
                Download your transaction history in CSV format for record keeping.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="mt-12 bg-gray-50 rounded-2xl p-8">
        <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">
          Frequently Asked Questions
        </h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6">
            <h4 className="font-bold text-gray-800 mb-3">How do I add money to my wallet?</h4>
            <p className="text-gray-600 text-sm">
              Click the "Add Money" button, choose your amount and payment method. 
              Your wallet will be credited instantly after successful payment.
            </p>
          </div>
          <div className="bg-white rounded-xl p-6">
            <h4 className="font-bold text-gray-800 mb-3">Is my money safe?</h4>
            <p className="text-gray-600 text-sm">
              Yes, all transactions are secured with 256-bit SSL encryption. 
              We use industry-standard security measures to protect your funds.
            </p>
          </div>
          <div className="bg-white rounded-xl p-6">
            <h4 className="font-bold text-gray-800 mb-3">Can I get a refund?</h4>
            <p className="text-gray-600 text-sm">
              Wallet balance is non-refundable. However, unused balance can be used 
              for future consultations anytime.
            </p>
          </div>
          <div className="bg-white rounded-xl p-6">
            <h4 className="font-bold text-gray-800 mb-3">How long do transactions take?</h4>
            <p className="text-gray-600 text-sm">
              Most transactions are instant. In rare cases, it may take up to 
              24 hours for the amount to reflect in your wallet.
            </p>
          </div>
        </div>
      </div>

      {/* Support Section */}
      <div className="mt-8 text-center">
        <p className="text-gray-600">
          Need help with your wallet?{' '}
          <button className="text-yellow-600 hover:text-yellow-700 font-medium">
            Contact Support
          </button>
        </p>
        <p className="text-gray-500 text-sm mt-2">
          Our support team is available 24/7 to assist you
        </p>
      </div>
    </div>
  );
};

export default Wallet;
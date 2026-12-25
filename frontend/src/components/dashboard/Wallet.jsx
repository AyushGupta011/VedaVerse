import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wallet as WalletIcon,
  CreditCard,
  Plus,
  Minus,
  History,
  Download,
  Shield,
  RefreshCw,
  X,
  Smartphone,
  Landmark,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { paymentsAPI } from '../../utils/api';
import { useAuth } from '../../utils/auth';
import { ZodiacWheel } from '../chat/CosmicThinking';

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
        paymentsAPI.getTransactions({ limit: 50 }),
      ]);

      const walletBalance = balanceRes.data.wallet || 0;
      setBalance(walletBalance);
      updateProfile({ wallet: walletBalance });

      if (transactionsRes.data.success && transactionsRes.data.transactions) {
        setTransactions(
          transactionsRes.data.transactions.map((txn) => ({
            id: txn._id,
            type: txn.type,
            amount: txn.amount,
            description: txn.description,
            date: txn.createdAt,
            status: txn.status,
            reference: txn.reference,
          }))
        );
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
      const orderResponse = await paymentsAPI.createOrder(amountValue);
      if (!orderResponse.data.success) {
        throw new Error('Failed to create payment order');
      }

      const { order, transactionId, key } = orderResponse.data;
      const options = {
        key,
        amount: order.amount,
        currency: order.currency,
        name: 'VedaVerse',
        description: 'Wallet Top-up',
        order_id: order.id,
        handler: async function (response) {
          try {
            const verifyResponse = await paymentsAPI.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              transactionId,
            });

            if (verifyResponse.data.success) {
              const newWalletBalance = verifyResponse.data.wallet;
              setBalance(newWalletBalance);
              updateProfile({ wallet: newWalletBalance });
              await fetchWalletData();
              setShowAddMoney(false);
              setAmount('');
              toast.success(`Added ₹${amountValue} to your wallet`);
            } else {
              toast.error('Payment verification failed');
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            toast.error('Payment verification failed.');
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: user?.phone || '',
        },
        theme: { color: '#C8A25F' },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
            toast.error('Payment cancelled');
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error('Error adding money:', error);
      toast.error('Failed to initiate payment.');
      setIsProcessing(false);
    }
  };

  const quickAmounts = [100, 500, 1000, 2000, 5000];

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  const handleExportTransactions = () => {
    const headers = ['Date', 'Description', 'Type', 'Amount', 'Status', 'Reference'];
    const csvContent = [
      headers.join(','),
      ...transactions.map((txn) =>
        [
          formatDate(txn.date),
          `"${txn.description}"`,
          txn.type,
          txn.amount,
          txn.status,
          txn.reference,
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vedaverse-transactions-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    toast.success('Transactions exported');
  };

  if (isLoading) {
    return (
      <div className="vv-panel rounded-2xl py-16 flex flex-col items-center">
        <ZodiacWheel size={44} className="mb-3" />
        <p className="vv-mono text-[11px] text-[#7d7468]">LOADING LEDGER</p>
      </div>
    );
  }

  const totalAdded = transactions
    .filter((t) => t.type === 'credit')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalSpent = transactions
    .filter((t) => t.type === 'debit')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6">
      {/* Balance Hero Panel */}
      <div className="vv-panel rounded-2xl p-6 sm:p-8 border-[rgba(200,162,95,0.28)]">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 mb-6">
          <div>
            <p className="vv-mono text-[10px] uppercase tracking-[0.14em] text-[#c8a25f] mb-1.5">
              Available Balance
            </p>
            <div className="vv-mono text-4xl font-medium text-[#f5efe6]">
              ₹{balance.toLocaleString('en-IN')}
            </div>
            <p className="text-xs text-[#7d7468] mt-1.5">
              Used for live chat, audio, and video consultations.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchWalletData}
              className="vv-btn-ghost p-2.5 rounded-lg text-[#b7aea0] hover:text-[#f5efe6] cursor-pointer"
              title="Refresh balance"
              aria-label="Refresh balance"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <div className="w-11 h-11 rounded-xl bg-[#1b1916] border border-[rgba(200,162,95,0.3)] flex items-center justify-center">
              <WalletIcon className="w-5 h-5 text-[#d4b06c]" />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setShowAddMoney(true)}
            className="vv-btn-gold inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add funds
          </button>
          <button
            type="button"
            onClick={() =>
              document.getElementById('transaction-section')?.scrollIntoView({ behavior: 'smooth' })
            }
            className="vv-btn-ghost inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-sm font-medium cursor-pointer"
          >
            <History className="w-4 h-4 text-[#c8a25f]" />
            View ledger
          </button>
        </div>
      </div>

      {/* Metrics Strip */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="vv-card rounded-xl p-5">
          <p className="vv-mono text-[10px] uppercase tracking-wider text-[#7d7468] mb-1">
            Total Added
          </p>
          <p className="vv-mono text-2xl font-medium text-emerald-400">
            ₹{totalAdded.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="vv-card rounded-xl p-5">
          <p className="vv-mono text-[10px] uppercase tracking-wider text-[#7d7468] mb-1">
            Total Spent
          </p>
          <p className="vv-mono text-2xl font-medium text-[#f5efe6]">
            ₹{totalSpent.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="vv-card rounded-xl p-5">
          <p className="vv-mono text-[10px] uppercase tracking-wider text-[#7d7468] mb-1">
            Transactions
          </p>
          <p className="vv-mono text-2xl font-medium text-[#d9b878]">{transactions.length}</p>
        </div>
      </div>

      {/* Transactions */}
      <div id="transaction-section" className="vv-panel rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[rgba(237,227,206,0.08)] flex items-center justify-between gap-3">
          <div>
            <h3 className="vv-serif text-xl text-[#f5efe6]">Transaction Ledger</h3>
            <p className="text-xs text-[#7d7468]">Recent wallet credits and session charges</p>
          </div>
          {transactions.length > 0 && (
            <button
              type="button"
              onClick={handleExportTransactions}
              className="vv-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#c8a25f]" />
              Export CSV
            </button>
          )}
        </div>

        {transactions.length > 0 ? (
          <div className="divide-y divide-[rgba(237,227,206,0.07)]">
            {transactions.map((txn) => (
              <div
                key={txn.id}
                className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#1b1916]/60 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${
                      txn.type === 'credit'
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                        : 'bg-[#1b1916] border-[rgba(237,227,206,0.1)] text-[#b7aea0]'
                    }`}
                  >
                    {txn.type === 'credit' ? (
                      <Plus className="w-4 h-4" />
                    ) : (
                      <Minus className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#f5efe6] truncate">
                      {txn.description}
                    </p>
                    <p className="vv-mono text-[10px] text-[#7d7468] mt-0.5 truncate">
                      {formatDate(txn.date)} · REF {txn.reference}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p
                    className={`vv-mono text-sm font-medium ${
                      txn.type === 'credit' ? 'text-emerald-400' : 'text-[#f5efe6]'
                    }`}
                  >
                    {txn.type === 'credit' ? '+' : '-'}₹{txn.amount}
                  </p>
                  <span
                    className={`vv-mono text-[10px] uppercase ${
                      txn.status === 'success'
                        ? 'text-emerald-400/80'
                        : txn.status === 'pending'
                        ? 'text-[#d9b878]'
                        : 'text-rose-400'
                    }`}
                  >
                    {txn.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-14 px-4 text-center">
            <CreditCard className="w-7 h-7 text-[#5c554c] mx-auto mb-3" />
            <h4 className="text-sm font-medium text-[#f5efe6] mb-1">No transactions yet</h4>
            <p className="text-xs text-[#7d7468] mb-5">
              Credits added and consultation charges will appear here.
            </p>
            <button
              type="button"
              onClick={() => setShowAddMoney(true)}
              className="vv-btn-gold px-4 py-2 rounded-lg text-xs cursor-pointer"
            >
              Add funds
            </button>
          </div>
        )}
      </div>

      {/* Add Money Modal */}
      <AnimatePresence>
        {showAddMoney && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[2500] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => !isProcessing && setShowAddMoney(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              className="vv-panel rounded-2xl w-full max-w-md p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="vv-serif text-2xl text-[#f5efe6]">Add funds</h3>
                <button
                  type="button"
                  onClick={() => setShowAddMoney(false)}
                  className="p-1.5 rounded-lg text-[#7d7468] hover:text-[#f5efe6] hover:bg-[#1b1916] cursor-pointer"
                  disabled={isProcessing}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-4">
                {quickAmounts.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setAmount(amt.toString())}
                    disabled={isProcessing}
                    className={`vv-mono py-2.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                      amount === amt.toString()
                        ? 'bg-[rgba(200,162,95,0.16)] border-[rgba(200,162,95,0.45)] text-[#d9b878]'
                        : 'bg-[#1b1916] border-[rgba(237,227,206,0.09)] text-[#f5efe6] hover:border-[rgba(237,227,206,0.2)]'
                    }`}
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>

              <div className="mb-5">
                <label className="block text-xs text-[#7d7468] mb-1.5">Amount (INR)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#c8a25f] vv-mono text-sm">
                    ₹
                  </span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0"
                    disabled={isProcessing}
                    min="10"
                    className="w-full pl-8 pr-4 py-2.5 bg-[#1b1916] border border-[rgba(237,227,206,0.12)] rounded-lg vv-mono text-sm text-[#f5efe6] focus:outline-none focus:border-[rgba(200,162,95,0.5)]"
                  />
                </div>
              </div>

              <div className="space-y-2 mb-5">
                {[
                  { id: 'upi', label: 'UPI', desc: 'Instant transfer', icon: Smartphone },
                  { id: 'card', label: 'Card', desc: 'Visa, Mastercard, RuPay', icon: CreditCard },
                  { id: 'netbanking', label: 'Net banking', desc: 'All major banks', icon: Landmark },
                ].map((m) => {
                  const Icon = m.icon;
                  const active = paymentMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[rgba(200,162,95,0.1)] border-[rgba(200,162,95,0.38)]'
                          : 'bg-[#1b1916] border-[rgba(237,227,206,0.08)]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${active ? 'text-[#d4b06c]' : 'text-[#7d7468]'}`} />
                      <div>
                        <p className="text-xs font-medium text-[#f5efe6]">{m.label}</p>
                        <p className="text-[11px] text-[#7d7468]">{m.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 text-[11px] text-[#7d7468] mb-5">
                <Shield className="w-3.5 h-3.5 text-[#c8a25f]" />
                Processed securely via Razorpay
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddMoney(false)}
                  disabled={isProcessing}
                  className="vv-btn-ghost flex-1 py-2.5 rounded-lg text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddMoney}
                  disabled={isProcessing || !amount}
                  className="vv-btn-gold flex-1 py-2.5 rounded-lg text-xs cursor-pointer"
                >
                  {isProcessing ? 'Processing...' : `Add ₹${amount || '0'}`}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Wallet;

# Razorpay Payment Integration Setup

## Installation

1. Install Razorpay SDK in the backend:
```bash
cd backend
npm install razorpay
```

## Razorpay Account Setup

1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/signup)
2. Sign up or log in to your account
3. Navigate to Settings → API Keys
4. Generate API Keys (Test Mode for development)
5. Copy the **Key ID** and **Key Secret**

## Configuration

Add the following to your `backend/.env` file:

```env
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxx
```

**Note:** 
- For development, use **Test Mode** keys (starts with `rzp_test_`)
- For production, use **Live Mode** keys (starts with `rzp_live_`)
- Never commit your `.env` file to Git

## Testing in Development

### Test Cards for Razorpay Test Mode:

**Successful Payment:**
- Card Number: `4111 1111 1111 1111`
- CVV: Any 3 digits
- Expiry: Any future date

**Failed Payment:**
- Card Number: `4000 0000 0000 0002`
- CVV: Any 3 digits
- Expiry: Any future date

### Test UPI:
- UPI ID: `success@razorpay`
- This will simulate a successful payment

## Features Implemented

1. **Payment Order Creation** - Creates Razorpay order with amount
2. **Payment Verification** - Verifies payment signature for security
3. **Transaction History** - Stores all transactions in database
4. **Wallet Update** - Automatically updates user wallet after successful payment
5. **Error Handling** - Handles failed payments and verification errors

## API Endpoints

### Create Payment Order
```
POST /api/payments/create-order
Body: { amount: 1000 }
Response: { success: true, order: {...}, transactionId: "...", key: "..." }
```

### Verify Payment
```
POST /api/payments/verify
Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature, transactionId }
Response: { success: true, wallet: 5000, transaction: {...} }
```

### Get Transactions
```
GET /api/payments/transactions?limit=50&skip=0
Response: { success: true, transactions: [...], total: 100, hasMore: true }
```

### Get Wallet Balance
```
GET /api/payments/wallet
Response: { success: true, wallet: 5000 }
```

## Frontend Integration

The Razorpay checkout script is already added to `index.html`. The Wallet component handles:
1. Opening Razorpay checkout modal
2. Processing payment response
3. Verifying payment on backend
4. Updating wallet balance
5. Refreshing transaction history

## Security Features

- HMAC SHA256 signature verification
- Server-side payment validation
- Secure API key management
- Transaction reference tracking
- Status tracking (pending/success/failed)

## Going Live

1. Switch to Live Mode in Razorpay Dashboard
2. Generate Live API Keys
3. Update `.env` with live keys:
   ```env
   RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxx
   RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxx
   ```
4. Complete KYC verification in Razorpay Dashboard
5. Set up webhooks for payment notifications (optional)

## Troubleshooting

**Payment not working?**
- Check if Razorpay script is loaded in browser console
- Verify API keys are correct in `.env`
- Check browser console for errors
- Ensure backend server is running

**Verification failed?**
- Check if RAZORPAY_KEY_SECRET matches in `.env`
- Verify the signature calculation logic
- Check server logs for error details

## Support

For Razorpay-specific issues, refer to:
- [Razorpay Documentation](https://razorpay.com/docs/)
- [Razorpay API Reference](https://razorpay.com/docs/api/)
- [Integration Guide](https://razorpay.com/docs/payments/payment-gateway/web-integration/)

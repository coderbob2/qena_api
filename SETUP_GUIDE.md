# Qena API Integration - Quick Setup Guide

## 🚀 Quick Start (5 Minutes)

### Step 1: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 2: Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### Step 3: Start Backend Server

Open a terminal and run:

```bash
cd backend
npm run dev
```

You should see:
```
🚀 Server is running on http://localhost:5454
📚 API Documentation: http://localhost:5454/api
```

### Step 4: Start Frontend Server

Open another terminal and run:

```bash
cd frontend
npm run dev
```

You should see:
```
VITE ready in X ms
➜  Local:   http://localhost:3000/
```

### Step 5: Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## 🎯 Testing the Application

### Test 1: Register a Customer

1. Navigate to **Customers** page
2. Fill in the customer registration form (pre-filled with test data)
3. Click "Register Customer"
4. Copy the returned Customer ID

### Test 2: Request a Loan Offer

1. Navigate to **Loans** page
2. Paste the Customer ID from Test 1
3. Enter a callback URL (e.g., `https://yourapp.com/callback`)
4. Click "Request Loan Offer"
5. Switch to "View Offers" tab to see available offers

### Test 3: Accept a Loan Offer

1. In the **Loans** page, view the offers
2. Click "Accept Offer" on any available offer
3. This will create a contract

### Test 4: Manage Contracts

1. Navigate to **Contracts** page
2. Enter the Customer ID
3. Click "Search Contracts"
4. Add disbursement account details
5. Disburse the loan

### Test 5: Process Repayments

1. Navigate to **Repayments** page
2. Enter the Contract ID
3. Click "Make Repayment"
4. Enter the repayment amount
5. Process the payment

## 📝 Pre-configured Test Data

The application comes with test account data:

```
Account Number: 0000000000755
Phone Number: +251925287357
Full Name: Kibru Demeke
```

## 🔧 Troubleshooting

### Backend won't start

1. Check if port 5454 is available
2. Verify `.env` file exists in backend folder
3. Check Node.js version (should be v16+)

### Frontend won't start

1. Check if port 3000 is available
2. Verify all dependencies are installed
3. Clear node_modules and reinstall: `rm -rf node_modules && npm install`

### API errors

1. Check backend server is running
2. Verify API key and credentials in `.env`
3. Check backend logs at `backend/logs/`

### CORS errors

1. Ensure backend is running on port 5454
2. Check proxy configuration in `frontend/vite.config.js`

## 📊 API Health Check

To verify the backend is working:

```bash
curl http://localhost:5454/api/health
```

Expected response:
```json
{
  "status": "OK",
  "message": "Qena API Service is running",
  "timestamp": "2024-XX-XXTXX:XX:XX.XXXZ"
}
```

## 🎨 UI Features Overview

- **Responsive Design**: Works on all screen sizes
- **Real-time Validation**: Instant form validation
- **Toast Notifications**: User-friendly notifications
- **Loading States**: Clear loading indicators
- **Error Handling**: Graceful error messages

## 🔑 Environment Variables

Make sure these are set in `backend/.env`:

```env
QENA_API_KEY=166fb102-3c3f-4f14-9d76-1fbef48734ea
QENA_BASE_URL=http://api-qena-test.qena.dev
QENA_PRODUCT_ID=e0919a60-e210-41a3-ab6d-6ec8ebfc65ab
PORT=5454
NODE_ENV=development
```

## 📱 Mobile Testing

The application is fully responsive. Test on:
- Desktop (1920x1080)
- Tablet (768x1024)
- Mobile (375x667)

## 🚀 Production Deployment

### Backend

```bash
cd backend
npm start
```

### Frontend

```bash
cd frontend
npm run build
```

The build output will be in `frontend/dist/`

## 📞 Support

If you encounter any issues:

1. Check the logs in `backend/logs/`
2. Review error messages in browser console
3. Verify API credentials are correct
4. Ensure all servers are running

## ✅ Checklist

- [ ] Node.js v16+ installed
- [ ] Backend dependencies installed
- [ ] Frontend dependencies installed
- [ ] Backend server running on port 5454
- [ ] Frontend server running on port 3000
- [ ] Can access http://localhost:3000
- [ ] API health check passes
- [ ] Can register a customer
- [ ] Can request loan offer

Happy coding! 🎉
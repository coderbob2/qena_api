# Qena Third Party API Integration

A professional full-stack application integrating with Qena's banking-as-a-service (BaaS) platform for managing customers, loans, contracts, disbursements, and repayments.

## 🚀 Features

- **Customer Management**: Register and manage customer information
- **Loan Offers**: Request and accept loan offers
- **Contract Management**: Manage loan contracts and disbursements
- **Repayment Processing**: Track and process loan repayments
- **Professional UI**: Modern, responsive interface built with React and Tailwind CSS
- **RESTful API**: Robust Node.js/Express backend
- **Error Handling**: Comprehensive error handling and logging
- **Real-time Updates**: Live data synchronization with Qena API

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Git

## 🛠️ Project Structure

```
qena_api/
├── backend/                 # Node.js/Express API server
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Request handlers
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Utility functions
│   │   └── server.js       # Entry point
│   ├── logs/               # Application logs
│   ├── .env                # Environment variables
│   └── package.json
│
└── frontend/               # React application
    ├── src/
    │   ├── components/     # Reusable components
    │   ├── pages/          # Page components
    │   ├── services/       # API client
    │   ├── App.jsx         # Main app component
    │   └── main.jsx        # Entry point
    ├── public/
    └── package.json
```

## ⚙️ Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd qena_api
```

### 2. Install all dependencies

```bash
npm install
```

This will automatically install dependencies for both backend and frontend.

The `.env` file is already configured with test credentials in `backend/.env`:

```env
QENA_API_KEY=166fb102-3c3f-4f14-9d76-1fbef48734ea
QENA_BASE_URL=http://api-qena-test.qena.dev
QENA_PRODUCT_ID=e0919a60-e210-41a3-ab6d-6ec8ebfc65ab

PORT=5454
NODE_ENV=development

TEST_ACCOUNT_NUMBER=0000000000755
TEST_PHONE_NUMBER=+251925287357
TEST_FULL_NAME=Kibru Demeke
```

## 🚀 Running the Application

### Start Both Backend and Frontend (Recommended)

```bash
npm run dev
```

This single command will start:
- Backend server at `http://localhost:5454`
- Frontend server at `http://localhost:3000`

### Or Run Separately

**Backend only:**
```bash
npm run backend
```

**Frontend only:**
```bash
npm run frontend
```

## 📚 API Documentation

### Base URL
```
http://localhost:5454/api
```

### Endpoints

#### Customer Management
- `POST /api/customers` - Register a new customer
- `GET /api/customers/:customerId` - Get customer details
- `PUT /api/customers/:customerId` - Update customer information
- `GET /api/customers/:customerId/credit` - Get credit report

#### Loan Management
- `POST /api/loans/offers` - Request a loan offer
- `GET /api/loans/offers?customerId={id}` - Get loan offers
- `POST /api/loans/offers/:offerId/accept` - Accept a loan offer
- `PUT /api/loans/offers/:offerId` - Update loan offer

#### Contracts
- `GET /api/loans/contracts?customerId={id}` - Get contracts
- `GET /api/loans/contracts/:contractId` - Get contract details
- `POST /api/loans/contracts/:contractId/disbursement-account` - Add disbursement account
- `POST /api/loans/contracts/:contractId/disburse` - Disburse loan
- `GET /api/loans/contracts/:contractId/balance` - Get balance

#### Repayments
- `GET /api/loans/repayments?contractId={id}` - Get repayments
- `POST /api/loans/contracts/:contractId/repay` - Make repayment

## 🔑 Test Account Information

- **Account Number**: 0000000000755
- **Phone Number**: +251925287357
- **Full Name**: Kibru Demeke

## 🎨 Frontend Features

- **Dashboard**: Overview of system statistics and quick actions
- **Customer Management**: Register and view customer information
- **Loan Management**: Request and manage loan offers
- **Contracts**: View and manage loan contracts
- **Repayments**: Track and process loan repayments
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## 🔐 Security Features

- Helmet.js for security headers
- CORS enabled
- Input validation
- Error handling middleware
- Environment variable protection

## 📝 Logging

The application uses Winston for logging:
- Error logs: `backend/logs/error.log`
- Combined logs: `backend/logs/combined.log`
- Console logs in development mode

## 🧪 Testing

To test the API integration:

1. Start both backend and frontend servers
2. Navigate to `http://localhost:3000`
3. Use the dashboard to access different features
4. Test customer registration with the provided test data
5. Request loan offers and accept them
6. Manage contracts and process repayments

## 📦 Build for Production

### Backend
```bash
cd backend
npm start
```

### Frontend
```bash
cd frontend
npm run build
npm run preview
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For issues or questions:
- Create an issue in the repository
- Contact: Abrham Mesfin (as mentioned in API documentation)

## 🔗 Resources

- [Qena API Documentation](https://qena-digital-lending.github.io/qena-third-party-api-docs/)
- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)

## ✨ Acknowledgments

- Qena Digital Lending for providing the API
- The open-source community for amazing tools and libraries

---

Made with ❤️ for Qena Banking Integration
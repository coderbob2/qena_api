const dotenv = require('dotenv');
dotenv.config();

module.exports = {
  apiKey: process.env.QENA_API_KEY,
  baseUrl: process.env.QENA_BASE_URL,
  productId: process.env.QENA_PRODUCT_ID,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'api-key': process.env.QENA_API_KEY
  }
};
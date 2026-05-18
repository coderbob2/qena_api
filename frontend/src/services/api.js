import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer 0397ea324b08bdfabaf3f0364a376c65ffbaac97b518d7a7c344d212f93df260',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.error || error.message || 'An error occurred';
    return Promise.reject({ message, details: error.response?.data });
  }
);

// Customer API
export const customerApi = {
  getList: (params) => api.get('/customers', { params }),
  register: (data) => api.post('/customers', data),
  get: (customerId) => api.get(`/customers/${customerId}`),
  update: (customerId, data) => api.put(`/customers/${customerId}`, data),
  getCreditReport: (customerId) => api.get(`/customers/${customerId}/credit`),
};

// Loan API
export const loanApi = {
  // Offers
  requestOffer: (data) => api.post('/loans/offers', data),
  getOffers: (customerId) => api.get(`/loans/offers?customerId=${customerId}`),
  acceptLoan: (customerId, loanId, loanProductId) => api.post('/loans/credits/accept-loan', {
    loan_product_id: loanProductId,
    action: "ACCEPTED",
    rejection_reason: null,
    customerId: customerId,
    loanId: loanId
  }),
  addCreditDisbursementAccount: (accountData) => api.post('/loans/credits/disbursement-account', accountData),
  getCreditLoanDetails: (customerId, loanId) => api.get(`/loans/credits/loan/${customerId}/${loanId}`),
  createCreditLoan: (loanData) => api.post('/loans/credits/loan', loanData),
  updateOffer: (data) => api.put('/loans/offers/update-offer', data),
  changeOfferAmount: (customerId, loanId, amount) => api.put(`/loans/offers/${customerId}/${loanId}/change-amount`, amount, {
    headers: {
      'Content-Type': 'text/plain'
    }
  }),
  
  // Contracts
  getContracts: (customerId, loanId, language = 'en') => api.get(`/loans/contracts?customerId=${customerId}&loanId=${loanId}&language=${language}`),
  getContract: (contractId) => api.get(`/loans/contracts/${contractId}`),
  addDisbursementAccount: (contractId, data) => api.post(`/loans/contracts/${contractId}/disbursement-account`, data),
  disburseLoan: (contractId) => api.post(`/loans/contracts/${contractId}/disburse`),
  getBalance: (contractId) => api.get(`/loans/contracts/${contractId}/balance`),
  
  // Repayments
  getRepayments: (contractId) => api.get(`/loans/repayments?contractId=${contractId}`),
  repayLoan: (contractId, amount) => api.post(`/loans/contracts/${contractId}/repay`, { amount }),
};

export default api;
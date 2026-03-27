const axios = require('axios');
const config = require('../config/qena.config');
const logger = require('../utils/logger');

class QenaApiService {
  constructor() {
    this.client = axios.create({
      baseURL: config.baseUrl,
      timeout: config.timeout,
      headers: config.headers
    });

    // Request interceptor for logging
    this.client.interceptors.request.use(
      (request) => {
        logger.info(`Qena API Request: ${request.method.toUpperCase()} ${request.url}`);

        // Log full curl command
        const headers = request.headers;
        const curlHeaders = Object.keys(headers)
          .filter(key => key !== 'common' && headers[key])
          .map(key => `-H "${key}: ${headers[key]}"`)
          .join(' ');

        const curlBody = request.data ? `-d '${JSON.stringify(request.data)}'` : '';

        const curlCommand = `curl -X ${request.method.toUpperCase()} "${request.baseURL}${request.url}" ${curlHeaders} ${curlBody}`.trim();
        logger.info(`CURL: ${curlCommand}`);

        return request;
      },
      (error) => {
        logger.error('Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor for logging
    this.client.interceptors.response.use(
      (response) => {
        logger.info(`Qena API Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        if (error.response) {
          logger.error(`Qena API Error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
        } else {
          logger.error('Qena API Error:', error.message);
        }
        return Promise.reject(error);
      }
    );
  }

  // Customer Management
  async registerCustomer(customerData) {
    try {
      const response = await this.client.post('/api/v1/customers/', customerData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getCustomer(customerId) {
    try {
      const response = await this.client.get(`/api/v1/customers/${customerId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async updateCustomer(customerId, customerData) {
    try {
      const response = await this.client.put(`/api/v1/customers/${customerId}`, customerData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getCustomers({ search = '', limit = 50, offset = 0 }) {
    try {
      // Call Qena API to get customer list
      const params = {
        limit: limit.toString(),
        offset: offset.toString()
      };
      
      const response = await this.client.get('/api/v1/customers/', { params });
      const customers = response.data;
      
      // Apply client-side search filtering if search term provided
      let filteredCustomers = customers;
      if (search) {
        const searchLower = search.toLowerCase();
        filteredCustomers = customers.filter(customer => 
          customer.fullName?.toLowerCase().includes(searchLower) ||
          customer.phone?.includes(search) ||
          customer.email?.toLowerCase().includes(searchLower) ||
          customer._id?.toLowerCase().includes(searchLower)
        );
      }
      
      // Since Qena API doesn't provide total count in the response,
      // we'll estimate based on the current page and limit
      const total = filteredCustomers.length + (offset > 0 ? offset : 0);
      const hasMore = customers.length === limit;
      
      return {
        customers: filteredCustomers,
        total: total,
        limit,
        offset,
        hasMore,
        note: 'Customer list retrieved from Qena API'
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Loan Offer Management
  async requestLoanOffer(customerId, callbackUrl) {
    try {
      const response = await this.client.post('/api/v1/offers/', {
        customerId,
        callbackUrl
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getOffers(customerId) {
    try {
      const response = await this.client.get(`/api/v1/offers/${customerId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async acceptOffer(offerId) {
    try {
      const response = await this.client.post(`/api/v1/offers/${offerId}/accept`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async chooseOffer(customerId, offerData) {
    try {
      const response = await this.client.put(`/api/v1/offers/${customerId}`, offerData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async updateOffer(offerData) {
    try {
      const response = await this.client.put('/api/v1/offers/updateOffer', offerData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async changeOfferAmount(customerId, loanId, amount) {
    try {
      const response = await this.client.put(`/api/v1/offers/${customerId}/${loanId}/changeAmount`, amount);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Contract Management
  async getContracts(customerId, loanId = null, language = 'en') {
    try {
      const params = {
        language: language
      };
      
      // Add loanId if provided
      if (loanId) {
        params.loanId = loanId;
      }
      
      const response = await this.client.get(`/api/v1/contracts/${customerId}`, { params });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getContract(contractId) {
    try {
      const response = await this.client.get(`/api/v1/contracts/${contractId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Disbursement Management
  async addDisbursementAccount(contractId, accountData) {
    try {
      const response = await this.client.post(`/api/v1/contracts/${contractId}/disbursement-account`, accountData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async disburseLoan(contractId) {
    try {
      const response = await this.client.post(`/api/v1/contracts/${contractId}/disburse`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Repayment Management
  async getRepayments(contractId) {
    try {
      const response = await this.client.get(`/api/v1/repayments/?contractId=${contractId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async repayLoan(contractId, amount) {
    try {
      const response = await this.client.post(`/api/v1/contracts/${contractId}/repay`, { amount });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Balance Management
  async getBalance(contractId) {
    try {
      const response = await this.client.get(`/api/v1/contracts/${contractId}/balance`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Credit Management
  async acceptLoan(loanData) {
    try {
      const response = await this.client.post('/api/v1/credits/acceptLoan', loanData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async addCreditDisbursementAccount(accountData) {
    try {
      const response = await this.client.post('/api/v1/credits/disbursementAccount', accountData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async createCreditLoan(loanData) {
    try {
      const response = await this.client.post('/api/v1/credits/loan', loanData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getLoanDetails(customerId, loanId) {
    try {
      const response = await this.client.get(`/api/v1/credits/loan/${customerId}/${loanId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async createLoan(loanData) {
    try {
      const response = await this.client.post('/api/v1/credits/loan', loanData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getCreditReport(customerId) {
    try {
      const response = await this.client.get(`/api/v1/customers/${customerId}/credit`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Customer Accounts Management
  async getCustomerAccounts(customerId) {
    try {
      const response = await this.client.get(`/api/v1/customers/${customerId}/accounts`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getAccountByNumber(accountNumber) {
    try {
      const response = await this.client.get(`/api/v1/customers/accounts/`, {
        params: { accountNumber }
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Error handling
  handleError(error) {
    if (error.response) {
      const { status, data } = error.response;
      return {
        status,
        message: data.message || 'An error occurred',
        errorCode: data.error_code,
        severity: data.severity,
        details: data
      };
    }
    return {
      status: 500,
      message: error.message || 'Internal server error'
    };
  }
}

module.exports = new QenaApiService();
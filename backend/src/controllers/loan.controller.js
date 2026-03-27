const qenaApiService = require('../services/qenaApi.service');
const logger = require('../utils/logger');

class LoanController {
  async requestLoanOffer(req, res) {
    try {
      const { customerId, callbackUrl } = req.body;
      const result = await qenaApiService.requestLoanOffer(customerId, callbackUrl);
      
      logger.info(`Loan offer requested for customer: ${customerId}`);
      res.status(201).json({
        success: true,
        data: result,
        message: 'Loan offer requested successfully'
      });
    } catch (error) {
      logger.error('Error requesting loan offer:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to request loan offer',
        details: error.details
      });
    }
  }

  async getOffers(req, res) {
    try {
      const { customerId } = req.query;
      const result = await qenaApiService.getOffers(customerId);
      
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      logger.error('Error fetching offers:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to fetch offers',
        details: error.details
      });
    }
  }

  async chooseOffer(req, res) {
    try {
      const { customerId } = req.params;
      const { loan_product_id, action, rejection_reason } = req.body;
      
      // Validate required fields
      if (!loan_product_id || !action) {
        return res.status(422).json({
          success: false,
          error: 'loan_product_id and action are required fields'
        });
      }
      
      // Validate action value
      if (action !== 'ACCEPTED' && action !== 'REJECTED') {
        return res.status(422).json({
          success: false,
          error: 'action must be either ACCEPTED or REJECTED'
        });
      }
      
      // If rejected, rejection_reason is required
      if (action === 'REJECTED' && !rejection_reason) {
        return res.status(422).json({
          success: false,
          error: 'rejection_reason is required when action is REJECTED'
        });
      }
      
      const result = await qenaApiService.chooseOffer(customerId, {
        loan_product_id,
        action,
        rejection_reason
      });
      
      logger.info(`Offer ${action.toLowerCase()} for customer: ${customerId}, product: ${loan_product_id}`);
      res.status(200).json({
        success: true,
        data: result,
        message: `Offer ${action.toLowerCase()} successfully`
      });
    } catch (error) {
      logger.error('Error choosing offer:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to choose offer',
        details: error.details
      });
    }
  }

  async updateOffer(req, res) {
    try {
      const offerData = req.body;

      // Validate required fields
      if (!offerData.customerId || !offerData.loanId || !offerData.offerAmount) {
        return res.status(422).json({
          success: false,
          error: 'customerId, loanId, and offerAmount are required fields'
        });
      }

      const result = await qenaApiService.updateOffer(offerData);

      logger.info(`Offer updated for customer: ${offerData.customerId}, loan: ${offerData.loanId}`);
      res.status(200).json({
        success: true,
        data: result,
        message: 'Offer updated successfully'
      });
    } catch (error) {
      logger.error('Error updating offer:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to update offer',
        details: error.details
      });
    }
  }

  async changeOfferAmount(req, res) {
    try {
      const { customerId, loanId } = req.params;
      // For this endpoint, the body is sent as plain text, not JSON
      const rawBody = req.body || req.rawBody || '';
      const amount = parseFloat(rawBody.toString());

      // Validate amount
      if (!amount || isNaN(amount) || amount <= 0) {
        return res.status(422).json({
          success: false,
          error: `Valid amount is required. Received: ${rawBody}`
        });
      }

      const result = await qenaApiService.changeOfferAmount(customerId, loanId, amount);

      logger.info(`Offer amount changed for customer: ${customerId}, loan: ${loanId}, amount: ${amount}`);
      res.status(200).json({
        success: true,
        data: result,
        message: 'Offer amount changed successfully'
      });
    } catch (error) {
      logger.error('Error changing offer amount:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to change offer amount',
        details: error.details
      });
    }
  }

  async getContracts(req, res) {
    try {
      const { customerId, loanId, language = 'en' } = req.query;
      
      if (!customerId) {
        return res.status(422).json({
          success: false,
          error: 'customerId is required'
        });
      }
      
      // loanId is required according to the API
      if (!loanId) {
        return res.status(422).json({
          success: false,
          error: 'loanId is required'
        });
      }
      
      const result = await qenaApiService.getContracts(customerId, loanId, language);
      
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      logger.error('Error fetching contracts:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to fetch contracts',
        details: error.details
      });
    }
  }

  async getContract(req, res) {
    try {
      const { contractId } = req.params;
      const result = await qenaApiService.getContract(contractId);
      
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      logger.error('Error fetching contract:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to fetch contract',
        details: error.details
      });
    }
  }

  async addDisbursementAccount(req, res) {
    try {
      const { contractId } = req.params;
      const accountData = req.body;
      const result = await qenaApiService.addDisbursementAccount(contractId, accountData);
      
      logger.info(`Disbursement account added for contract: ${contractId}`);
      res.status(201).json({
        success: true,
        data: result,
        message: 'Disbursement account added successfully'
      });
    } catch (error) {
      logger.error('Error adding disbursement account:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to add disbursement account',
        details: error.details
      });
    }
  }

  async disburseLoan(req, res) {
    try {
      const { contractId } = req.params;
      const result = await qenaApiService.disburseLoan(contractId);
      
      logger.info(`Loan disbursed for contract: ${contractId}`);
      res.status(200).json({
        success: true,
        data: result,
        message: 'Loan disbursed successfully'
      });
    } catch (error) {
      logger.error('Error disbursing loan:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to disburse loan',
        details: error.details
      });
    }
  }

  async getRepayments(req, res) {
    try {
      const { contractId } = req.query;
      const result = await qenaApiService.getRepayments(contractId);
      
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      logger.error('Error fetching repayments:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to fetch repayments',
        details: error.details
      });
    }
  }

  async repayLoan(req, res) {
    try {
      const { contractId } = req.params;
      const { amount } = req.body;
      const result = await qenaApiService.repayLoan(contractId, amount);
      
      logger.info(`Loan repayment made for contract: ${contractId}, amount: ${amount}`);
      res.status(200).json({
        success: true,
        data: result,
        message: 'Loan repaid successfully'
      });
    } catch (error) {
      logger.error('Error repaying loan:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to repay loan',
        details: error.details
      });
    }
  }

  async getBalance(req, res) {
    try {
      const { contractId } = req.params;
      const result = await qenaApiService.getBalance(contractId);

      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      logger.error('Error fetching balance:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to fetch balance',
        details: error.details
      });
    }
  }

  async acceptLoan(req, res) {
    try {
      const loanData = req.body;

      // Validate required fields
      if (!loanData.customerId || !loanData.loanId || !loanData.loan_product_id || !loanData.action) {
        return res.status(422).json({
          success: false,
          error: 'customerId, loanId, loan_product_id, and action are required fields'
        });
      }

      // Validate action value
      if (loanData.action !== 'ACCEPTED' && loanData.action !== 'REJECTED') {
        return res.status(422).json({
          success: false,
          error: 'action must be either ACCEPTED or REJECTED'
        });
      }

      // If rejected, rejection_reason is required
      if (loanData.action === 'REJECTED' && !loanData.rejection_reason) {
        return res.status(422).json({
          success: false,
          error: 'rejection_reason is required when action is REJECTED'
        });
      }

      const result = await qenaApiService.acceptLoan(loanData);

      logger.info(`Loan ${loanData.action.toLowerCase()} for customer: ${loanData.customerId}, loan: ${loanData.loanId}`);
      res.status(200).json({
        success: true,
        data: result,
        message: `Loan ${loanData.action.toLowerCase()} successfully`
      });
    } catch (error) {
      logger.error('Error accepting loan:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to accept loan',
        details: error.details
      });
    }
  }

  async addCreditDisbursementAccount(req, res) {
    try {
      const accountData = req.body;

      // Validate required fields
      if (!accountData.loanId || !accountData.customerAccountNumber) {
        return res.status(422).json({
          success: false,
          error: 'loanId and customerAccountNumber are required fields'
        });
      }

      const result = await qenaApiService.addCreditDisbursementAccount(accountData);

      logger.info(`Credit disbursement account added for loan: ${accountData.loanId}`);
      res.status(200).json({
        success: true,
        data: result,
        message: 'Disbursement account added successfully'
      });
    } catch (error) {
      logger.error('Error adding credit disbursement account:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to add disbursement account',
        details: error.details
      });
    }
  }

  async getLoanDetails(req, res) {
    try {
      const { customerId, loanId } = req.params;

      if (!customerId || !loanId) {
        return res.status(422).json({
          success: false,
          error: 'customerId and loanId are required'
        });
      }

      const result = await qenaApiService.getLoanDetails(customerId, loanId);

      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      logger.error('Error fetching loan details:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to fetch loan details',
        details: error.details
      });
    }
  }

  async createLoan(req, res) {
    try {
      const loanData = req.body;

      // Validate required fields
      if (!loanData.customerId || !loanData.loanProductId || !loanData.customerOffer) {
        return res.status(422).json({
          success: false,
          error: 'customerId, loanProductId, and customerOffer are required fields'
        });
      }

      const result = await qenaApiService.createLoan(loanData);

      logger.info(`Loan created for customer: ${loanData.customerId}`);
      res.status(201).json({
        success: true,
        data: result,
        message: 'Loan created successfully'
      });
    } catch (error) {
      logger.error('Error creating loan:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to create loan',
        details: error.details
      });
    }
  }

  async createCreditLoan(req, res) {
    try {
      const loanData = req.body;

      // Validate required fields
      if (!loanData.customerId || !loanData.loanProductId || !loanData.customerOffer) {
        return res.status(422).json({
          success: false,
          error: 'customerId, loanProductId, and customerOffer are required fields'
        });
      }

      const result = await qenaApiService.createCreditLoan(loanData);

      logger.info(`Credit loan created for customer: ${loanData.customerId}`);
      res.status(201).json({
        success: true,
        data: result,
        message: 'Credit loan created successfully'
      });
    } catch (error) {
      logger.error('Error creating credit loan:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to create credit loan',
        details: error.details
      });
    }
  }
}

module.exports = new LoanController();
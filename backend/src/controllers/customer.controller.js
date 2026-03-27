const qenaApiService = require('../services/qenaApi.service');
const logger = require('../utils/logger');

class CustomerController {
  async registerCustomer(req, res) {
    try {
      const customerData = req.body;
      const result = await qenaApiService.registerCustomer(customerData);
      
      logger.info(`Customer registered successfully: ${result.customerId}`);
      res.status(201).json({
        success: true,
        data: result,
        message: 'Customer registered successfully'
      });
    } catch (error) {
      logger.error('Error registering customer:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to register customer',
        details: error.details
      });
    }
  }

  async getCustomer(req, res) {
    try {
      const { customerId } = req.params;
      const result = await qenaApiService.getCustomer(customerId);
      
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      logger.error('Error fetching customer:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to fetch customer',
        details: error.details
      });
    }
  }

  async updateCustomer(req, res) {
    try {
      const { customerId } = req.params;
      const customerData = req.body;
      const result = await qenaApiService.updateCustomer(customerId, customerData);
      
      logger.info(`Customer updated successfully: ${customerId}`);
      res.status(200).json({
        success: true,
        data: result,
        message: 'Customer updated successfully'
      });
    } catch (error) {
      logger.error('Error updating customer:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to update customer',
        details: error.details
      });
    }
  }

  async getCustomers(req, res) {
    try {
      const { search, limit = 50, offset = 0 } = req.query;
      const result = await qenaApiService.getCustomers({ search, limit: parseInt(limit), offset: parseInt(offset) });
      
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      logger.error('Error fetching customers:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to fetch customers',
        details: error.details
      });
    }
  }
  async getCreditReport(req, res) {
    try {
      const { customerId } = req.params;
      const result = await qenaApiService.getCreditReport(customerId);
      
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      logger.error('Error fetching credit report:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to fetch credit report',
        details: error.details
      });
    }
  }

  async getCustomerAccounts(req, res) {
    try {
      const { customerId } = req.params;
      const result = await qenaApiService.getCustomerAccounts(customerId);
      
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      logger.error('Error fetching customer accounts:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to fetch customer accounts',
        details: error.details
      });
    }
  }

  async getAccountByNumber(req, res) {
    try {
      const { accountNumber } = req.query;
      
      if (!accountNumber) {
        return res.status(400).json({
          success: false,
          error: 'accountNumber query parameter is required'
        });
      }

      const result = await qenaApiService.getAccountByNumber(accountNumber);
      
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      logger.error('Error fetching account by number:', error);
      res.status(error.status || 500).json({
        success: false,
        error: error.message || 'Failed to fetch account information',
        details: error.details
      });
    }
  }
}

module.exports = new CustomerController();
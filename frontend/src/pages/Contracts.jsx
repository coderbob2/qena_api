import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { FiFileText, FiDollarSign, FiSend } from 'react-icons/fi';
import { loanApi } from '../services/api';

const Contracts = () => {
  const [loading, setLoading] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [loanId, setLoanId] = useState('');
  const [language, setLanguage] = useState('en');
  const [contracts, setContracts] = useState([]);
  const [selectedContract, setSelectedContract] = useState(null);
  const [showDisbursementForm, setShowDisbursementForm] = useState(false);

  const [disbursementData, setDisbursementData] = useState({
    accountNumber: '0000000000755',
    bankName: 'Commercial Bank of Ethiopia',
    accountHolderName: 'Kibru Demeke',
  });

  const handleGetContracts = async () => {
    if (!customerId) {
      toast.error('Please enter a customer ID');
      return;
    }
    if (!loanId) {
      toast.error('Please enter a loan ID');
      return;
    }
    setLoading(true);
    try {
      const response = await loanApi.getContracts(customerId, loanId, language);
      // The API returns HTML string, not an array
      const contractHtml = response.data.data || response.data;
      
      if (typeof contractHtml === 'string' && contractHtml.includes('<!DOCTYPE html>')) {
        // Successfully received HTML contract
        const contractData = {
          contractId: loanId,
          customerId: customerId,
          htmlContent: contractHtml,
          status: 'ACTIVE'
        };
        setContracts([contractData]);
        setSelectedContract(contractData);
        toast.success('Contract retrieved successfully!');
      } else {
        toast.error('Invalid contract format received');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to retrieve contracts');
    } finally {
      setLoading(false);
    }
  };

  const handleGetContractDetails = async (contractId) => {
    setLoading(true);
    try {
      const response = await loanApi.getContract(contractId);
      setSelectedContract(response.data.data);
      toast.success('Contract details retrieved!');
    } catch (error) {
      toast.error(error.message || 'Failed to retrieve contract details');
    } finally {
      setLoading(false);
    }
  };

  const handleAddDisbursementAccount = async (contractId) => {
    setLoading(true);
    try {
      await loanApi.addDisbursementAccount(contractId, disbursementData);
      toast.success('Disbursement account added successfully!');
      setShowDisbursementForm(false);
      handleGetContracts();
    } catch (error) {
      toast.error(error.message || 'Failed to add disbursement account');
    } finally {
      setLoading(false);
    }
  };

  const handleDisburseLoan = async (contractId) => {
    if (!window.confirm('Are you sure you want to disburse this loan?')) {
      return;
    }
    setLoading(true);
    try {
      await loanApi.disburseLoan(contractId);
      toast.success('Loan disbursed successfully!');
      handleGetContracts();
    } catch (error) {
      toast.error(error.message || 'Failed to disburse loan');
    } finally {
      setLoading(false);
    }
  };

  const handleGetBalance = async (contractId) => {
    setLoading(true);
    try {
      const response = await loanApi.getBalance(contractId);
      toast.success(`Balance: ETB ${response.data.data.balance.toLocaleString()}`);
    } catch (error) {
      toast.error(error.message || 'Failed to retrieve balance');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Loan Contracts</h1>
        <p className="text-gray-600 mt-2">Manage loan contracts and disbursements</p>
      </div>

      {/* Search Section */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Enter Customer ID"
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Enter Loan ID"
            value={loanId}
            onChange={(e) => setLoanId(e.target.value)}
            className="input-field"
          />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="input-field"
          >
            <option value="en">English (en)</option>
            <option value="EN">English (EN)</option>
            <option value="am">Amharic (am)</option>
            <option value="AM">Amharic (AM)</option>
          </select>
          <button onClick={handleGetContracts} className="btn-primary" disabled={loading}>
            {loading ? 'Loading...' : 'Get Contract'}
          </button>
        </div>
        <p className="text-sm text-gray-500 mt-2">
          Note: If you get "template not found" error, try different language codes. This is a server-side configuration issue.
        </p>
      </div>

      {/* Empty State - Show when no contract has been loaded */}
      {!selectedContract && (
        <div className="card text-center py-12">
          <FiFileText className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No contract loaded</h3>
          <p className="mt-1 text-sm text-gray-500">
            Enter Customer ID and Loan ID above to retrieve the contract document.
          </p>
        </div>
      )}

      {/* Disbursement Account Form Modal */}
      {showDisbursementForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
            <div className="relative bg-white rounded-lg max-w-md w-full p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Add Disbursement Account
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="label">Account Number *</label>
                  <input
                    type="text"
                    value={disbursementData.accountNumber}
                    onChange={(e) =>
                      setDisbursementData({ ...disbursementData, accountNumber: e.target.value })
                    }
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="label">Bank Name *</label>
                  <input
                    type="text"
                    value={disbursementData.bankName}
                    onChange={(e) =>
                      setDisbursementData({ ...disbursementData, bankName: e.target.value })
                    }
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="label">Account Holder Name *</label>
                  <input
                    type="text"
                    value={disbursementData.accountHolderName}
                    onChange={(e) =>
                      setDisbursementData({ ...disbursementData, accountHolderName: e.target.value })
                    }
                    className="input-field"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowDisbursementForm(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleAddDisbursementAccount(selectedContract.contractId)}
                  className="btn-primary"
                  disabled={loading}
                >
                  {loading ? 'Adding...' : 'Add Account'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Selected Contract Details */}
      {selectedContract && !showDisbursementForm && (
        <div className="card bg-gray-50">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl font-semibold text-gray-900">Contract Document</h3>
            <button
              onClick={() => setSelectedContract(null)}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>
          
          {selectedContract.htmlContent ? (
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <div
                dangerouslySetInnerHTML={{ __html: selectedContract.htmlContent }}
                className="contract-content"
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600">Contract ID</p>
                <p className="text-gray-900">{selectedContract.contractId}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Customer ID</p>
                <p className="text-gray-900">{selectedContract.customerId}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Loan Amount</p>
                <p className="text-gray-900">ETB {selectedContract.loanAmount?.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Status</p>
                <p className="text-gray-900">{selectedContract.status}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Contracts;
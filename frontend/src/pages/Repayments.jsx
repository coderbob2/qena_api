import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { FiCreditCard, FiDollarSign, FiCalendar } from 'react-icons/fi';
import { loanApi } from '../services/api';

const Repayments = () => {
  const [loading, setLoading] = useState(false);
  const [contractId, setContractId] = useState('');
  const [repayments, setRepayments] = useState([]);
  const [showRepaymentForm, setShowRepaymentForm] = useState(false);
  const [repaymentAmount, setRepaymentAmount] = useState('');

  const handleGetRepayments = async () => {
    if (!contractId) {
      toast.error('Please enter a contract ID');
      return;
    }
    setLoading(true);
    try {
      const response = await loanApi.getRepayments(contractId);
      setRepayments(response.data.data || []);
      toast.success('Repayments retrieved successfully!');
    } catch (error) {
      toast.error(error.message || 'Failed to retrieve repayments');
    } finally {
      setLoading(false);
    }
  };

  const handleMakeRepayment = async () => {
    if (!contractId || !repaymentAmount) {
      toast.error('Please enter contract ID and amount');
      return;
    }
    setLoading(true);
    try {
      await loanApi.repayLoan(contractId, parseFloat(repaymentAmount));
      toast.success('Repayment processed successfully!');
      setShowRepaymentForm(false);
      setRepaymentAmount('');
      handleGetRepayments();
    } catch (error) {
      toast.error(error.message || 'Failed to process repayment');
    } finally {
      setLoading(false);
    }
  };

  const getTotalRepaid = () => {
    return repayments.reduce((sum, repayment) => sum + (repayment.amount || 0), 0);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Loan Repayments</h1>
        <p className="text-gray-600 mt-2">Track and process loan repayments</p>
      </div>

      {/* Search and Action Section */}
      <div className="card">
        <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
          <input
            type="text"
            placeholder="Enter Contract ID"
            value={contractId}
            onChange={(e) => setContractId(e.target.value)}
            className="input-field flex-1"
          />
          <button onClick={handleGetRepayments} className="btn-primary" disabled={loading}>
            {loading ? 'Loading...' : 'Search Repayments'}
          </button>
          <button
            onClick={() => setShowRepaymentForm(true)}
            className="btn-primary inline-flex items-center"
            disabled={!contractId}
          >
            <FiCreditCard className="mr-2" />
            Make Repayment
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      {repayments.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Repayments</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{repayments.length}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <FiCreditCard className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Amount Repaid</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">
                  ETB {getTotalRepaid().toLocaleString()}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <FiDollarSign className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Last Payment Date</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">
                  {repayments.length > 0
                    ? new Date(repayments[0].paymentDate).toLocaleDateString()
                    : 'N/A'}
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <FiCalendar className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Repayments List */}
      {repayments.length === 0 ? (
        <div className="card text-center py-12">
          <FiCreditCard className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No repayments found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Make your first repayment to get started.
          </p>
        </div>
      ) : (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Repayment History</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Payment Method
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Reference
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {repayments.map((repayment, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {repayment.paymentDate
                        ? new Date(repayment.paymentDate).toLocaleDateString()
                        : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      ETB {repayment.amount?.toLocaleString() || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {repayment.paymentMethod || 'Bank Transfer'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          repayment.status === 'COMPLETED'
                            ? 'bg-green-100 text-green-800'
                            : repayment.status === 'PENDING'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {repayment.status || 'Completed'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {repayment.referenceNumber || repayment.repaymentId || 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Make Repayment Modal */}
      {showRepaymentForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
            <div className="relative bg-white rounded-lg max-w-md w-full p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Make Loan Repayment</h3>
              <div className="space-y-4">
                <div>
                  <label className="label">Contract ID</label>
                  <input
                    type="text"
                    value={contractId}
                    className="input-field bg-gray-100"
                    disabled
                  />
                </div>
                <div>
                  <label className="label">Repayment Amount (ETB) *</label>
                  <input
                    type="number"
                    value={repaymentAmount}
                    onChange={(e) => setRepaymentAmount(e.target.value)}
                    className="input-field"
                    placeholder="Enter amount"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <FiDollarSign className="h-5 w-5 text-blue-400" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-blue-700">
                        Enter the amount you want to repay. You can make partial or full payments.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setShowRepaymentForm(false);
                    setRepaymentAmount('');
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleMakeRepayment}
                  className="btn-primary"
                  disabled={loading || !repaymentAmount}
                >
                  {loading ? 'Processing...' : 'Process Payment'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payment Instructions */}
      <div className="card bg-green-50 border-l-4 border-green-500">
        <div className="flex">
          <div className="flex-shrink-0">
            <FiCreditCard className="h-5 w-5 text-green-400" />
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-green-800">Repayment Options</h3>
            <div className="mt-2 text-sm text-green-700">
              <p>• Bank Transfer: Direct transfer to your loan account</p>
              <p>• Mobile Money: Use telebirr, CBE Birr, or other mobile payment methods</p>
              <p>• Cash Deposit: Visit any branch to make cash payments</p>
              <p>• Automatic Deduction: Set up automatic monthly payments</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Repayments;
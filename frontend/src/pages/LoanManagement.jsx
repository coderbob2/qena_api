import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { FiDollarSign, FiCheckCircle, FiClock, FiList, FiXCircle, FiEdit } from 'react-icons/fi';
import { loanApi } from '../services/api';

const LoanManagement = () => {
  const [activeTab, setActiveTab] = useState('request');
  const [loading, setLoading] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [offers, setOffers] = useState([]);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [loanStatus, setLoanStatus] = useState(null);

  const [requestData, setRequestData] = useState({
    customerId: '',
    callbackUrl: 'https://yourapp.com/callback',
  });

  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showChangeAmountModal, setShowChangeAmountModal] = useState(false);
  const [updateData, setUpdateData] = useState({
    customerId: '',
    loanId: '',
    offerAmount: '',
    loanInterest: '',
    loanDuration: ''
  });
  const [changeAmountData, setChangeAmountData] = useState({
    customerId: '',
    loanId: '',
    amount: ''
  });
  const [showAcceptLoanModal, setShowAcceptLoanModal] = useState(false);
  const [acceptLoanData, setAcceptLoanData] = useState({
    customerId: '',
    loanId: '',
    loanProductId: ''
  });
  const [loans, setLoans] = useState([]);
  const [selectedLoan, setSelectedLoan] = useState(null);

  const [showDisbursementModal, setShowDisbursementModal] = useState(false);
  const [disbursementData, setDisbursementData] = useState({
    loanId: '',
    customerId: '',
    loanProductId: '',
    customerAccountNumber: '',
    merchantAccountNumber: ''
  });
  const [searchLoanId, setSearchLoanId] = useState('');

  const handleRequestOffer = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await loanApi.requestOffer(requestData);
      toast.success('Loan offer requested successfully!');
      setActiveTab('list');
    } catch (error) {
      toast.error(error.message || 'Failed to request loan offer');
    } finally {
      setLoading(false);
    }
  };

  const handleGetOffers = async () => {
    if (!customerId) {
      toast.error('Please enter a customer ID');
      return;
    }
    setLoading(true);
    try {
      const response = await loanApi.getOffers(customerId);
      const data = response.data.data;
      setOffers(data.loanOffers || []);
      setLoanStatus(data.loanStatus);

      if (data.loanStatus === 'REJECTED') {
        toast.error('Loan application rejected');
      } else {
        toast.success('Offers retrieved successfully!');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to retrieve offers');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptLoanSubmit = async (e) => {
    e.preventDefault();
    if (!acceptLoanData.loanId.trim()) {
      toast.error('Loan ID is required');
      return;
    }
    setLoading(true);
    try {
      await loanApi.acceptLoan(acceptLoanData.customerId, acceptLoanData.loanId, acceptLoanData.loanProductId);
      toast.success('Loan accepted successfully!');
      setShowAcceptLoanModal(false);
      setAcceptLoanData({
        customerId: '',
        loanId: '',
        loanProductId: ''
      });
      handleGetOffers();
    } catch (error) {
      toast.error(error.message || 'Failed to accept loan');
    } finally {
      setLoading(false);
    }
  };

  const openAcceptLoanModal = (offer) => {
    setAcceptLoanData({
      customerId: customerId,
      loanId: '',
      loanProductId: offer.loanProductId
    });
    setShowAcceptLoanModal(true);
  };

  const handleGetLoanDetails = async (loanCustomerId, loanId) => {
    setLoading(true);
    try {
      const response = await loanApi.getCreditLoanDetails(loanCustomerId, loanId);
      if (response.data && response.data.data && response.data.data.loanAccountDtos) {
        setSelectedLoan(response.data.data.loanAccountDtos);
        toast.success('Loan details retrieved successfully!');
      } else {
        toast.error('No loan details found');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to retrieve loan details');
    } finally {
      setLoading(false);
    }
  };

  const handleAddDisbursementAccount = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await loanApi.addCreditDisbursementAccount(disbursementData);
      toast.success('Disbursement account added successfully!');
      setShowDisbursementModal(false);
      setDisbursementData({
        loanId: '',
        customerId: '',
        loanProductId: '',
        customerAccountNumber: '',
        merchantAccountNumber: ''
      });
      // Refresh loan details if one is selected
      if (selectedLoan) {
        handleGetLoanDetails(selectedLoan.customerId, selectedLoan.loanId);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to add disbursement account');
    } finally {
      setLoading(false);
    }
  };

  const openDisbursementModal = (loan) => {
    setDisbursementData({
      loanId: loan.loanId,
      customerId: loan.customerId,
      loanProductId: loan.loanProductId,
      customerAccountNumber: '',
      merchantAccountNumber: ''
    });
    setShowDisbursementModal(true);
  };

  const handleUpdateOffer = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Only include fields that have values
      const requestData = {
        customerId: updateData.customerId,
        loanId: updateData.loanId,
        offerAmount: parseFloat(updateData.offerAmount)
      };

      if (updateData.loanInterest && updateData.loanInterest.trim() !== '') {
        requestData.loanInterest = parseFloat(updateData.loanInterest);
      }

      if (updateData.loanDuration && updateData.loanDuration.trim() !== '') {
        requestData.loanDuration = parseInt(updateData.loanDuration);
      }

      await loanApi.updateOffer(requestData);
      toast.success('Offer updated successfully!');
      setShowUpdateModal(false);
      setUpdateData({
        customerId: '',
        loanId: '',
        offerAmount: '',
        loanInterest: '',
        loanDuration: ''
      });
      handleGetOffers();
    } catch (error) {
      toast.error(error.message || 'Failed to update offer');
    } finally {
      setLoading(false);
    }
  };

  const handleChangeAmount = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await loanApi.changeOfferAmount(changeAmountData.customerId, changeAmountData.loanId, parseFloat(changeAmountData.amount));
      toast.success('Offer amount changed successfully!');
      setShowChangeAmountModal(false);
      setChangeAmountData({
        customerId: '',
        loanId: '',
        amount: ''
      });
      handleGetOffers();
    } catch (error) {
      toast.error(error.message || 'Failed to change offer amount');
    } finally {
      setLoading(false);
    }
  };

  const openUpdateModal = (offer) => {
    setUpdateData({
      customerId: customerId,
      loanId: offer.loanProductId,
      offerAmount: offer.loanAmount?.[0] || '',
      loanInterest: offer.loanInterestRate?.[0] || '',
      loanDuration: offer.loanDurationDays?.[0] || ''
    });
    setShowUpdateModal(true);
  };

  const openChangeAmountModal = (offer) => {
    setChangeAmountData({
      customerId: customerId,
      loanId: offer.loanProductId,
      amount: offer.loanAmount?.[0] || ''
    });
    setShowChangeAmountModal(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Loan Management</h1>
        <p className="text-gray-600 mt-2">Request and manage loan offers</p>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('request')}
              className={`${
                activeTab === 'request'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
            >
              <FiDollarSign className="mr-2" />
              Request Offer
            </button>
            <button
              onClick={() => setActiveTab('list')}
              className={`${
                activeTab === 'list'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
            >
              <FiList className="mr-2" />
              View Offers
            </button>
            <button
              onClick={() => setActiveTab('loans')}
              className={`${
                activeTab === 'loans'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
            >
              <FiCheckCircle className="mr-2" />
              View Loans
            </button>
          </nav>
        </div>

        <div className="mt-6">
          {activeTab === 'request' && (
            <form onSubmit={handleRequestOffer} className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Request Loan Offer</h3>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="label">Customer ID *</label>
                    <input
                      type="text"
                      name="customerId"
                      value={requestData.customerId}
                      onChange={(e) =>
                        setRequestData({ ...requestData, customerId: e.target.value })
                      }
                      className="input-field"
                      required
                      placeholder="Enter customer ID"
                    />
                  </div>
                  <div>
                    <label className="label">Callback URL *</label>
                    <input
                      type="url"
                      name="callbackUrl"
                      value={requestData.callbackUrl}
                      onChange={(e) =>
                        setRequestData({ ...requestData, callbackUrl: e.target.value })
                      }
                      className="input-field"
                      required
                      placeholder="https://yourapp.com/callback"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() =>
                    setRequestData({ customerId: '', callbackUrl: 'https://yourapp.com/callback' })
                  }
                  className="btn-secondary"
                >
                  Reset
                </button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'Requesting...' : 'Request Loan Offer'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'list' && (
            <div className="space-y-6">
              <div className="flex space-x-4">
                <input
                  type="text"
                  placeholder="Enter Customer ID"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="input-field flex-1"
                />
                <button onClick={handleGetOffers} className="btn-primary" disabled={loading}>
                  {loading ? 'Loading...' : 'Search Offers'}
                </button>
              </div>

              {loanStatus && (
                <div className={`card ${loanStatus === 'REJECTED' ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      {loanStatus === 'REJECTED' ? (
                        <FiXCircle className="h-5 w-5 text-red-400" />
                      ) : (
                        <FiCheckCircle className="h-5 w-5 text-green-400" />
                      )}
                    </div>
                    <div className="ml-3">
                      <h3 className={`text-sm font-medium ${loanStatus === 'REJECTED' ? 'text-red-800' : 'text-green-800'}`}>
                        Loan Status: {loanStatus}
                      </h3>
                      <p className={`text-sm ${loanStatus === 'REJECTED' ? 'text-red-700' : 'text-green-700'}`}>
                        {loanStatus === 'REJECTED'
                          ? 'The loan application has been rejected. Please check eligibility requirements.'
                          : 'Loan offers are available for this customer.'
                        }
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {loanStatus === 'REJECTED' && (
                <div className="text-center py-12">
                  <FiXCircle className="mx-auto h-12 w-12 text-red-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">Loan Application Rejected</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    The loan application for this customer has been rejected. Please review the customer's eligibility or try again later.
                  </p>
                </div>
              )}

              {loanStatus !== 'REJECTED' && offers.length === 0 && (
                <div className="text-center py-12">
                  <FiClock className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No offers found</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Request a loan offer to get started.
                  </p>
                </div>
              )}

              {offers.length > 0 && (
                <div className="grid grid-cols-1 gap-4">
                  {offers.map((offer, index) => (
                    <div key={offer.loanProductId || index} className="card bg-white border-l-4 border-primary-500">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center">
                            <FiDollarSign className="w-6 h-6 text-primary-600 mr-2" />
                            <h3 className="text-lg font-semibold text-gray-900">
                              Offer #{offer.loanProductId?.substring(0, 8) || index + 1}
                            </h3>
                          </div>
                          <div className="mt-4 grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm font-medium text-gray-600">Loan Amount</p>
                              <p className="text-lg font-semibold text-gray-900">
                                ETB {offer.loanAmount?.[0]?.toLocaleString() || 'N/A'}
                                {offer.loanAmount?.[1] && offer.loanAmount[1] !== offer.loanAmount[0] &&
                                  ` - ${offer.loanAmount[1].toLocaleString()}`
                                }
                              </p>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-600">Interest Rate</p>
                              <p className="text-lg font-semibold text-gray-900">
                                {offer.loanInterestRate?.[0] || 'N/A'}%
                                {offer.loanInterestRate?.[1] && offer.loanInterestRate[1] !== offer.loanInterestRate[0] &&
                                  ` - ${offer.loanInterestRate[1]}%`
                                }
                              </p>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-600">Duration</p>
                              <p className="text-lg font-semibold text-gray-900">
                                {offer.loanDurationDays?.[0] || 'N/A'} days
                                {offer.loanDurationDays?.[1] && offer.loanDurationDays[1] !== offer.loanDurationDays[0] &&
                                  ` - ${offer.loanDurationDays[1]} days`
                                }
                              </p>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-600">Status</p>
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  offer.status === 'SUCCEEDED'
                                    ? 'bg-green-100 text-green-800'
                                    : offer.status === 'PENDING'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-gray-100 text-gray-800'
                                }`}
                              >
                                {offer.status || 'Pending'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="ml-4 flex flex-col space-y-2">
                          {offer.status === 'SUCCEEDED' && (
                            <>
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => openUpdateModal(offer)}
                                  className="btn-secondary inline-flex items-center text-xs px-3 py-1"
                                  disabled={loading}
                                >
                                  <FiEdit className="mr-1" />
                                  Update Offer
                                </button>
                                <button
                                  onClick={() => openChangeAmountModal(offer)}
                                  className="btn-secondary inline-flex items-center text-xs px-3 py-1"
                                  disabled={loading}
                                >
                                  <FiDollarSign className="mr-1" />
                                  Change Amount
                                </button>
                              </div>
                              <button
                                onClick={() => openAcceptLoanModal(offer)}
                                className="btn-primary inline-flex items-center text-sm"
                                disabled={loading}
                              >
                                <FiCheckCircle className="mr-2" />
                                Accept Loan
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'loans' && (
            <div className="space-y-6">
              <div className="flex space-x-4">
                <input
                  type="text"
                  placeholder="Enter Customer ID"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="input-field flex-1"
                />
                <input
                  type="text"
                  placeholder="Enter Loan ID"
                  value={searchLoanId}
                  onChange={(e) => setSearchLoanId(e.target.value)}
                  className="input-field flex-1"
                />
                <button
                  onClick={() => handleGetLoanDetails(customerId, searchLoanId)}
                  className="btn-primary"
                  disabled={loading || !customerId || !searchLoanId.trim()}
                >
                  {loading ? 'Loading...' : 'Get Loan Details'}
                </button>
              </div>

              {selectedLoan && (
                <div className="space-y-6">
                  <div className="card bg-white border-l-4 border-green-500">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center">
                          <FiCheckCircle className="w-6 h-6 text-green-600 mr-2" />
                          <h3 className="text-lg font-semibold text-gray-900">
                            Loan #{selectedLoan?.loanId || 'Unknown'}
                          </h3>
                        </div>
                        <div className="mt-4 grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm font-medium text-gray-600">Customer ID</p>
                            <p className="text-lg font-semibold text-gray-900">
                              {selectedLoan?.customerId || 'N/A'}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-600">Principal Amount</p>
                            <p className="text-lg font-semibold text-gray-900">
                              ETB {selectedLoan?.principal?.toLocaleString() || 'N/A'}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-600">Interest Rate</p>
                            <p className="text-lg font-semibold text-gray-900">
                              {selectedLoan?.interest || 'N/A'}%
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-600">Duration</p>
                            <p className="text-lg font-semibold text-gray-900">
                              {selectedLoan?.loanDuration || 'N/A'} days
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-600">Status</p>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                selectedLoan?.loanStatus === 'PENDING'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : selectedLoan?.loanStatus === 'ACTIVE'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {selectedLoan?.loanStatus || 'Unknown'}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-600">Processing Fee</p>
                            <p className="text-lg font-semibold text-gray-900">
                              ETB {selectedLoan?.loanProcessingFee?.toLocaleString() || 'N/A'}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="ml-4">
                        {!selectedLoan?.disbursementAccountNumber && (
                          <button
                            onClick={() => openDisbursementModal(selectedLoan)}
                            className="btn-primary inline-flex items-center"
                            disabled={loading}
                          >
                            <FiDollarSign className="mr-2" />
                            Add Disbursement Account
                          </button>
                        )}
                        {selectedLoan?.disbursementAccountNumber && (
                          <div className="text-sm text-gray-600">
                            <p><strong>Disbursement Account:</strong></p>
                            <p>{selectedLoan.disbursementAccountNumber}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Outstanding and Due Amounts */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="card">
                      <h4 className="text-md font-semibold text-gray-900 mb-4">Outstanding Amounts</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Principal:</span>
                          <span className="text-sm font-medium">ETB {selectedLoan?.outstandingDto?.outstandingPrincipal?.toLocaleString() || '0'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Interest:</span>
                          <span className="text-sm font-medium">ETB {selectedLoan?.outstandingDto?.outstandingInterest?.toLocaleString() || '0'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Penalty:</span>
                          <span className="text-sm font-medium">ETB {selectedLoan?.outstandingDto?.outstandingPenalty?.toLocaleString() || '0'}</span>
                        </div>
                        <div className="flex justify-between border-t pt-2">
                          <span className="text-sm font-medium text-gray-900">Total:</span>
                          <span className="text-sm font-bold">ETB {selectedLoan?.outstandingDto?.outstandingTotal?.toLocaleString() || '0'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="card">
                      <h4 className="text-md font-semibold text-gray-900 mb-4">Due Amounts</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Principal:</span>
                          <span className="text-sm font-medium">ETB {selectedLoan?.dueDto?.duePrincipal?.toLocaleString() || '0'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Interest:</span>
                          <span className="text-sm font-medium">ETB {selectedLoan?.dueDto?.dueInterest?.toLocaleString() || '0'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Penalty:</span>
                          <span className="text-sm font-medium">ETB {selectedLoan?.dueDto?.duePenalty?.toLocaleString() || '0'}</span>
                        </div>
                        <div className="flex justify-between border-t pt-2">
                          <span className="text-sm font-medium text-gray-900">Total:</span>
                          <span className="text-sm font-bold">ETB {selectedLoan?.dueDto?.dueTotal?.toLocaleString() || '0'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {!selectedLoan && (
                <div className="text-center py-12">
                  <FiCheckCircle className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No loan selected</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Enter customer ID and loan ID to view loan details.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Information Card */}
      <div className="card bg-blue-50 border-l-4 border-blue-500">
        <div className="flex">
          <div className="flex-shrink-0">
            <FiDollarSign className="h-5 w-5 text-blue-400" />
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">Loan Management Process</h3>
            <div className="mt-2 text-sm text-blue-700">
              <p><strong>Offers:</strong></p>
              <p>1. Request a loan offer for a customer</p>
              <p>2. Review offers (with amount/interestrate/duration ranges)</p>
              <p>3. Update offer terms or change amount if needed</p>
              <p>4. Accept loan with specific loan ID</p>
              <p><strong>Loans:</strong></p>
              <p>5. View loan details and outstanding/due amounts</p>
              <p>6. Add disbursement account for loan processing</p>
              <p>7. Monitor loan status and repayment progress</p>
            </div>
          </div>
        </div>
      </div>

      {/* Update Offer Modal */}
      {showUpdateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Update Loan Offer</h3>
                <button
                  onClick={() => setShowUpdateModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FiXCircle className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleUpdateOffer} className="space-y-4">
                <div>
                  <label className="label">Customer ID</label>
                  <input
                    type="text"
                    value={updateData.customerId}
                    onChange={(e) => setUpdateData({ ...updateData, customerId: e.target.value })}
                    className="input-field"
                    required
                    readOnly
                  />
                </div>
                <div>
                  <label className="label">Loan ID</label>
                  <input
                    type="text"
                    value={updateData.loanId}
                    onChange={(e) => setUpdateData({ ...updateData, loanId: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="label">Offer Amount</label>
                  <input
                    type="number"
                    value={updateData.offerAmount}
                    onChange={(e) => setUpdateData({ ...updateData, offerAmount: e.target.value })}
                    className="input-field"
                    required
                    placeholder="Enter new offer amount"
                  />
                </div>
                <div>
                  <label className="label">Interest Rate (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={updateData.loanInterest}
                    onChange={(e) => setUpdateData({ ...updateData, loanInterest: e.target.value })}
                    className="input-field"
                    placeholder="Enter new interest rate (optional)"
                  />
                </div>
                <div>
                  <label className="label">Loan Duration (days)</label>
                  <input
                    type="number"
                    value={updateData.loanDuration}
                    onChange={(e) => setUpdateData({ ...updateData, loanDuration: e.target.value })}
                    className="input-field"
                    placeholder="Enter new duration (optional)"
                  />
                </div>
                <div className="flex justify-end space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowUpdateModal(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary" disabled={loading}>
                    {loading ? 'Updating...' : 'Update Offer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Change Amount Modal */}
      {showChangeAmountModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Change Offer Amount</h3>
                <button
                  onClick={() => setShowChangeAmountModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FiXCircle className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleChangeAmount} className="space-y-4">
                <div>
                  <label className="label">Customer ID</label>
                  <input
                    type="text"
                    value={changeAmountData.customerId}
                    onChange={(e) => setChangeAmountData({ ...changeAmountData, customerId: e.target.value })}
                    className="input-field"
                    required
                    readOnly
                  />
                </div>
                <div>
                  <label className="label">Loan ID</label>
                  <input
                    type="text"
                    value={changeAmountData.loanId}
                    onChange={(e) => setChangeAmountData({ ...changeAmountData, loanId: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="label">New Amount</label>
                  <input
                    type="number"
                    value={changeAmountData.amount}
                    onChange={(e) => setChangeAmountData({ ...changeAmountData, amount: e.target.value })}
                    className="input-field"
                    required
                    placeholder="Enter new amount"
                  />
                </div>
                <div className="flex justify-end space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowChangeAmountModal(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary" disabled={loading}>
                    {loading ? 'Changing...' : 'Change Amount'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Accept Loan Modal */}
      {showAcceptLoanModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Accept Loan</h3>
                <button
                  onClick={() => setShowAcceptLoanModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FiXCircle className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleAcceptLoanSubmit} className="space-y-4">
                <div>
                  <label className="label">Customer ID</label>
                  <input
                    type="text"
                    value={acceptLoanData.customerId}
                    onChange={(e) => setAcceptLoanData({ ...acceptLoanData, customerId: e.target.value })}
                    className="input-field"
                    required
                    readOnly
                  />
                </div>
                <div>
                  <label className="label">Loan Product ID</label>
                  <input
                    type="text"
                    value={acceptLoanData.loanProductId}
                    onChange={(e) => setAcceptLoanData({ ...acceptLoanData, loanProductId: e.target.value })}
                    className="input-field"
                    required
                    readOnly
                  />
                </div>
                <div>
                  <label className="label">Loan ID</label>
                  <input
                    type="text"
                    value={acceptLoanData.loanId}
                    onChange={(e) => setAcceptLoanData({ ...acceptLoanData, loanId: e.target.value })}
                    className="input-field"
                    required
                    placeholder="Enter loan ID"
                  />
                </div>
                <div className="flex justify-end space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAcceptLoanModal(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary" disabled={loading}>
                    {loading ? 'Accepting...' : 'Accept Loan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Disbursement Account Modal */}
      {showDisbursementModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Add Disbursement Account</h3>
                <button
                  onClick={() => setShowDisbursementModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FiXCircle className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleAddDisbursementAccount} className="space-y-4">
                <div>
                  <label className="label">Loan ID</label>
                  <input
                    type="text"
                    value={disbursementData.loanId}
                    onChange={(e) => setDisbursementData({ ...disbursementData, loanId: e.target.value })}
                    className="input-field"
                    required
                    readOnly
                  />
                </div>
                <div>
                  <label className="label">Customer ID</label>
                  <input
                    type="text"
                    value={disbursementData.customerId}
                    className="input-field"
                    readOnly
                  />
                </div>
                <div>
                  <label className="label">Loan Product ID</label>
                  <input
                    type="text"
                    value={disbursementData.loanProductId}
                    className="input-field"
                    readOnly
                  />
                </div>
                <div>
                  <label className="label">Customer Account Number *</label>
                  <input
                    type="text"
                    value={disbursementData.customerAccountNumber}
                    onChange={(e) => setDisbursementData({ ...disbursementData, customerAccountNumber: e.target.value })}
                    className="input-field"
                    required
                    placeholder="Enter customer account number"
                  />
                </div>
                <div>
                  <label className="label">Merchant Account Number (Optional)</label>
                  <input
                    type="text"
                    value={disbursementData.merchantAccountNumber}
                    onChange={(e) => setDisbursementData({ ...disbursementData, merchantAccountNumber: e.target.value })}
                    className="input-field"
                    placeholder="Enter merchant account number"
                  />
                </div>
                <div className="flex justify-end space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowDisbursementModal(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary" disabled={loading}>
                    {loading ? 'Adding...' : 'Add Account'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoanManagement;
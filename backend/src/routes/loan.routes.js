const express = require('express');
const router = express.Router();
const loanController = require('../controllers/loan.controller');

/**
 * @swagger
 * /api/loans/offers:
 *   post:
 *     summary: Request a loan offer for a customer
 *     description: Initiate a loan offer request for a specific customer. The system will evaluate the customer's eligibility and generate available loan offers based on their credit profile.
 *     tags: [Loan Offers]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - customerId
 *             properties:
 *               customerId:
 *                 type: string
 *                 description: Unique customer identifier
 *                 example: "CUST123456"
 *               callbackUrl:
 *                 type: string
 *                 format: uri
 *                 description: Optional callback URL for asynchronous offer notifications
 *                 example: "https://yourapp.com/webhooks/loan-offers"
 *     responses:
 *       201:
 *         description: Loan offer request created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     requestId:
 *                       type: string
 *                       example: "REQ123456"
 *                     customerId:
 *                       type: string
 *                       example: "CUST123456"
 *                     status:
 *                       type: string
 *                       example: "PENDING"
 *                 message:
 *                   type: string
 *                   example: "Loan offer requested successfully"
 *       400:
 *         description: Bad request - Missing required fields
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/offers', loanController.requestLoanOffer);

/**
 * @swagger
 * /api/loans/offers:
 *   get:
 *     summary: Get loan offers for a customer
 *     description: Retrieve all available loan offers for a specific customer. Returns offers with details including loan amounts, interest rates, terms, and conditions.
 *     tags: [Loan Offers]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: customerId
 *         schema:
 *           type: string
 *         description: Customer ID to filter offers
 *         example: "CUST123456"
 *     responses:
 *       200:
 *         description: Loan offers retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     offers:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/LoanOffer'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/offers', loanController.getOffers);

/**
 * @swagger
 * /api/loans/offers/update-offer:
 *   put:
 *     summary: Update an existing loan offer
 *     description: Modify the terms of an existing loan offer including the offer amount. This can be used to adjust loan parameters before the customer accepts.
 *     tags: [Loan Offers]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - customerId
 *               - loanId
 *               - offerAmount
 *             properties:
 *               customerId:
 *                 type: string
 *                 description: Unique customer identifier
 *                 example: "CUST123456"
 *               loanId:
 *                 type: string
 *                 description: Unique loan identifier
 *                 example: "LOAN123456"
 *               offerAmount:
 *                 type: number
 *                 format: float
 *                 description: New offer amount
 *                 example: 15000.00
 *               interestRate:
 *                 type: number
 *                 format: float
 *                 description: Updated interest rate (optional)
 *                 example: 12.5
 *               term:
 *                 type: integer
 *                 description: Updated loan term in months (optional)
 *                 example: 12
 *     responses:
 *       200:
 *         description: Offer updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Bad request - Missing required fields
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put('/offers/update-offer', loanController.updateOffer);

/**
 * @swagger
 * /api/loans/offers/{customerId}/{loanId}/change-amount:
 *   put:
 *     summary: Change loan offer amount
 *     description: Update only the loan amount for a specific offer. Send the new amount as plain text in the request body.
 *     tags: [Loan Offers]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: customerId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique customer identifier
 *         example: "CUST123456"
 *       - in: path
 *         name: loanId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique loan identifier
 *         example: "LOAN123456"
 *     requestBody:
 *       required: true
 *       content:
 *         text/plain:
 *           schema:
 *             type: string
 *             example: "20000.00"
 *           description: New loan amount as plain text
 *     responses:
 *       200:
 *         description: Offer amount changed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Bad request - Invalid amount
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         description: Validation error - Amount must be positive number
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put('/offers/:customerId/:loanId/change-amount', loanController.changeOfferAmount);

/**
 * @swagger
 * /api/loans/offers/{customerId}:
 *   put:
 *     summary: Accept or reject a loan offer
 *     description: Customer decision on a loan offer. The customer can either accept or reject the offer. If rejected, a reason must be provided.
 *     tags: [Loan Offers]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: customerId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique customer identifier
 *         example: "CUST123456"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - loan_product_id
 *               - action
 *             properties:
 *               loan_product_id:
 *                 type: string
 *                 description: Loan product identifier
 *                 example: "PROD001"
 *               action:
 *                 type: string
 *                 enum: [ACCEPTED, REJECTED]
 *                 description: Customer action on the offer
 *                 example: "ACCEPTED"
 *               rejection_reason:
 *                 type: string
 *                 description: Required if action is REJECTED
 *                 example: "Interest rate too high"
 *           examples:
 *             acceptOffer:
 *               summary: Accept loan offer
 *               value:
 *                 loan_product_id: "PROD001"
 *                 action: "ACCEPTED"
 *             rejectOffer:
 *               summary: Reject loan offer
 *               value:
 *                 loan_product_id: "PROD001"
 *                 action: "REJECTED"
 *                 rejection_reason: "Customer found better terms elsewhere"
 *     responses:
 *       200:
 *         description: Offer decision recorded successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         description: Validation error - Check required fields
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put('/offers/:customerId', loanController.chooseOffer);

/**
 * @swagger
 * /api/loans/contracts:
 *   get:
 *     summary: Get loan contracts
 *     description: Retrieve loan contract information for a specific customer and loan. Both customerId and loanId query parameters are required. Optionally specify language preference.
 *     tags: [Contracts]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: customerId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique customer identifier
 *         example: "CUST123456"
 *       - in: query
 *         name: loanId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique loan identifier
 *         example: "LOAN123456"
 *       - in: query
 *         name: language
 *         schema:
 *           type: string
 *           default: "en"
 *           enum: [en, am]
 *         description: Language preference for contract (en=English, am=Amharic)
 *         example: "en"
 *     responses:
 *       200:
 *         description: Contracts retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     contracts:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Contract'
 *       400:
 *         description: Bad request - Missing required parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/contracts', loanController.getContracts);

/**
 * @swagger
 * /api/loans/contracts/{contractId}:
 *   get:
 *     summary: Get specific contract details
 *     description: Retrieve detailed information about a specific loan contract including terms, conditions, payment schedule, and current status.
 *     tags: [Contracts]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: contractId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique contract identifier
 *         example: "CONTRACT123456"
 *     responses:
 *       200:
 *         description: Contract details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Contract'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Contract not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/contracts/:contractId', loanController.getContract);

/**
 * @swagger
 * /api/loans/contracts/{contractId}/disbursement-account:
 *   post:
 *     summary: Add disbursement account to contract
 *     description: Specify the bank account where loan funds should be disbursed. This must be done before loan disbursement.
 *     tags: [Contracts]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: contractId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique contract identifier
 *         example: "CONTRACT123456"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - accountNumber
 *               - accountHolderName
 *               - bankName
 *             properties:
 *               accountNumber:
 *                 type: string
 *                 description: Bank account number for disbursement
 *                 example: "0000000000755"
 *               accountHolderName:
 *                 type: string
 *                 description: Name on the bank account
 *                 example: "John Doe"
 *               bankName:
 *                 type: string
 *                 description: Name of the bank
 *                 example: "Commercial Bank of Ethiopia"
 *               branchCode:
 *                 type: string
 *                 description: Bank branch code (optional)
 *                 example: "001"
 *     responses:
 *       201:
 *         description: Disbursement account added successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Bad request - Missing required fields
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Contract not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/contracts/:contractId/disbursement-account', loanController.addDisbursementAccount);

/**
 * @swagger
 * /api/loans/contracts/{contractId}/disburse:
 *   post:
 *     summary: Disburse loan funds
 *     description: Execute loan disbursement to the specified account. Ensure disbursement account is added before calling this endpoint. This action transfers the approved loan amount to the customer's account.
 *     tags: [Contracts]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: contractId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique contract identifier
 *         example: "CONTRACT123456"
 *     responses:
 *       200:
 *         description: Loan disbursed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     transactionId:
 *                       type: string
 *                       example: "TXN123456"
 *                     amount:
 *                       type: number
 *                       format: float
 *                       example: 10000.00
 *                     disbursementDate:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-01-15T10:30:00Z"
 *                 message:
 *                   type: string
 *                   example: "Loan disbursed successfully"
 *       400:
 *         description: Bad request - Disbursement account not configured
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Contract not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/contracts/:contractId/disburse', loanController.disburseLoan);

/**
 * @swagger
 * /api/loans/contracts/{contractId}/balance:
 *   get:
 *     summary: Get contract balance
 *     description: Retrieve the current outstanding balance for a loan contract including principal, interest, fees, and total amount due.
 *     tags: [Contracts]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: contractId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique contract identifier
 *         example: "CONTRACT123456"
 *     responses:
 *       200:
 *         description: Balance retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     contractId:
 *                       type: string
 *                       example: "CONTRACT123456"
 *                     principalBalance:
 *                       type: number
 *                       format: float
 *                       description: Remaining principal amount
 *                       example: 8500.00
 *                     interestBalance:
 *                       type: number
 *                       format: float
 *                       description: Accrued interest
 *                       example: 150.00
 *                     feesBalance:
 *                       type: number
 *                       format: float
 *                       description: Outstanding fees
 *                       example: 50.00
 *                     totalBalance:
 *                       type: number
 *                       format: float
 *                       description: Total amount due
 *                       example: 8700.00
 *                     currency:
 *                       type: string
 *                       example: "ETB"
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Contract not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/contracts/:contractId/balance', loanController.getBalance);

/**
 * @swagger
 * /api/loans/repayments:
 *   get:
 *     summary: Get loan repayments
 *     description: Retrieve repayment history for a specific contract. Returns all completed and pending repayments with dates, amounts, and statuses.
 *     tags: [Repayments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: contractId
 *         schema:
 *           type: string
 *         description: Contract ID to filter repayments
 *         example: "CONTRACT123456"
 *     responses:
 *       200:
 *         description: Repayments retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     repayments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Repayment'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/repayments', loanController.getRepayments);

/**
 * @swagger
 * /api/loans/contracts/{contractId}/repay:
 *   post:
 *     summary: Make a loan repayment
 *     description: Process a repayment towards a loan contract. Specify the amount to repay. The system will automatically allocate the payment towards principal, interest, and fees according to the contract terms.
 *     tags: [Repayments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: contractId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique contract identifier
 *         example: "CONTRACT123456"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *             properties:
 *               amount:
 *                 type: number
 *                 format: float
 *                 description: Repayment amount
 *                 example: 1000.00
 *                 minimum: 0.01
 *               paymentMethod:
 *                 type: string
 *                 description: Payment method used (optional)
 *                 enum: [BANK_TRANSFER, MOBILE_MONEY, CASH, CARD]
 *                 example: "BANK_TRANSFER"
 *               reference:
 *                 type: string
 *                 description: Payment reference number (optional)
 *                 example: "REF123456789"
 *     responses:
 *       200:
 *         description: Repayment processed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     repaymentId:
 *                       type: string
 *                       example: "REPAY123456"
 *                     amount:
 *                       type: number
 *                       format: float
 *                       example: 1000.00
 *                     newBalance:
 *                       type: number
 *                       format: float
 *                       example: 7700.00
 *                     repaymentDate:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-02-15T14:30:00Z"
 *                 message:
 *                   type: string
 *                   example: "Loan repaid successfully"
 *       400:
 *         description: Bad request - Invalid amount
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Contract not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/contracts/:contractId/repay', loanController.repayLoan);

/**
 * @swagger
 * /api/loans/credits/accept-loan:
 *   post:
 *     summary: Accept or reject a credit loan
 *     description: Customer decision on a credit loan offer. Used specifically for credit-type loans. Customer can accept or reject, with rejection requiring a reason.
 *     tags: [Credits]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - customerId
 *               - loanId
 *               - loan_product_id
 *               - action
 *             properties:
 *               customerId:
 *                 type: string
 *                 description: Unique customer identifier
 *                 example: "CUST123456"
 *               loanId:
 *                 type: string
 *                 description: Unique loan identifier
 *                 example: "LOAN123456"
 *               loan_product_id:
 *                 type: string
 *                 description: Loan product identifier
 *                 example: "PROD001"
 *               action:
 *                 type: string
 *                 enum: [ACCEPTED, REJECTED]
 *                 description: Customer action
 *                 example: "ACCEPTED"
 *               rejection_reason:
 *                 type: string
 *                 description: Required if action is REJECTED
 *                 example: "Terms not favorable"
 *     responses:
 *       200:
 *         description: Loan decision recorded successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/credits/accept-loan', loanController.acceptLoan);

/**
 * @swagger
 * /api/loans/credits/disbursement-account:
 *   post:
 *     summary: Add disbursement account for credit loan
 *     description: Specify the disbursement account for a credit-type loan. This account will receive the loan funds upon disbursement.
 *     tags: [Credits]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - loanId
 *               - customerAccountNumber
 *             properties:
 *               loanId:
 *                 type: string
 *                 description: Unique loan identifier
 *                 example: "LOAN123456"
 *               customerAccountNumber:
 *                 type: string
 *                 description: Customer's bank account number
 *                 example: "0000000000755"
 *               accountHolderName:
 *                 type: string
 *                 description: Account holder name (optional)
 *                 example: "John Doe"
 *               bankName:
 *                 type: string
 *                 description: Bank name (optional)
 *                 example: "Commercial Bank of Ethiopia"
 *     responses:
 *       200:
 *         description: Disbursement account added successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Bad request - Missing required fields
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/credits/disbursement-account', loanController.addCreditDisbursementAccount);

/**
 * @swagger
 * /api/loans/credits/loan/{customerId}/{loanId}:
 *   get:
 *     summary: Get credit loan details
 *     description: Retrieve detailed information about a specific credit loan including terms, amounts, interest rates, and current status.
 *     tags: [Credits]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: customerId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique customer identifier
 *         example: "CUST123456"
 *       - in: path
 *         name: loanId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique loan identifier
 *         example: "LOAN123456"
 *     responses:
 *       200:
 *         description: Loan details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/LoanOffer'
 *       400:
 *         description: Bad request - Invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Loan not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/credits/loan/:customerId/:loanId', loanController.getLoanDetails);

/**
 * @swagger
 * /api/loans/credits/loan:
 *   post:
 *     summary: Create a new credit loan
 *     description: Create a new credit-type loan for a customer. Specify the loan product, customer offer details including amount, term, and interest rate.
 *     tags: [Credits]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - customerId
 *               - loanProductId
 *               - customerOffer
 *             properties:
 *               customerId:
 *                 type: string
 *                 description: Unique customer identifier
 *                 example: "CUST123456"
 *               loanProductId:
 *                 type: string
 *                 description: Loan product identifier
 *                 example: "PROD001"
 *               customerOffer:
 *                 type: object
 *                 description: Customer offer details
 *                 required:
 *                   - amount
 *                   - term
 *                   - interestRate
 *                 properties:
 *                   amount:
 *                     type: number
 *                     format: float
 *                     description: Requested loan amount
 *                     example: 10000.00
 *                   term:
 *                     type: integer
 *                     description: Loan term in months
 *                     example: 12
 *                   interestRate:
 *                     type: number
 *                     format: float
 *                     description: Annual interest rate percentage
 *                     example: 12.5
 *                   purpose:
 *                     type: string
 *                     description: Purpose of the loan (optional)
 *                     example: "Business expansion"
 *     responses:
 *       201:
 *         description: Credit loan created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     loanId:
 *                       type: string
 *                       example: "LOAN123456"
 *                     customerId:
 *                       type: string
 *                       example: "CUST123456"
 *                     status:
 *                       type: string
 *                       example: "PENDING"
 *                 message:
 *                   type: string
 *                   example: "Credit loan created successfully"
 *       400:
 *         description: Bad request - Missing required fields
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/credits/loan', loanController.createCreditLoan);

module.exports = router;

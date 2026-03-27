const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customer.controller');
const customerValidator = require('../middleware/customer.validator');

/**
 * @swagger
 * /api/customers:
 *   get:
 *     summary: Get list of customers
 *     description: Retrieve a paginated list of customers with optional search functionality. Use search parameter to filter customers by name, phone, or other attributes.
 *     tags: [Customers]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term for filtering customers (searches across name, phone, email)
 *         example: "John"
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *           minimum: 1
 *           maximum: 100
 *         description: Maximum number of customers to return per page
 *         example: 50
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *           minimum: 0
 *         description: Number of customers to skip for pagination
 *         example: 0
 *     responses:
 *       200:
 *         description: List of customers retrieved successfully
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
 *                     customers:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Customer'
 *                     total:
 *                       type: integer
 *                       description: Total number of customers matching the criteria
 *                       example: 150
 *                     limit:
 *                       type: integer
 *                       example: 50
 *                     offset:
 *                       type: integer
 *                       example: 0
 *       401:
 *         description: Authentication required - Invalid or missing token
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
router.get('/', customerController.getCustomers);

/**
 * @swagger
 * /api/customers:
 *   post:
 *     summary: Register a new customer
 *     description: Register a new customer in the system with their personal information. All required fields must be provided including firstName, lastName, phoneNumber (in E.164 format), and dateOfBirth.
 *     tags: [Customers]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CustomerRegistration'
 *           examples:
 *             basicRegistration:
 *               summary: Basic customer registration
 *               value:
 *                 firstName: "John"
 *                 lastName: "Doe"
 *                 phoneNumber: "+251911234567"
 *                 dateOfBirth: "1990-01-15"
 *                 email: "john.doe@example.com"
 *             fullRegistration:
 *               summary: Complete customer registration with address
 *               value:
 *                 firstName: "Jane"
 *                 lastName: "Smith"
 *                 phoneNumber: "+251922334455"
 *                 dateOfBirth: "1985-06-20"
 *                 email: "jane.smith@example.com"
 *                 address:
 *                   street: "123 Main Street"
 *                   city: "Addis Ababa"
 *                   country: "Ethiopia"
 *     responses:
 *       201:
 *         description: Customer registered successfully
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
 *                     customerId:
 *                       type: string
 *                       example: "CUST123456"
 *                     message:
 *                       type: string
 *                       example: "Customer registered successfully"
 *                 message:
 *                   type: string
 *                   example: "Customer registered successfully"
 *       400:
 *         description: Validation error - Invalid or missing required fields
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
 *         description: Unprocessable entity - Data validation failed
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
router.post('/', customerValidator.validateRegistration.bind(customerValidator), customerController.registerCustomer);

/**
 * @swagger
 * /api/customers/accounts:
 *   get:
 *     summary: Get account information by account number
 *     description: Retrieve detailed account information using an account number. This endpoint requires the accountNumber query parameter.
 *     tags: [Customers]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: accountNumber
 *         required: true
 *         schema:
 *           type: string
 *         description: The account number to search for
 *         example: "0000000000755"
 *     responses:
 *       200:
 *         description: Account information retrieved successfully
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
 *                     accountNumber:
 *                       type: string
 *                       example: "0000000000755"
 *                     accountHolder:
 *                       type: string
 *                       example: "John Doe"
 *                     balance:
 *                       type: number
 *                       format: float
 *                       example: 5000.00
 *                     status:
 *                       type: string
 *                       enum: [ACTIVE, INACTIVE, SUSPENDED]
 *                       example: "ACTIVE"
 *       400:
 *         description: Bad request - accountNumber parameter is required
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
 *         description: Account not found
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
router.get('/accounts/', customerController.getAccountByNumber); // Must be before /:customerId to avoid route conflict

/**
 * @swagger
 * /api/customers/{customerId}:
 *   get:
 *     summary: Get customer details by ID
 *     description: Retrieve detailed information about a specific customer using their unique customer ID.
 *     tags: [Customers]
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
 *     responses:
 *       200:
 *         description: Customer details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Customer'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Customer not found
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
router.get('/:customerId', customerController.getCustomer);

/**
 * @swagger
 * /api/customers/{customerId}:
 *   put:
 *     summary: Update customer information
 *     description: Update existing customer information. You can update any customer fields including contact information, address, and other personal details.
 *     tags: [Customers]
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
 *             properties:
 *               firstName:
 *                 type: string
 *                 example: "John"
 *               lastName:
 *                 type: string
 *                 example: "Doe"
 *               phoneNumber:
 *                 type: string
 *                 example: "+251911234567"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "john.doe@example.com"
 *               address:
 *                 type: object
 *                 properties:
 *                   street:
 *                     type: string
 *                     example: "456 New Street"
 *                   city:
 *                     type: string
 *                     example: "Addis Ababa"
 *                   country:
 *                     type: string
 *                     example: "Ethiopia"
 *           examples:
 *             updateEmail:
 *               summary: Update customer email
 *               value:
 *                 email: "newemail@example.com"
 *             updateAddress:
 *               summary: Update customer address
 *               value:
 *                 address:
 *                   street: "789 Updated Avenue"
 *                   city: "Addis Ababa"
 *                   country: "Ethiopia"
 *     responses:
 *       200:
 *         description: Customer updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Customer'
 *                 message:
 *                   type: string
 *                   example: "Customer updated successfully"
 *       400:
 *         description: Bad request - Invalid data provided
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
 *         description: Customer not found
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
router.put('/:customerId', customerController.updateCustomer);

/**
 * @swagger
 * /api/customers/{customerId}/credit:
 *   get:
 *     summary: Get customer credit report
 *     description: Retrieve the credit report and credit score information for a specific customer. This includes credit history, outstanding loans, payment behavior, and credit rating.
 *     tags: [Customers]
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
 *     responses:
 *       200:
 *         description: Credit report retrieved successfully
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
 *                     customerId:
 *                       type: string
 *                       example: "CUST123456"
 *                     creditScore:
 *                       type: integer
 *                       description: Customer credit score (300-850)
 *                       example: 720
 *                     creditRating:
 *                       type: string
 *                       enum: [EXCELLENT, GOOD, FAIR, POOR]
 *                       example: "GOOD"
 *                     totalOutstandingLoans:
 *                       type: number
 *                       format: float
 *                       example: 15000.00
 *                     numberOfActiveLoans:
 *                       type: integer
 *                       example: 2
 *                     paymentHistory:
 *                       type: object
 *                       properties:
 *                         onTimePayments:
 *                           type: integer
 *                           example: 24
 *                         latePayments:
 *                           type: integer
 *                           example: 1
 *                         missedPayments:
 *                           type: integer
 *                           example: 0
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Customer not found or no credit history available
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
router.get('/:customerId/credit', customerController.getCreditReport);

/**
 * @swagger
 * /api/customers/{customerId}/accounts:
 *   get:
 *     summary: Get customer accounts
 *     description: Retrieve all bank accounts associated with a specific customer. This includes account numbers, balances, account types, and statuses.
 *     tags: [Customers]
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
 *     responses:
 *       200:
 *         description: Customer accounts retrieved successfully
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
 *                     customerId:
 *                       type: string
 *                       example: "CUST123456"
 *                     accounts:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           accountNumber:
 *                             type: string
 *                             example: "0000000000755"
 *                           accountType:
 *                             type: string
 *                             enum: [SAVINGS, CHECKING, LOAN]
 *                             example: "SAVINGS"
 *                           balance:
 *                             type: number
 *                             format: float
 *                             example: 5000.00
 *                           currency:
 *                             type: string
 *                             example: "ETB"
 *                           status:
 *                             type: string
 *                             enum: [ACTIVE, INACTIVE, SUSPENDED, CLOSED]
 *                             example: "ACTIVE"
 *                           openDate:
 *                             type: string
 *                             format: date
 *                             example: "2023-01-15"
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Customer not found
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
router.get('/:customerId/accounts', customerController.getCustomerAccounts);

module.exports = router;

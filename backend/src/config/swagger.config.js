const swaggerJsdoc = require('swagger-jsdoc');

/**
 * Swagger configuration options
 */
const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Qena Third Party API Documentation',
      version: '1.0.0',
      description: `
# Qena API Service Documentation

This is a comprehensive API documentation for the Qena Third Party Banking API Service. 
This service provides endpoints for customer management, loan operations, contracts, and repayments.

## Authentication

All API endpoints require token-based authentication. Include your API token in the Authorization header:

\`\`\`
Authorization: Bearer your-api-token-here
\`\`\`

To get your API token, contact the system administrator or configure it in the environment variables.

## Response Format

All responses follow a standard format:

**Success Response:**
\`\`\`json
{
  "success": true,
  "data": {...},
  "message": "Optional success message"
}
\`\`\`

**Error Response:**
\`\`\`json
{
  "success": false,
  "error": "Error message",
  "details": "Additional error details (optional)"
}
\`\`\`

## Rate Limiting

Please be mindful of API rate limits. Excessive requests may result in temporary blocking.

## Support

For technical support or questions, please contact the development team.
      `,
      contact: {
        name: 'API Support',
        email: 'support@qena.dev'
      },
      license: {
        name: 'ISC',
        url: 'https://opensource.org/licenses/ISC'
      }
    },
    servers: [
      {
        url: 'http://localhost:5454',
        description: 'Development server'
      },
      {
        url: 'https://api.yourdomain.com',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'Token',
          description: 'Enter your API token (e.g., your-api-token-here)'
        }
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            error: {
              type: 'string',
              example: 'Error message'
            },
            details: {
              type: 'string',
              example: 'Additional error details'
            }
          }
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              example: 'Operation completed successfully'
            },
            data: {
              type: 'object',
              description: 'Response data varies by endpoint'
            }
          }
        },
        Customer: {
          type: 'object',
          properties: {
            customerId: {
              type: 'string',
              description: 'Unique customer identifier',
              example: 'CUST123456'
            },
            firstName: {
              type: 'string',
              description: 'Customer first name',
              example: 'John'
            },
            lastName: {
              type: 'string',
              description: 'Customer last name',
              example: 'Doe'
            },
            phoneNumber: {
              type: 'string',
              description: 'Customer phone number',
              example: '+251911234567'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Customer email address',
              example: 'john.doe@example.com'
            },
            dateOfBirth: {
              type: 'string',
              format: 'date',
              description: 'Customer date of birth',
              example: '1990-01-15'
            }
          }
        },
        CustomerRegistration: {
          type: 'object',
          required: ['firstName', 'lastName', 'phoneNumber', 'dateOfBirth'],
          properties: {
            firstName: {
              type: 'string',
              description: 'Customer first name',
              example: 'John'
            },
            lastName: {
              type: 'string',
              description: 'Customer last name',
              example: 'Doe'
            },
            phoneNumber: {
              type: 'string',
              description: 'Customer phone number (E.164 format)',
              example: '+251911234567'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Customer email address',
              example: 'john.doe@example.com'
            },
            dateOfBirth: {
              type: 'string',
              format: 'date',
              description: 'Customer date of birth (YYYY-MM-DD)',
              example: '1990-01-15'
            },
            address: {
              type: 'object',
              properties: {
                street: { type: 'string', example: '123 Main St' },
                city: { type: 'string', example: 'Addis Ababa' },
                country: { type: 'string', example: 'Ethiopia' }
              }
            }
          }
        },
        LoanOffer: {
          type: 'object',
          properties: {
            loanId: {
              type: 'string',
              description: 'Unique loan identifier',
              example: 'LOAN123456'
            },
            customerId: {
              type: 'string',
              description: 'Customer identifier',
              example: 'CUST123456'
            },
            loanProductId: {
              type: 'string',
              description: 'Loan product identifier',
              example: 'PROD001'
            },
            offerAmount: {
              type: 'number',
              format: 'float',
              description: 'Offered loan amount',
              example: 10000.00
            },
            interestRate: {
              type: 'number',
              format: 'float',
              description: 'Interest rate percentage',
              example: 12.5
            },
            term: {
              type: 'integer',
              description: 'Loan term in months',
              example: 12
            },
            status: {
              type: 'string',
              enum: ['PENDING', 'ACCEPTED', 'REJECTED'],
              example: 'PENDING'
            }
          }
        },
        Contract: {
          type: 'object',
          properties: {
            contractId: {
              type: 'string',
              description: 'Unique contract identifier',
              example: 'CONTRACT123456'
            },
            loanId: {
              type: 'string',
              description: 'Associated loan identifier',
              example: 'LOAN123456'
            },
            status: {
              type: 'string',
              enum: ['ACTIVE', 'COMPLETED', 'DEFAULTED'],
              example: 'ACTIVE'
            },
            disbursementDate: {
              type: 'string',
              format: 'date-time',
              description: 'Date when loan was disbursed',
              example: '2024-01-15T10:30:00Z'
            }
          }
        },
        Repayment: {
          type: 'object',
          properties: {
            repaymentId: {
              type: 'string',
              description: 'Unique repayment identifier',
              example: 'REPAY123456'
            },
            contractId: {
              type: 'string',
              description: 'Associated contract identifier',
              example: 'CONTRACT123456'
            },
            amount: {
              type: 'number',
              format: 'float',
              description: 'Repayment amount',
              example: 1000.00
            },
            date: {
              type: 'string',
              format: 'date-time',
              description: 'Repayment date',
              example: '2024-02-15T14:30:00Z'
            },
            status: {
              type: 'string',
              enum: ['PENDING', 'COMPLETED', 'FAILED'],
              example: 'COMPLETED'
            }
          }
        }
      }
    },
    security: [
      {
        BearerAuth: []
      }
    ],
    tags: [
      {
        name: 'Health',
        description: 'Health check and system status endpoints'
      },
      {
        name: 'Customers',
        description: 'Customer management operations - register, retrieve, update customers and manage their accounts'
      },
      {
        name: 'Loan Offers',
        description: 'Loan offer operations - request, retrieve, accept/reject offers'
      },
      {
        name: 'Contracts',
        description: 'Contract management - view contracts, add disbursement accounts, disburse loans'
      },
      {
        name: 'Repayments',
        description: 'Repayment operations - view and process loan repayments'
      },
      {
        name: 'Credits',
        description: 'Credit-specific loan operations - create credit loans, manage disbursements'
      }
    ]
  },
  // Path to the API routes files with JSDoc annotations
  apis: [
    './src/routes/*.routes.js',
    './src/server.js'
  ]
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;

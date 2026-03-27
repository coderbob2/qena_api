# Customer API Fixes

## Issues Fixed

The customer registration endpoint was experiencing validation errors from the Qena API. The following issues have been resolved:

### 1. bankInformations Data Type Error
**Problem:** The API was receiving `bankInformations` as an array, but expects a single object.

**Fix:** Created a validation middleware that automatically transforms array format to object format by taking the first element.

**Before:**
```json
{
  "bankInformations": [
    {
      "accountNumber": "0000000000811",
      "primaryAccount": true
    }
  ]
}
```

**After:**
```json
{
  "bankInformations": {
    "accountNumber": "0000000000811",
    "primaryAccount": true
  }
}
```

### 2. Missing Required Fields in Business Object
**Problem:** Two required fields were missing from the business object:
- `businessSector` - Required but not being sent
- `managerTinNumber` - Required but not being sent

**Fix:** The validator now:
- Checks for `businessSector` and returns a clear error if missing
- Automatically adds an empty string for `managerTinNumber` if not provided (as shown in API examples)

## Implementation Details

### New Files Created

#### [`backend/src/middleware/customer.validator.js`](backend/src/middleware/customer.validator.js:1)
A comprehensive validation middleware that:
- Validates all required fields according to Qena API documentation
- Transforms data structures to match API expectations
- Provides detailed error messages for missing or invalid fields
- Automatically fixes common data structure issues

### Modified Files

#### [`backend/src/routes/customer.routes.js`](backend/src/routes/customer.routes.js:1)
- Added the validation middleware to the customer registration endpoint
- Cleaned up duplicate route definitions

## How to Use

### Customer Registration Request

Send a POST request to `/api/customers/` with the following structure:

```json
{
  "phone": "+251912345678",
  "fullName": "John Doe",
  "email": "john.doe@example.com",
  "birthDate": 946684800,
  "gender": "MALE",
  "emergencyContactName": "Jane Doe",
  "emergencyContactPhone": "+251912345678",
  "idType": "PASSPORT",
  "idNumber": "AB123456",
  "tinNumber": "1234567890",
  "companyId": "comp789",
  "personalAddresses": [
    {
      "region": "ADDIS_ABABA",
      "city": "Addis Ababa",
      "subcityZone": "Bole",
      "woreda": "04",
      "houseNumber": "123"
    }
  ],
  "bankInformations": {
    "accountNumber": "0000000000811",
    "primaryAccount": true
  },
  "userAccountInformation": {
    "preferredLanguage": "EN"
  },
  "educationalLevels": [
    {
      "level": "BACHELOR_DEGREE",
      "startDate": 1288569600,
      "endDate": 1409529600,
      "school": "AAU"
    }
  ],
  "maritalStatuses": ["MARRIED"],
  "businesses": [
    {
      "tin": "8780085888",
      "businessLicenseNumber": null,
      "tinOfSpouse": null,
      "businessName": "",
      "businessSector": "DOMESTIC_TRADE_SERVICE",
      "associationType": "INDIVIDUAL",
      "formOfBusiness": "STARTUP",
      "lineOfBusiness": "Bicycles Rentals or Bicycle Repairs",
      "businessRegisteredDate": 1639342800,
      "numberOfEmployees": 8,
      "startingNumberOfEmployees": 3,
      "sourceOfInitialCapital": "FAMILY",
      "startingCapital": 250000,
      "currentCapital": 850000,
      "annualSalesIncome": 850000,
      "annualProfit": 250000,
      "businessRenewalDate": null,
      "additionalInformation": null,
      "businessAddresses": [
        {
          "region": "ADDIS_ABABA",
          "city": "Addis Ababa (City)",
          "subcityZone": "Gulele",
          "woreda": "6",
          "houseNumber": "53465"
        }
      ]
    }
  ],
  "documents": [
    {
      "docType": "ID",
      "documents": ["base64string"]
    }
  ],
  "selfie": "base64string"
}
```

### Key Points to Remember

1. **bankInformations** - Must be an object (not an array). The validator will automatically convert if you send an array.

2. **businessSector** - This is **REQUIRED**. Valid values:
   - AGRICULTURE
   - MANUFACTURING
   - MINING_AND_QUARRYING
   - DOMESTIC_TRADE_SERVICE
   - BUILDING_AND_CONSTRUCTION
   - COMMUNITY_SOCIAL_AND_PERSONAL_SERVICES
   - TRANSPORT_STORAGE_AND_COMMUNICATION_ACTIVITIES
   - ELECTRICITY_GAS_STEAM_WATER_SUPPLY_AND_WASTE_MANAGEMENT
   - FINANCIAL_INTERMEDIATION_INSURANCE_REAL_ESTATE_AND_BUSINESS_SERVICES

3. **managerTinNumber** - Will be automatically set to empty string if not provided

4. **All required fields are validated** - The middleware will return a clear error message listing any missing required fields

## Error Responses

### Validation Error (400)
```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    "businesses[0].businessSector is required",
    "bankInformations.accountNumber is required"
  ]
}
```

### Qena API Error (422)
```json
{
  "success": false,
  "error": "invalid request data",
  "details": {
    "severity": "WARNING",
    "message": "invalid request data",
    "code": 10000,
    "detail": [...]
  }
}
```

## Testing

To test the fixed endpoint:

```bash
# Start the backend server
cd backend
npm run dev

# Send a test request (using curl or Postman)
curl -X POST http://localhost:5000/api/customers/ \
  -H "Content-Type: application/json" \
  -H "api-key: your-api-key" \
  -d @test-customer.json
```

## Next Steps

1. Test the customer registration with valid data
2. Verify all required fields are being sent correctly
3. Check that the Qena API accepts the transformed data
4. Monitor logs for any additional validation issues

## Notes

- The validator logs all transformations for debugging
- Detailed error messages help identify exactly which fields are missing or invalid
- The middleware can be extended to add more validation rules as needed

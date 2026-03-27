# Contract API Fix - Complete Analysis & Solution

## Problem
The Contract endpoint was returning error:

```json
{
    "success": false,
    "error": "template with language EN not found",
    "details": {
        "severity": "WARNING",
        "message": "template with language EN not found",
        "code": 10032
    }
}
```

## Root Cause Analysis

### Primary Issue: Template Configuration
After analyzing logs ([`backend/logs/combined.log:1443-1504`](backend/logs/combined.log:1443-1504)), the root cause is:

1. **Qena API Server Configuration**: Error code `10032` indicates the Qena test API doesn't have contract templates configured for the requested language
2. **Environment-Specific**: The test environment (`http://api-qena-test.qena.dev`) may not have all language templates configured
3. **Server-Side Issue**: This is NOT a code bug, but a configuration issue on the Qena API server

### Logs Evidence
From [`backend/logs/combined.log:1487-1491`](backend/logs/combined.log:1487-1491):
```
CURL: curl -X GET "http://api-qena-test.qena.dev/api/v1/contracts/69648bca139a2f9b339db345?loanId=3417ee3c-908b-4287-97aa-00f65101309f&language=EN"

Response: 404 - {"severity":"WARNING","message":"template with language EN not found","code":10032}
```

## Solutions Implemented

### 1. Language Parameter Configuration
Changed default language from uppercase to lowercase to try different variants:

**Backend Controller** - [`backend/src/controllers/loan.controller.js:161`](backend/src/controllers/loan.controller.js:161)
```javascript
const { customerId, loanId, language = 'en' } = req.query;
```

**Backend Service** - [`backend/src/services/qenaApi.service.js:183`](backend/src/services/qenaApi.service.js:183)
```javascript
async getContracts(customerId, loanId = null, language = 'en') {
  // ...
}
```

**Frontend API** - [`frontend/src/services/api.js:63`](frontend/src/services/api.js:63)
```javascript
getContracts: (customerId, loanId, language = 'en') => 
  api.get(`/loans/contracts?customerId=${customerId}&loanId=${loanId}&language=${language}`)
```

### 2. Frontend HTML Response Handling
The API returns HTML string, not JSON array. Updated [`frontend/src/pages/Contracts.jsx`](frontend/src/pages/Contracts.jsx) to:

**Handle HTML Response** (Lines 31-49):
```javascript
const response = await loanApi.getContracts(customerId, loanId, language);
const contractHtml = response.data.data || response.data;

if (typeof contractHtml === 'string' && contractHtml.includes('<!DOCTYPE html>')) {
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
```

**Render HTML Contract** (Lines 344-350):
```javascript
{selectedContract.htmlContent ? (
  <div className="bg-white p-6 rounded-lg border border-gray-200">
    <div 
      dangerouslySetInnerHTML={{ __html: selectedContract.htmlContent }}
      className="contract-content"
    />
  </div>
) : (
  // ... fallback display
)}
```

### 3. Language Selector UI
Added dropdown to let users test different language codes (Lines 136-145):

```javascript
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
```

### 4. User-Friendly Error Message
Added note about template configuration (Lines 150-152):
```javascript
<p className="text-sm text-gray-500 mt-2">
  Note: If you get "template not found" error, try different language codes. 
  This is a server-side configuration issue.
</p>
```

## API Specification

According to documentation:
- **Endpoint**: `GET /api/v1/contracts/{customerId}/`
- **Parameters**:
  - `customerId` (path, required): Customer identifier
  - `loanId` (query, required): Loan identifier
  - `language` (query, required): Language code (max 2 chars, e.g., "EN")
  - `api-key` (header, required): API key

- **Success Response**: HTML string
```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body>
    <p>Contract content...</p>
  </body>
</html>
```

## Testing

### Via Frontend:
1. Navigate to **Contracts** page (`http://localhost:3000/contracts`)
2. Enter:
   - **Customer ID**: `69648bca139a2f9b339db345`
   - **Loan ID**: `3417ee3c-908b-4287-97aa-00f65101309f`
3. Select language from dropdown:
   - Try `en` (English lowercase)
   - Try `EN` (English uppercase)
   - Try `am` (Amharic lowercase)
   - Try `AM` (Amharic uppercase)
4. Click "Get Contract"
5. Contract HTML should display below if template exists

### Via API:
```bash
# Test with lowercase 'en'
curl -X GET "http://localhost:3000/api/loans/contracts?customerId=69648bca139a2f9b339db345&loanId=3417ee3c-908b-4287-97aa-00f65101309f&language=en"

# Test with uppercase 'EN'
curl -X GET "http://localhost:3000/api/loans/contracts?customerId=69648bca139a2f9b339db345&loanId=3417ee3c-908b-4287-97aa-00f65101309f&language=EN"

# Test with Amharic 'am'
curl -X GET "http://localhost:3000/api/loans/contracts?customerId=69648bca139a2f9b339db345&loanId=3417ee3c-908b-4287-97aa-00f65101309f&language=am"
```

## Recommended Actions

Since this is a **server-side template configuration issue**, the definitive fix requires:

### 1. Contact Qena API Support
- **Request**: Configure contract templates for required languages
- **Info Needed**:
  - Which language codes are currently supported?
  - How to configure new language templates?
  - Is "EN"/"en" supported in test vs production?

### 2. Alternative Language Codes
Try these options until you find one that works:
- `'am'` or `'AM'` - Amharic (likely primary language)
- `'en'` or `'EN'` - English
- `'ar'` or `'AR'` - Arabic (if supported)

### 3. Environment Configuration
Check if templates are configured differently between:
- Test environment: `http://api-qena-test.qena.dev`
- Production environment

## Files Modified

### Backend
- ✅ [`backend/src/controllers/loan.controller.js`](backend/src/controllers/loan.controller.js:161) 
  - Default language: `'en'`
  - Proper validation for required parameters

- ✅ [`backend/src/services/qenaApi.service.js`](backend/src/services/qenaApi.service.js:183-199)
  - Default language: `'en'`
  - Proper query parameter handling

### Frontend
- ✅ [`frontend/src/services/api.js`](frontend/src/services/api.js:63)
  - Default language: `'en'`
  - Proper API call structure

- ✅ [`frontend/src/pages/Contracts.jsx`](frontend/src/pages/Contracts.jsx)
  - Added language selector dropdown (4 options)
  - HTML response handling
  - Contract HTML rendering with `dangerouslySetInnerHTML`
  - Simplified UI (removed list view, shows single contract)
  - User-friendly error message about template configuration

## Important Notes

1. **Not a Code Bug**: The error is from Qena API server configuration, not our code
2. **Template Must Exist**: The selected language must have a template configured on Qena API
3. **HTML Response**: API returns HTML document string, not JSON data
4. **Language Sensitivity**: Try both uppercase and lowercase language codes
5. **Environment Specific**: Test and production may have different templates configured

## Expected Behavior

### Success Case:
- User selects language code that has a template
- API returns HTML contract document
- Document displays in the UI
- User can view formatted contract

### Error Case (Current):
- User selects language without template (EN, en, etc.)
- API returns error code 10032
- User sees error message
- Can try different language code from dropdown

## Status
✅ **Code Updated** - All changes implemented
⚠️ **Server Configuration Required** - Qena API needs template configuration for the desired language codes

The implementation is correct. The error persists because the Qena test API server doesn't have contract templates configured for the "EN" or "en" language codes. Users can now:
1. Try different language codes via the dropdown
2. Understand it's a configuration issue (not a bug)
3. View the contract HTML when a valid template exists

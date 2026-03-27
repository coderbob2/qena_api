const logger = require('../utils/logger');

/**
 * Validate and transform customer registration data to match Qena API requirements
 */
class CustomerValidator {
  // Enum definitions from documentation
  static VALID_ID_TYPES = ['KEBELE_ID', 'DRIVERS_LICENSE', 'PASSPORT', 'NATIONAL_ID'];
  static VALID_GENDERS = ['MALE', 'FEMALE'];
  static VALID_REGIONS = [
    'ADDIS_ABABA', 'AFAR', 'TIGRAY', 'AMHARA', 'BENISHANGUL_GUMUZ',
    'GAMBELA', 'OROMIA', 'SIDAMA', 'SOMALI', 'SNNP', 'HARAR',
    'DIRE_DAWA', 'SWEP', 'CENTRAL_ETHIOPIA'
  ];
  static VALID_PREFERRED_LANGUAGES = ['EN', 'AM'];
  static VALID_EDUCATION_LEVELS = [
    'PRIMARY', 'DIPLOMA', 'BACHELOR_DEGREE', 'MASTERS_DEGREE'
  ];
  static VALID_MARITAL_STATUSES = ['MARRIED', 'NEVER_MARRIED', 'DIVORCED', 'WIDOWED'];
  static VALID_BUSINESS_SECTORS = [
    'AGRICULTURE', 'MANUFACTURING', 'MINING_AND_QUARRYING',
    'DOMESTIC_TRADE_SERVICE', 'BUILDING_AND_CONSTRUCTION',
    'COMMUNITY_SOCIAL_AND_PERSONAL_SERVICES',
    'TRANSPORT_STORAGE_AND_COMMUNICATION_ACTIVITIES',
    'ELECTRICITY_GAS_STEAM_WATER_SUPPLY_AND_WASTE_MANAGEMENT',
    'FINANCIAL_INTERMEDIATION_INSURANCE_REAL_ESTATE_AND_BUSINESS_SERVICES'
  ];
  static VALID_ASSOCIATION_TYPES = ['GROUP', 'INDIVIDUAL'];
  static VALID_SOURCE_OF_INITIAL_CAPITAL = ['FAMILY', 'OWN', 'LOAN', 'FUND'];
  static VALID_DOCUMENT_TYPES = [
    'ID', 'TRADE_LICENCE', 'MEMORANDUM_OF_ASSOCIATION',
    'ARTICLE_OF_ASSOCIATION', 'MINUTES_OF_AUTHORIZED_PERSON', 'OTHERS'
  ];

  /**
   * Validate phone number format
   * @param {string} phone - Phone number to validate
   * @returns {boolean} - True if valid
   */
  static isValidPhoneNumber(phone) {
    if (!phone) return false;
    // Phone should start with +251, 9, or 7
    return /^(\+251|9|7)/.test(phone);
  }
  /**
   * Validate and transform customer registration data
   * @param {Object} data - Raw customer data from request
   * @returns {Object} - Transformed and validated data
   */
  validateRegistrationData(data) {
    const errors = [];
    const transformed = { ...data };

    // Validate required fields
    if (!data.phone) {
      errors.push('phone is required');
    } else if (!CustomerValidator.isValidPhoneNumber(data.phone)) {
      errors.push('phone must start with +251, 9, or 7');
    }

    if (!data.fullName) errors.push('fullName is required');
    if (!data.birthDate) errors.push('birthDate is required');
    
    if (!data.gender) {
      errors.push('gender is required');
    } else if (!CustomerValidator.VALID_GENDERS.includes(data.gender)) {
      errors.push(`gender must be one of: ${CustomerValidator.VALID_GENDERS.join(', ')}`);
    }

    if (!data.emergencyContactName) errors.push('emergencyContactName is required');
    
    if (!data.emergencyContactPhone) {
      errors.push('emergencyContactPhone is required');
    } else if (!CustomerValidator.isValidPhoneNumber(data.emergencyContactPhone)) {
      errors.push('emergencyContactPhone must start with +251, 9, or 7');
    }

    if (!data.idType) {
      errors.push('idType is required');
    } else if (!CustomerValidator.VALID_ID_TYPES.includes(data.idType)) {
      errors.push(`idType must be one of: ${CustomerValidator.VALID_ID_TYPES.join(', ')}`);
    }

    if (!data.idNumber) errors.push('idNumber is required');

    // Transform bankInformations from array to object if needed
    if (data.bankInformations) {
      if (Array.isArray(data.bankInformations)) {
        // Take the first item if it's an array
        transformed.bankInformations = data.bankInformations[0] || null;
        logger.info('Transformed bankInformations from array to object');
      }

      // Validate bankInformations structure
      if (transformed.bankInformations) {
        if (!transformed.bankInformations.accountNumber) {
          errors.push('bankInformations.accountNumber is required');
        }
        if (typeof transformed.bankInformations.primaryAccount !== 'boolean') {
          errors.push('bankInformations.primaryAccount must be a boolean');
        }
      }
    }

    // Validate and transform businesses array
    if (data.businesses && Array.isArray(data.businesses)) {
      transformed.businesses = data.businesses.map((business, index) => {
        const transformedBusiness = { ...business };

        // Ensure required fields are present
        if (!business.tin) {
          errors.push(`businesses[${index}].tin is required`);
        }
        
        // Add managerTinNumber if missing (set to empty string as per example)
        if (!transformedBusiness.managerTinNumber) {
          transformedBusiness.managerTinNumber = '';
          logger.info(`Added empty managerTinNumber to business[${index}]`);
        }

        // Add businessName if missing (set to empty string as per example)
        if (!transformedBusiness.businessName) {
          transformedBusiness.businessName = '';
        }

        // Add businessSector if missing (set default)
        if (!transformedBusiness.businessSector) {
          transformedBusiness.businessSector = 'DOMESTIC_TRADE_SERVICE';
          logger.info(`Added default businessSector to business[${index}]`);
        } else if (!CustomerValidator.VALID_BUSINESS_SECTORS.includes(business.businessSector)) {
          errors.push(`businesses[${index}].businessSector must be one of: ${CustomerValidator.VALID_BUSINESS_SECTORS.join(', ')}`);
        }

        // Validate required business fields
        if (!business.associationType) {
          errors.push(`businesses[${index}].associationType is required`);
        } else if (!CustomerValidator.VALID_ASSOCIATION_TYPES.includes(business.associationType)) {
          errors.push(`businesses[${index}].associationType must be one of: ${CustomerValidator.VALID_ASSOCIATION_TYPES.join(', ')}`);
        }
        
        if (!business.formOfBusiness) {
          errors.push(`businesses[${index}].formOfBusiness is required`);
        }
        if (!business.lineOfBusiness) {
          errors.push(`businesses[${index}].lineOfBusiness is required`);
        }
        if (business.businessRegisteredDate === undefined) {
          errors.push(`businesses[${index}].businessRegisteredDate is required`);
        }
        if (business.numberOfEmployees === undefined) {
          errors.push(`businesses[${index}].numberOfEmployees is required`);
        }
        if (business.startingNumberOfEmployees === undefined) {
          errors.push(`businesses[${index}].startingNumberOfEmployees is required`);
        }
        
        if (!business.sourceOfInitialCapital) {
          errors.push(`businesses[${index}].sourceOfInitialCapital is required`);
        } else if (!CustomerValidator.VALID_SOURCE_OF_INITIAL_CAPITAL.includes(business.sourceOfInitialCapital)) {
          errors.push(`businesses[${index}].sourceOfInitialCapital must be one of: ${CustomerValidator.VALID_SOURCE_OF_INITIAL_CAPITAL.join(', ')}`);
        }
        
        if (business.startingCapital === undefined) {
          errors.push(`businesses[${index}].startingCapital is required`);
        }
        if (business.currentCapital === undefined) {
          errors.push(`businesses[${index}].currentCapital is required`);
        }
        if (business.annualSalesIncome === undefined) {
          errors.push(`businesses[${index}].annualSalesIncome is required`);
        }
        if (business.annualProfit === undefined) {
          errors.push(`businesses[${index}].annualProfit is required`);
        }

        // Add null fields for optional business fields if not provided
        if (transformedBusiness.businessRenewalDate === undefined) {
          transformedBusiness.businessRenewalDate = null;
        }
        if (transformedBusiness.additionalInformation === undefined) {
          transformedBusiness.additionalInformation = null;
        }
        if (transformedBusiness.businessLicenseNumber === undefined) {
          transformedBusiness.businessLicenseNumber = null;
        }
        if (transformedBusiness.tinOfSpouse === undefined) {
          transformedBusiness.tinOfSpouse = null;
        }

        // Validate businessAddresses
        if (!business.businessAddresses || !Array.isArray(business.businessAddresses) || business.businessAddresses.length === 0) {
          errors.push(`businesses[${index}].businessAddresses is required and must contain at least one address`);
        } else {
          business.businessAddresses.forEach((address, addrIndex) => {
            if (!address.region) {
              errors.push(`businesses[${index}].businessAddresses[${addrIndex}].region is required`);
            } else if (!CustomerValidator.VALID_REGIONS.includes(address.region)) {
              errors.push(`businesses[${index}].businessAddresses[${addrIndex}].region must be one of valid regions`);
            }
            if (!address.city) errors.push(`businesses[${index}].businessAddresses[${addrIndex}].city is required`);
            if (!address.subcityZone) errors.push(`businesses[${index}].businessAddresses[${addrIndex}].subcityZone is required`);
            if (!address.woreda) errors.push(`businesses[${index}].businessAddresses[${addrIndex}].woreda is required`);
            if (!address.houseNumber) errors.push(`businesses[${index}].businessAddresses[${addrIndex}].houseNumber is required`);
          });
        }

        return transformedBusiness;
      });
    }

    // Validate personalAddresses - add default if missing
    if (!data.personalAddresses || !Array.isArray(data.personalAddresses) || data.personalAddresses.length === 0) {
      transformed.personalAddresses = [
        {
          region: 'ADDIS_ABABA',
          city: 'Addis Ababa',
          subcityZone: 'Bole',
          woreda: '01',
          houseNumber: '000'
        }
      ];
      logger.info('Added default personalAddresses');
    } else {
      data.personalAddresses.forEach((address, index) => {
        if (!address.region) {
          errors.push(`personalAddresses[${index}].region is required`);
        } else if (!CustomerValidator.VALID_REGIONS.includes(address.region)) {
          errors.push(`personalAddresses[${index}].region must be one of valid regions`);
        }
        if (!address.city) errors.push(`personalAddresses[${index}].city is required`);
        if (!address.subcityZone) errors.push(`personalAddresses[${index}].subcityZone is required`);
        if (!address.woreda) errors.push(`personalAddresses[${index}].woreda is required`);
        if (!address.houseNumber) errors.push(`personalAddresses[${index}].houseNumber is required`);
      });
    }

    // Validate userAccountInformation
    if (!data.userAccountInformation) {
      errors.push('userAccountInformation is required');
    } else {
      if (!data.userAccountInformation.preferredLanguage) {
        errors.push('userAccountInformation.preferredLanguage is required');
      } else if (!CustomerValidator.VALID_PREFERRED_LANGUAGES.includes(data.userAccountInformation.preferredLanguage)) {
        errors.push(`userAccountInformation.preferredLanguage must be one of: ${CustomerValidator.VALID_PREFERRED_LANGUAGES.join(', ')}`);
      }
    }

    // Validate educationalLevels
    if (!data.educationalLevels || !Array.isArray(data.educationalLevels) || data.educationalLevels.length === 0) {
      errors.push('educationalLevels is required and must contain at least one entry');
    } else {
      data.educationalLevels.forEach((edu, index) => {
        if (!edu.level) {
          errors.push(`educationalLevels[${index}].level is required`);
        } else if (!CustomerValidator.VALID_EDUCATION_LEVELS.includes(edu.level)) {
          errors.push(`educationalLevels[${index}].level must be one of: ${CustomerValidator.VALID_EDUCATION_LEVELS.join(', ')}`);
        }
        if (edu.startDate === undefined) errors.push(`educationalLevels[${index}].startDate is required`);
        if (edu.endDate === undefined) errors.push(`educationalLevels[${index}].endDate is required`);
        if (!edu.school) errors.push(`educationalLevels[${index}].school is required`);
      });
    }

    // Validate maritalStatuses
    if (!data.maritalStatuses || !Array.isArray(data.maritalStatuses) || data.maritalStatuses.length === 0) {
      errors.push('maritalStatuses is required and must contain at least one status');
    } else {
      data.maritalStatuses.forEach((status, index) => {
        if (!CustomerValidator.VALID_MARITAL_STATUSES.includes(status)) {
          errors.push(`maritalStatuses[${index}] must be one of: ${CustomerValidator.VALID_MARITAL_STATUSES.join(', ')}`);
        }
      });
    }

    // Validate documents if provided
    if (data.documents && Array.isArray(data.documents)) {
      data.documents.forEach((doc, index) => {
        if (!doc.docType) {
          errors.push(`documents[${index}].docType is required`);
        } else if (!CustomerValidator.VALID_DOCUMENT_TYPES.includes(doc.docType)) {
          errors.push(`documents[${index}].docType must be one of: ${CustomerValidator.VALID_DOCUMENT_TYPES.join(', ')}`);
        }
        if (!doc.documents || !Array.isArray(doc.documents) || doc.documents.length === 0) {
          errors.push(`documents[${index}].documents is required and must contain at least one base64 string`);
        }
      });
    }

    if (errors.length > 0) {
      const error = new Error('Validation failed');
      error.status = 400;
      error.details = errors;
      throw error;
    }

    return transformed;
  }

  /**
   * Middleware function for Express to validate customer registration
   */
  validateRegistration(req, res, next) {
    try {
      req.body = this.validateRegistrationData(req.body);
      next();
    } catch (error) {
      logger.error('Customer validation error:', error.details || error.message);
      res.status(error.status || 400).json({
        success: false,
        error: 'Validation failed',
        details: error.details || [error.message]
      });
    }
  }
}

module.exports = new CustomerValidator();

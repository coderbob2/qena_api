import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { FiUserPlus, FiSearch, FiEdit, FiUser, FiUsers, FiEye, FiFilter } from 'react-icons/fi';
import { customerApi } from '../services/api';

const CustomerManagement = () => {
  const [activeTab, setActiveTab] = useState('register');
  const [loading, setLoading] = useState(false);
  const [customerData, setCustomerData] = useState(null);
  const [customerId, setCustomerId] = useState('');
  
  // Customer list state
  const [customerList, setCustomerList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const [formData, setFormData] = useState({
    // Personal Information
    phone: '',
    fullName: '',
    email: '',
    birthDate: '',
    gender: 'MALE',
    emergencyContactName: '',
    emergencyContactPhone: '',
    idType: 'PASSPORT',
    idNumber: '',
    tinNumber: '',
    companyId: '',
    
    // Personal Address
    region: 'ADDIS_ABABA',
    city: '',
    subcityZone: '',
    woreda: '',
    houseNumber: '',
    
    // Bank Information
    accountNumber: '',
    primaryAccount: true,
    
    // User Account Information
    preferredLanguage: 'EN',
    
    // Educational Levels
    level: 'BACHELOR_DEGREE',
    startDate: '',
    endDate: '',
    school: '',
    
    // Marital Status
    maritalStatus: 'MARRIED',
    
    // Business Information
    tin: '',
    businessLicenseNumber: '',
    tinOfSpouse: '',
    businessName: '',
    managerTinNumber: '',
    businessSector: 'DOMESTIC_TRADE_SERVICE',
    associationType: 'INDIVIDUAL',
    formOfBusiness: '',
    lineOfBusiness: '',
    businessRegisteredDate: '',
    numberOfEmployees: '',
    startingNumberOfEmployees: '',
    sourceOfInitialCapital: 'FAMILY',
    startingCapital: '',
    currentCapital: '',
    annualSalesIncome: '',
    annualProfit: '',
    businessRenewalDate: '',
    additionalInformation: '',
    
    // Business Address
    businessRegion: 'ADDIS_ABABA',
    businessCity: '',
    businessSubcityZone: '',
    businessWoreda: '',
    businessHouseNumber: '',
  });

  // Enum options
  const idTypes = ['KEBELE_ID', 'DRIVERS_LICENSE', 'PASSPORT', 'NATIONAL_ID'];
  const genders = ['MALE', 'FEMALE'];
  const regions = [
    'ADDIS_ABABA', 'AFAR', 'TIGRAY', 'AMHARA', 'BENISHANGUL_GUMUZ',
    'GAMBELA', 'OROMIA', 'SIDAMA', 'SOMALI', 'SNNP', 'HARAR',
    'DIRE_DAWA', 'SWEP', 'CENTRAL_ETHIOPIA'
  ];
  const preferredLanguages = ['EN', 'AM'];
  const educationLevels = ['PRIMARY', 'DIPLOMA', 'BACHELOR_DEGREE', 'MASTERS_DEGREE'];
  const maritalStatuses = ['MARRIED', 'NEVER_MARRIED', 'DIVORCED', 'WIDOWED'];
  const businessSectors = [
    'AGRICULTURE',
    'MANUFACTURING',
    'MINING_AND_QUARRYING',
    'DOMESTIC_TRADE_SERVICE',
    'BUILDING_AND_CONSTRUCTION',
    'COMMUNITY_SOCIAL_AND_PERSONAL_SERVICES',
    'TRANSPORT_STORAGE_AND_COMMUNICATION_ACTIVITIES',
    'ELECTRICITY_GAS_STEAM_WATER_SUPPLY_AND_WASTE_MANAGEMENT',
    'FINANCIAL_INTERMEDIATION_INSURANCE_REAL_ESTATE_AND_BUSINESS_SERVICES'
  ];
  const associationTypes = ['GROUP', 'INDIVIDUAL'];
  const sourceOfInitialCapitalOptions = ['FAMILY', 'OWN', 'LOAN', 'FUND'];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleRegisterCustomer = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        phone: formData.phone,
        fullName: formData.fullName,
        email: formData.email,
        birthDate: parseInt(formData.birthDate),
        gender: formData.gender,
        emergencyContactName: formData.emergencyContactName,
        emergencyContactPhone: formData.emergencyContactPhone,
        idType: formData.idType,
        idNumber: formData.idNumber,
        tinNumber: formData.tinNumber || undefined,
        companyId: formData.companyId || undefined,
        personalAddresses: [
          {
            region: formData.region,
            city: formData.city,
            subcityZone: formData.subcityZone,
            woreda: formData.woreda,
            houseNumber: formData.houseNumber,
          },
        ],
        bankInformations: {
          accountNumber: formData.accountNumber,
          primaryAccount: formData.primaryAccount,
        },
        userAccountInformation: {
          preferredLanguage: formData.preferredLanguage,
        },
        educationalLevels: [
          {
            level: formData.level,
            startDate: parseInt(formData.startDate),
            endDate: parseInt(formData.endDate),
            school: formData.school,
          },
        ],
        maritalStatuses: [formData.maritalStatus],
        businesses: [
          {
            tin: formData.tin,
            businessLicenseNumber: formData.businessLicenseNumber || null,
            tinOfSpouse: formData.tinOfSpouse || null,
            businessName: formData.businessName || '',
            managerTinNumber: formData.managerTinNumber || '',
            businessSector: formData.businessSector,
            associationType: formData.associationType,
            formOfBusiness: formData.formOfBusiness,
            lineOfBusiness: formData.lineOfBusiness,
            businessRegisteredDate: parseInt(formData.businessRegisteredDate),
            numberOfEmployees: parseInt(formData.numberOfEmployees),
            startingNumberOfEmployees: parseInt(formData.startingNumberOfEmployees),
            sourceOfInitialCapital: formData.sourceOfInitialCapital,
            startingCapital: parseFloat(formData.startingCapital),
            currentCapital: parseFloat(formData.currentCapital),
            annualSalesIncome: parseFloat(formData.annualSalesIncome),
            annualProfit: parseFloat(formData.annualProfit),
            businessRenewalDate: formData.businessRenewalDate ? parseInt(formData.businessRenewalDate) : null,
            additionalInformation: formData.additionalInformation || null,
            businessAddresses: [
              {
                region: formData.businessRegion,
                city: formData.businessCity,
                subcityZone: formData.businessSubcityZone,
                woreda: formData.businessWoreda,
                houseNumber: formData.businessHouseNumber,
              },
            ],
          },
        ],
        documents: [],
      };

      const response = await customerApi.register(payload);
      toast.success('Customer registered successfully!');
      if (response.data.data._id) {
        setCustomerId(response.data.data._id);
        setActiveTab('view');
        // Refresh customer list if we're on the list tab
        if (activeTab === 'list') {
          loadCustomerList();
        }
      }
    } catch (error) {
      const errorDetails = error.response?.data?.details;
      if (errorDetails && Array.isArray(errorDetails)) {
        errorDetails.forEach(detail => toast.error(detail));
      } else {
        toast.error(error.response?.data?.error || error.message || 'Failed to register customer');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGetCustomer = async () => {
    if (!customerId) {
      toast.error('Please enter a customer ID');
      return;
    }
    setLoading(true);
    try {
      const response = await customerApi.get(customerId);
      setCustomerData(response.data.data);
      toast.success('Customer data retrieved successfully!');
    } catch (error) {
      toast.error(error.message || 'Failed to retrieve customer');
    } finally {
      setLoading(false);
    }
  };

  const loadCustomerList = async (search = '', page = 1) => {
    setLoading(true);
    try {
      const limit = 10;
      const offset = (page - 1) * limit;
      const response = await customerApi.getList({ search, limit, offset });
      
      const customers = response.data.data.customers;
      
      // Transform customer data to include customerId field for compatibility
      const transformedCustomers = customers.map(customer => ({
        ...customer,
        customerId: customer._id || customer.customerId,
        localId: customer._id || customer.localId,
        status: customer.userAccountInformation?.status || 'ACTIVE'
      }));
      
      if (page === 1) {
        setCustomerList(transformedCustomers);
      } else {
        setCustomerList(prev => [...prev, ...transformedCustomers]);
      }
      
      setTotalCustomers(response.data.data.total);
      setHasMore(response.data.data.hasMore);
      setCurrentPage(page);
    } catch (error) {
      toast.error(error.message || 'Failed to load customer list');
    } finally {
      setLoading(false);
    }
  };

  const handleViewCustomer = (customer) => {
    setSelectedCustomer(customer);
    setCustomerId(customer.customerId || customer._id);
    setActiveTab('view');
  };

  // Load customer list when component mounts or tab changes
  useEffect(() => {
    if (activeTab === 'list') {
      loadCustomerList(searchTerm, 1);
    }
  }, [activeTab]);

  // Search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (activeTab === 'list') {
        loadCustomerList(searchTerm, 1);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Customer Management</h1>
        <p className="text-gray-600 mt-2">Register and manage customer information</p>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('register')}
              className={`${
                activeTab === 'register'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
            >
              <FiUserPlus className="mr-2" />
              Register Customer
            </button>
            <button
              onClick={() => setActiveTab('list')}
              className={`${
                activeTab === 'list'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
            >
              <FiUsers className="mr-2" />
              Customer List ({totalCustomers})
            </button>
            <button
              onClick={() => setActiveTab('view')}
              className={`${
                activeTab === 'view'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
            >
              <FiSearch className="mr-2" />
              View Customer
            </button>
          </nav>
        </div>

        <div className="mt-6">
          {activeTab === 'register' && (
            <form onSubmit={handleRegisterCustomer} className="space-y-8">
              {/* Personal Information */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Phone Number * <span className="text-xs text-gray-500">(+251, 9, or 7)</span></label>
                    <input
                      type="text"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="+251912345678"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Full Name *</label>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Email</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="john.doe@example.com"
                    />
                  </div>
                  <div>
                    <label className="label">Birth Date * <span className="text-xs text-gray-500">(Unix timestamp)</span></label>
                    <input
                      type="number"
                      name="birthDate"
                      value={formData.birthDate}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="946684800"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Gender *</label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    >
                      {genders.map(g => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">ID Type *</label>
                    <select
                      name="idType"
                      value={formData.idType}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    >
                      {idTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">ID Number *</label>
                    <input
                      type="text"
                      name="idNumber"
                      value={formData.idNumber}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="AB123456"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">TIN Number</label>
                    <input
                      type="text"
                      name="tinNumber"
                      value={formData.tinNumber}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="1234567890"
                    />
                  </div>
                  <div>
                    <label className="label">Company ID</label>
                    <input
                      type="text"
                      name="companyId"
                      value={formData.companyId}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="comp789"
                    />
                  </div>
                  <div>
                    <label className="label">Emergency Contact Name *</label>
                    <input
                      type="text"
                      name="emergencyContactName"
                      value={formData.emergencyContactName}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="Jane Doe"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Emergency Contact Phone *</label>
                    <input
                      type="text"
                      name="emergencyContactPhone"
                      value={formData.emergencyContactPhone}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="+251912345678"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Personal Address */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Address</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Region *</label>
                    <select
                      name="region"
                      value={formData.region}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    >
                      {regions.map(r => (
                        <option key={r} value={r}>{r.replace(/_/g, ' ')}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">City *</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="Addis Ababa"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Subcity/Zone *</label>
                    <input
                      type="text"
                      name="subcityZone"
                      value={formData.subcityZone}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="Bole"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Woreda *</label>
                    <input
                      type="text"
                      name="woreda"
                      value={formData.woreda}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="04"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">House Number *</label>
                    <input
                      type="text"
                      name="houseNumber"
                      value={formData.houseNumber}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="123"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Bank Information */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Bank Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Account Number *</label>
                    <input
                      type="text"
                      name="accountNumber"
                      value={formData.accountNumber}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="1234567890"
                      required
                    />
                  </div>
                  <div className="flex items-center pt-6">
                    <input
                      type="checkbox"
                      name="primaryAccount"
                      checked={formData.primaryAccount}
                      onChange={handleInputChange}
                      className="mr-2"
                    />
                    <label className="text-sm text-gray-700">Primary Account</label>
                  </div>
                </div>
              </div>

              {/* User Account Information */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">User Account Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Preferred Language *</label>
                    <select
                      name="preferredLanguage"
                      value={formData.preferredLanguage}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    >
                      {preferredLanguages.map(lang => (
                        <option key={lang} value={lang}>{lang}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Educational Information */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Educational Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Education Level *</label>
                    <select
                      name="level"
                      value={formData.level}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    >
                      {educationLevels.map(level => (
                        <option key={level} value={level}>{level.replace(/_/g, ' ')}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">School *</label>
                    <input
                      type="text"
                      name="school"
                      value={formData.school}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="AAU"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Start Date * <span className="text-xs text-gray-500">(Unix timestamp)</span></label>
                    <input
                      type="number"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="1288569600"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">End Date * <span className="text-xs text-gray-500">(Unix timestamp)</span></label>
                    <input
                      type="number"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="1409529600"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Marital Status */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Marital Status</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Marital Status *</label>
                    <select
                      name="maritalStatus"
                      value={formData.maritalStatus}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    >
                      {maritalStatuses.map(status => (
                        <option key={status} value={status}>{status.replace(/_/g, ' ')}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Business Information */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Business Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Business TIN *</label>
                    <input
                      type="text"
                      name="tin"
                      value={formData.tin}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="8780085888"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Business Name</label>
                    <input
                      type="text"
                      name="businessName"
                      value={formData.businessName}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="My Business"
                    />
                  </div>
                  <div>
                    <label className="label">Business License Number</label>
                    <input
                      type="text"
                      name="businessLicenseNumber"
                      value={formData.businessLicenseNumber}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="BL123456"
                    />
                  </div>
                  <div>
                    <label className="label">Manager TIN Number</label>
                    <input
                      type="text"
                      name="managerTinNumber"
                      value={formData.managerTinNumber}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="1234567890"
                    />
                  </div>
                  <div>
                    <label className="label">TIN of Spouse</label>
                    <input
                      type="text"
                      name="tinOfSpouse"
                      value={formData.tinOfSpouse}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="0987654321"
                    />
                  </div>
                  <div>
                    <label className="label">Business Sector *</label>
                    <select
                      name="businessSector"
                      value={formData.businessSector}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    >
                      {businessSectors.map(sector => (
                        <option key={sector} value={sector}>{sector.replace(/_/g, ' ')}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Association Type *</label>
                    <select
                      name="associationType"
                      value={formData.associationType}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    >
                      {associationTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Form of Business *</label>
                    <input
                      type="text"
                      name="formOfBusiness"
                      value={formData.formOfBusiness}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="STARTUP"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Line of Business *</label>
                    <input
                      type="text"
                      name="lineOfBusiness"
                      value={formData.lineOfBusiness}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="Bicycles Rentals or Bicycle Repairs"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Business Registered Date * <span className="text-xs text-gray-500">(Unix timestamp)</span></label>
                    <input
                      type="number"
                      name="businessRegisteredDate"
                      value={formData.businessRegisteredDate}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="163934 2800"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Number of Employees *</label>
                    <input
                      type="number"
                      name="numberOfEmployees"
                      value={formData.numberOfEmployees}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="8"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Starting Number of Employees *</label>
                    <input
                      type="number"
                      name="startingNumberOfEmployees"
                      value={formData.startingNumberOfEmployees}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="3"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Source of Initial Capital *</label>
                    <select
                      name="sourceOfInitialCapital"
                      value={formData.sourceOfInitialCapital}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    >
                      {sourceOfInitialCapitalOptions.map(source => (
                        <option key={source} value={source}>{source}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Starting Capital *</label>
                    <input
                      type="number"
                      name="startingCapital"
                      value={formData.startingCapital}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="250000"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Current Capital *</label>
                    <input
                      type="number"
                      name="currentCapital"
                      value={formData.currentCapital}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="850000"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Annual Sales Income *</label>
                    <input
                      type="number"
                      name="annualSalesIncome"
                      value={formData.annualSalesIncome}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="850000"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Annual Profit *</label>
                    <input
                      type="number"
                      name="annualProfit"
                      value={formData.annualProfit}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="250000"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Business Renewal Date <span className="text-xs text-gray-500">(Unix timestamp)</span></label>
                    <input
                      type="number"
                      name="businessRenewalDate"
                      value={formData.businessRenewalDate}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="Optional"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="label">Additional Information</label>
                    <textarea
                      name="additionalInformation"
                      value={formData.additionalInformation}
                      onChange={handleInputChange}
                      className="input-field"
                      rows="3"
                      placeholder="Any additional business information"
                    />
                  </div>
                </div>
              </div>

              {/* Business Address */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Business Address</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Region *</label>
                    <select
                      name="businessRegion"
                      value={formData.businessRegion}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    >
                      {regions.map(r => (
                        <option key={r} value={r}>{r.replace(/_/g, ' ')}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">City *</label>
                    <input
                      type="text"
                      name="businessCity"
                      value={formData.businessCity}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="Addis Ababa (City)"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Subcity/Zone *</label>
                    <input
                      type="text"
                      name="businessSubcityZone"
                      value={formData.businessSubcityZone}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="Gulele"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Woreda *</label>
                    <input
                      type="text"
                      name="businessWoreda"
                      value={formData.businessWoreda}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="6"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">House Number *</label>
                    <input
                      type="text"
                      name="businessHouseNumber"
                      value={formData.businessHouseNumber}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="53465"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setFormData({
                    phone: '', fullName: '', email: '', birthDate: '', gender: 'MALE',
                    emergencyContactName: '', emergencyContactPhone: '', idType: 'PASSPORT',
                    idNumber: '', tinNumber: '', companyId: '', region: 'ADDIS_ABABA',
                    city: '', subcityZone: '', woreda: '', houseNumber: '',
                    accountNumber: '', primaryAccount: true, preferredLanguage: 'EN',
                    level: 'BACHELOR_DEGREE', startDate: '', endDate: '', school: '',
                    maritalStatus: 'MARRIED', tin: '', businessLicenseNumber: '',
                    tinOfSpouse: '', businessName: '', managerTinNumber: '',
                    businessSector: 'DOMESTIC_TRADE_SERVICE', associationType: 'INDIVIDUAL',
                    formOfBusiness: '', lineOfBusiness: '', businessRegisteredDate: '',
                    numberOfEmployees: '', startingNumberOfEmployees: '',
                    sourceOfInitialCapital: 'FAMILY', startingCapital: '', currentCapital: '',
                    annualSalesIncome: '', annualProfit: '', businessRenewalDate: '',
                    additionalInformation: '', businessRegion: 'ADDIS_ABABA',
                    businessCity: '', businessSubcityZone: '', businessWoreda: '',
                    businessHouseNumber: ''
                  })}
                >
                  Reset
                </button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'Registering...' : 'Register Customer'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'list' && (
            <div className="space-y-6">
              {/* Search and Filter */}
              <div className="flex space-x-4">
                <div className="flex-1">
                  <div className="relative">
                    <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Search customers by name, phone, email, or ID..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="input-field pl-10"
                    />
                  </div>
                </div>
                <button
                  onClick={() => loadCustomerList(searchTerm, 1)}
                  className="btn-primary"
                  disabled={loading}
                >
                  <FiFilter className="mr-2" />
                  Refresh
                </button>
              </div>

              {/* Customer List */}
              {loading && customerList.length === 0 ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                </div>
              ) : customerList.length === 0 ? (
                <div className="text-center py-8">
                  <FiUsers className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No customers found</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {searchTerm ? 'Try adjusting your search terms' : 'Get started by registering a new customer'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {customerList.map((customer) => (
                    <div key={customer._id || customer.localId} className="card bg-gray-50 hover:bg-gray-100 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <FiUser className="w-10 h-10 text-primary-600 mr-4" />
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">{customer.fullName}</h3>
                            <p className="text-sm text-gray-600">{customer._id || customer.customerId}</p>
                            <div className="flex items-center space-x-4 mt-1">
                              <span className="text-sm text-gray-500">{customer.phone}</span>
                              <span className="text-sm text-gray-500">{customer.email}</span>
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                {customer.status || 'ACTIVE'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleViewCustomer(customer)}
                            className="btn-secondary text-sm"
                          >
                            <FiEye className="mr-1" />
                            View
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Load More Button */}
                  {hasMore && (
                    <div className="text-center">
                      <button
                        onClick={() => loadCustomerList(searchTerm, currentPage + 1)}
                        className="btn-primary"
                        disabled={loading}
                      >
                        {loading ? 'Loading...' : 'Load More'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'view' && (
            <div className="space-y-6">
              <div className="flex space-x-4">
                <input
                  type="text"
                  placeholder="Enter Customer ID"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="input-field flex-1"
                />
                <button onClick={handleGetCustomer} className="btn-primary" disabled={loading}>
                  {loading ? 'Loading...' : 'Search'}
                </button>
              </div>

              {customerData && (
                <div className="card bg-gray-50">
                  <div className="flex items-center mb-4">
                    <FiUser className="w-8 h-8 text-primary-600 mr-3" />
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">{customerData.fullName}</h3>
                      <p className="text-sm text-gray-600">{customerData.customerId || customerData._id}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Phone</p>
                      <p className="text-gray-900">{customerData.phone}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Email</p>
                      <p className="text-gray-900">{customerData.email}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Gender</p>
                      <p className="text-gray-900">{customerData.gender}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Status</p>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {customerData.userAccountInformation?.status || 'Active'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerManagement;

import React, { useState, useEffect } from 'react';
import { FiUsers, FiDollarSign, FiFileText, FiTrendingUp } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [stats] = useState({
    totalCustomers: 0,
    activeLoans: 0,
    totalContracts: 0,
    totalDisbursed: 0,
  });

  const quickActions = [
    {
      title: 'Register Customer',
      description: 'Add a new customer to the system',
      link: '/customers',
      icon: FiUsers,
      color: 'bg-blue-500',
    },
    {
      title: 'Request Loan Offer',
      description: 'Request a new loan offer for a customer',
      link: '/loans',
      icon: FiDollarSign,
      color: 'bg-green-500',
    },
    {
      title: 'View Contracts',
      description: 'Manage and view loan contracts',
      link: '/contracts',
      icon: FiFileText,
      color: 'bg-purple-500',
    },
    {
      title: 'Process Repayment',
      description: 'Record loan repayments',
      link: '/repayments',
      icon: FiTrendingUp,
      color: 'bg-orange-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome to Qena Banking Portal</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Customers</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">{stats.totalCustomers}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <FiUsers className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Loans</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">{stats.activeLoans}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <FiDollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Contracts</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">{stats.totalContracts}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <FiFileText className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Disbursed</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">ETB {stats.totalDisbursed.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <FiTrendingUp className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.title}
                to={action.link}
                className="card hover:shadow-lg transition-shadow cursor-pointer"
              >
                <div className={`${action.color} p-3 rounded-lg inline-block mb-4`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{action.title}</h3>
                <p className="text-sm text-gray-600">{action.description}</p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Account Information */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Test Account Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-sm font-medium text-gray-600">Account Number</p>
            <p className="text-lg font-semibold text-gray-900 mt-1">0000000000755</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Phone Number</p>
            <p className="text-lg font-semibold text-gray-900 mt-1">+251925287357</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Full Name</p>
            <p className="text-lg font-semibold text-gray-900 mt-1">Kibru Demeke</p>
          </div>
        </div>
      </div>

      {/* API Status */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-900 mb-4">API Status</h2>
        <div className="flex items-center space-x-3">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <div>
            <p className="text-sm font-medium text-gray-900">Connected to Qena API</p>
            <p className="text-xs text-gray-600">Base URL: http://api-qena-test.qena.dev</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
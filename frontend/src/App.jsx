import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import CustomerManagement from './pages/CustomerManagement';
import LoanManagement from './pages/LoanManagement';
import Contracts from './pages/Contracts';
import Repayments from './pages/Repayments';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/customers" element={<CustomerManagement />} />
        <Route path="/loans" element={<LoanManagement />} />
        <Route path="/contracts" element={<Contracts />} />
        <Route path="/repayments" element={<Repayments />} />
      </Routes>
    </Layout>
  );
}

export default App;

import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import Layout from './components/Layout';
import Dashboard from './modules/crm/pages/Dashboard';
import CustomerMaster from './modules/crm/pages/CustomerMaster';
import ProductAsset from './modules/crm/pages/ProductAsset';
import ComplaintLog from './modules/crm/pages/ComplaintLog';
import ComplaintList from './modules/crm/pages/ComplaintList';
import CustomerHistory from './modules/crm/pages/CustomerHistory';
import TechnicianPortal from './modules/crm/pages/TechnicianPortal';
import AdminDashboard from './modules/crm/pages/AdminDashboard';

const App: React.FC = () => {
  return (
    <DataProvider>
      <Router>
        <Routes>
          {/* Admin Dashboard is a full-page layout, no wrapper needed */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="*" element={
            <Layout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/customers" element={<CustomerMaster />} />
                <Route path="/products" element={<ProductAsset />} />
                <Route path="/log" element={<ComplaintLog />} />
                <Route path="/list" element={<ComplaintList />} />
                <Route path="/customer/:id" element={<CustomerHistory />} />
                <Route path="/technician" element={<TechnicianPortal />} />
              </Routes>
            </Layout>
          } />
        </Routes>
      </Router>
    </DataProvider>
  );
};

export default App;

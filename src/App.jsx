import { useState, useEffect } from 'react';
import './App.css';
import LandingPage from './pages/LandingPage';
import ClientAuth from './pages/ClientAuth';
import ClientDashboard from './pages/ClientDashboard';
import PilotDashboard from './pages/PilotDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ServiceSelection from './pages/ServiceSelection';
import Payment from './pages/Payment';
import NotFound from './pages/NotFound';
import { seedAdmin } from './lib/api';

export default function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [userType, setUserType] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  // Seed default admin and load saved state on mount
  useEffect(() => {
    seedAdmin();
    const saved = localStorage.getItem('piloter_app_state');
    if (saved) {
      const state = JSON.parse(saved);
      setCurrentPage(state.currentPage);
      setUserType(state.userType);
      setCurrentUser(state.currentUser);
    }
  }, []);

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('piloter_app_state', JSON.stringify({
      currentPage,
      userType,
      currentUser,
    }));
  }, [currentPage, userType, currentUser]);

  const handleLogout = () => {
    setCurrentPage('landing');
    setUserType(null);
    setCurrentUser(null);
  };

  const handleClientLogin = (clientData) => {
    setUserType('client');
    setCurrentUser(clientData);
    setCurrentPage('client-dashboard');
  };

  const handlePilotLogin = (pilotData) => {
    setUserType('pilot');
    setCurrentUser(pilotData);
    setCurrentPage('pilot-dashboard');
  };

  const handleAdminLogin = (adminData) => {
    setUserType('admin');
    setCurrentUser(adminData);
    setCurrentPage('admin-dashboard');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'landing':
        return <LandingPage onNavigate={setCurrentPage} />;
      case 'client-login':
        return <ClientAuth key="client-login" initialMode="login" onLogin={handleClientLogin} onNavigate={setCurrentPage} />;
      case 'client-register':
        return <ClientAuth key="client-register" initialMode="register" onLogin={handleClientLogin} onNavigate={setCurrentPage} />;
      case 'pilot-login':
        return <PilotDashboard onLogin={handlePilotLogin} onNavigate={setCurrentPage} />;
      case 'admin-login':
        return <AdminDashboard onLogin={handleAdminLogin} onNavigate={setCurrentPage} />;
      case 'service-selection':
        return <ServiceSelection onNavigate={setCurrentPage} />;
      case 'payment':
        return <Payment onNavigate={setCurrentPage} />;
      case 'client-dashboard':
        return <ClientDashboard onLogout={handleLogout} onNavigate={setCurrentPage} currentUser={currentUser} />;
      case 'pilot-dashboard':
        return <PilotDashboard onLogout={handleLogout} onNavigate={setCurrentPage} currentUser={currentUser} />;
      case 'admin-dashboard':
        return <AdminDashboard onLogout={handleLogout} onNavigate={setCurrentPage} currentUser={currentUser} />;
      default:
        return <NotFound onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {renderPage()}
    </div>
  );
}

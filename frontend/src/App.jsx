import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './utils/auth';
import theme from './styles/theme';

// Components
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';

// Pages
import Home from './pages/Home';
import Astrologers from './pages/Astrologers';

import Chat from './pages/Chat';
import Kundli from './pages/Kundali';
import Profile from './pages/Profile';
import Login from './pages/Login';
import ForgotPassword from './pages/forgotPage';

// Private Route Component
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider theme={theme}>
        <AuthProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1b1916',
                color: '#f5efe6',
                border: '1px solid rgba(200, 162, 95, 0.3)',
                fontSize: '13px',
              },
            }}
          />
          <Router>
            <div className="app-container bg-[#0d0c0b]">
              <Navbar />
              <main className="main-content">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/astrologers" element={<Astrologers />} />
                  <Route path="/chat" element={<PrivateRoute><Chat /></PrivateRoute>} />
                  <Route path="/chat/:chatId" element={<PrivateRoute><Chat /></PrivateRoute>} />
                  <Route path="/kundli" element={<PrivateRoute><Kundli /></PrivateRoute>} />
                  <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, X, User, MessageSquare, Home, Users, Calendar, LogOut, UserCircle } from 'lucide-react';
import { useAuth } from '../../utils/auth';
import styled from 'styled-components';

const NavContainer = styled.nav`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 2000;
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  background: rgba(20, 20, 35, 0.55);
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.35);
  transform: translateZ(0);
`;

// 3D logo container
const Logo3D = styled(motion.div)`
  width: 55px;
  height: 55px;
  border-radius: 50%;
  background: linear-gradient(135deg, #fd8d00, #ffb444);
  display: flex;
  justify-content: center;
  align-items: center;
  box-shadow: 
    0 8px 20px rgba(253, 141, 0, 0.5),
    inset 0 0 12px rgba(255,255,255,0.4);
  transform-style: preserve-3d;
`;

const NavLink = styled(motion.div)`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 18px;
  border-radius: 10px;
  color: #d1d5db;
  cursor: pointer;
  font-weight: 500;
  transition: 0.25s ease;

  &:hover {
    color: #ffb444;
    transform: translateY(-3px);
  }
`;

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <NavContainer>
      <div className="container mx-auto px-4">
        
        <div className="flex items-center justify-between h-20">
          
          {/* 3D LOGO */}
          <Link to="/" className="flex items-center space-x-3">
            <Logo3D
              whileHover={{
                rotateX: 15,
                rotateY: -15,
                scale: 1.12,
              }}
              transition={{ type: "spring", stiffness: 150 }}
            >
              <span className="text-white text-2xl font-bold">✦</span>
            </Logo3D>

            <motion.div
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 120 }}
            >
              <h1 className="text-2xl font-extrabold bg-gradient-to-r from-orange-400 to-yellow-300 text-transparent bg-clip-text">
               VedaVerse
              </h1>
              <p className="text-xs text-gray-400">Future • Energy • Alignment</p>
            </motion.div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/"><NavLink whileHover={{  }}>Home</NavLink></Link>
            <Link to="/astrologers"><NavLink whileHover={{  }}>Astrologers</NavLink></Link>
            <Link to="/kundli"><NavLink whileHover={{  }}> Kundli</NavLink></Link>
            {user && <Link to="/chat"><NavLink whileHover={{  }}>Chat</NavLink></Link>}
          </div>

          {/* User Section */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                {/* User Badge 3D - Now clickable to Profile */}
                <Link to="/profile">
                  <motion.div 
                    className="flex items-center px-4 py-2 rounded-xl  cursor-pointer"
              
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-yellow-400 flex items-center justify-center shadow-lg">
                      <User className="text-white" size={20}/>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-white font-semibold">{user.name}</p>
                      <p className="text-xs text-gray-300">₹ {user.wallet}</p>
                    </div>
                  </motion.div>
                </Link>

                {/* Logout Button */}
                <motion.button
                  onClick={handleLogout}
                  className="px-5 py-2 rounded-xl text-white font-semibold  flex items-center gap-2"
                
                >
                  <LogOut size={17}/> Logout
                </motion.button>
              </>
            ) : (
              <Link to="/login">
                <motion.button
                  className="px-6 py-2 text-yellow-400 font-bold rounded-full border-2 border-yellow-400 shadow-lg"
                  whileHover={{ scale: 1.08 }}
                >
                  Sign In
                </motion.button>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-gray-300"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }} 
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden py-4 space-y-4"
          >
            <Link to="/"><NavLink> <Home size={18}/> Home</NavLink></Link>
            <Link to="/astrologers"><NavLink> <Users size={18}/> Astrologers</NavLink></Link>
            <Link to="/kundli"><NavLink> <Calendar size={18}/> Kundli</NavLink></Link>
            {user && <Link to="/chat"><NavLink> <MessageSquare size={18}/> Chat</NavLink></Link>}
            
            {/* Add Profile Link in Mobile Menu */}
            {user && (
              <Link to="/profile">
                <NavLink>
                  <User size={18}/>
                  Profile
                </NavLink>
              </Link>
            )}

            {!user ? (
              <Link to="/login">
                <motion.button
                  className="w-full py-3 bg-gradient-to-r from-orange-500 to-yellow-500 text-white font-bold rounded-lg shadow-lg"
                  whileHover={{ scale: 1.02 }}
                >
                  Sign In
                </motion.button>
              </Link>
            ) : (
              <div className="space-y-3">
                {/* User Info in Mobile Menu */}
                <div className="flex items-center gap-3 p-4 bg-gray-800 rounded-xl">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-yellow-400 flex items-center justify-center shadow-lg">
                    <User className="text-white" size={22}/>
                  </div>
                  <div>
                    <p className="text-white font-semibold">{user.name}</p>
                    <p className="text-gray-300 text-sm">₹ {user.wallet}</p>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="w-full py-3 text-white rounded-lg shadow-lg font-medium"
                >
                  Logout
                </button>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </NavContainer>
  );
};

export default Navbar;
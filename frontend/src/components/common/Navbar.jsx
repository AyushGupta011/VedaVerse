import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, LogOut, Wallet, Compass, MessageSquare, Users, Home, User } from 'lucide-react';
import { useAuth } from '../../utils/auth';

const BrandMark = () => (
  <div className="w-8 h-8 rounded-lg bg-[#1b1916] border border-[rgba(200,162,95,0.4)] flex items-center justify-center shrink-0">
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#d4b06c"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8.5" strokeOpacity="0.55" />
      <polygon points="12,5 19,12 12,19 5,12" strokeOpacity="0.7" />
      <circle cx="12" cy="12" r="1.8" fill="#d4b06c" stroke="none" />
    </svg>
  </div>
);

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    setIsMenuOpen(false);
    logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Overview', to: '/', icon: Home },
    { label: 'Astrologers', to: '/astrologers', icon: Users },
    { label: 'Kundli', to: '/kundli', icon: Compass },
    ...(user ? [{ label: 'Messages', to: '/chat', icon: MessageSquare }] : []),
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-[2000] h-16 bg-[#0d0c0b]/85 backdrop-blur-md border-b border-[rgba(237,227,206,0.09)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <BrandMark />
          <div className="leading-none">
            <span className="vv-serif text-[22px] font-medium text-[#f5efe6] tracking-wide">
              VedaVerse
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
          {navItems.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative px-3.5 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                  active
                    ? 'text-[#f5efe6] bg-[#1b1916] border border-[rgba(237,227,206,0.1)]'
                    : 'text-[#b7aea0] hover:text-[#f5efe6] hover:bg-[#141210] border border-transparent'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop User Controls */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          {user ? (
            <>
              <Link
                to="/profile"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[rgba(200,162,95,0.28)] bg-[rgba(200,162,95,0.08)] hover:bg-[rgba(200,162,95,0.14)] transition-colors text-xs font-medium text-[#d9b878] vv-mono"
                title="Wallet balance"
              >
                <Wallet className="w-3.5 h-3.5" />
                <span>₹{typeof user.wallet === 'number' ? user.wallet.toLocaleString('en-IN') : '0'}</span>
              </Link>

              <Link
                to="/profile"
                className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-lg border border-transparent hover:border-[rgba(237,227,206,0.1)] hover:bg-[#141210] transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-[#23201c] border border-[rgba(200,162,95,0.35)] text-[#d9b878] text-xs font-semibold flex items-center justify-center">
                  {user.name ? user.name.charAt(0).toUpperCase() : <User className="w-3.5 h-3.5" />}
                </div>
                <span className="text-[13px] font-medium text-[#f5efe6] max-w-[120px] truncate">
                  {user.name}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="p-2 rounded-lg text-[#7d7468] hover:text-[#f5efe6] hover:bg-[#1b1916] transition-colors cursor-pointer"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3.5 py-2 text-[13px] font-medium text-[#b7aea0] hover:text-[#f5efe6] transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/astrologers"
                className="vv-btn-gold px-4 py-2 rounded-lg text-[13px]"
              >
                Get started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="md:hidden p-2 rounded-lg text-[#b7aea0] hover:text-[#f5efe6] hover:bg-[#1b1916] transition-colors cursor-pointer"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="md:hidden bg-[#141210] border-b border-[rgba(237,227,206,0.1)] px-4 py-4 space-y-1 shadow-2xl"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active ? 'bg-[#1b1916] text-[#d9b878]' : 'text-[#b7aea0] hover:bg-[#1b1916]/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}

            {user ? (
              <div className="pt-3 mt-3 border-t border-[rgba(237,227,206,0.09)] space-y-2">
                <Link
                  to="/profile"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-[#1b1916] border border-[rgba(237,227,206,0.09)]"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#23201c] border border-[rgba(200,162,95,0.35)] text-[#d9b878] text-xs font-semibold flex items-center justify-center">
                      {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <span className="text-sm font-medium text-[#f5efe6]">{user.name}</span>
                  </div>
                  <span className="vv-mono text-xs text-[#d9b878]">
                    ₹{typeof user.wallet === 'number' ? user.wallet.toLocaleString('en-IN') : '0'}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg vv-btn-ghost text-sm font-medium cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </div>
            ) : (
              <div className="pt-3 mt-3 border-t border-[rgba(237,227,206,0.09)] grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="py-2.5 text-center rounded-lg vv-btn-ghost text-sm font-medium"
                >
                  Sign in
                </Link>
                <Link
                  to="/astrologers"
                  onClick={() => setIsMenuOpen(false)}
                  className="py-2.5 text-center rounded-lg vv-btn-gold text-sm"
                >
                  Get started
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;

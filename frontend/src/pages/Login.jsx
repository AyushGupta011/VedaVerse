import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, Phone, Eye, EyeOff, Loader2, ChevronLeft } from 'lucide-react';
import { useAuth } from '../utils/auth.jsx';
import { AstrolabeDial } from '../components/astrology/CelestialArt';
import { ATELIER_EASE, RevealText } from '../components/common/MotionPrimitives';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });
  const [errors, setErrors] = useState({});

  const { login, register, googleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';
  const googleWrapRef = useRef(null);
  const googleBtnRef = useRef(null);
  const googleInitializedRef = useRef(false);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!isLogin) {
      if (!formData.name) {
        newErrors.name = 'Name is required';
      }

      if (!formData.phone) {
        newErrors.phone = 'Phone number is required';
      } else if (!/^\d{10}$/.test(formData.phone)) {
        newErrors.phone = 'Phone number must be 10 digits';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
    if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) return;

    let resizeTimer;
    let pollTimer;
    let lastRenderedWidth = 0;

    const renderGoogleButton = () => {
      const btnEl = googleBtnRef.current;
      const wrapEl = googleWrapRef.current;
      if (!window.google?.accounts?.id || !btnEl || !wrapEl) return false;

      if (!googleInitializedRef.current) {
        window.google.accounts.id.initialize({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
          callback: async (response) => {
            const result = await googleLogin(response.credential);
            if (result.success) navigate(from, { replace: true });
          },
        });
        googleInitializedRef.current = true;
      }

      const availableWidth = Math.floor(wrapEl.clientWidth || 280);
      const clampedWidth = Math.max(200, Math.min(availableWidth, 360));
      if (clampedWidth === lastRenderedWidth && btnEl.childElementCount > 0) return true;
      lastRenderedWidth = clampedWidth;

      btnEl.innerHTML = '';
      window.google.accounts.id.renderButton(btnEl, {
        theme: 'filled_black',
        size: 'large',
        text: 'continue_with',
        width: clampedWidth,
        shape: 'pill',
        logo_alignment: 'left',
      });
      return true;
    };

    if (!renderGoogleButton()) {
      let attempts = 0;
      pollTimer = setInterval(() => {
        attempts += 1;
        if (renderGoogleButton() || attempts >= 20) {
          clearInterval(pollTimer);
        }
      }, 250);
    }

    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(renderGoogleButton, 180);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(resizeTimer);
      clearInterval(pollTimer);
      window.removeEventListener('resize', handleResize);
    };
  }, [googleLogin, navigate, from]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});

    try {
      const result = isLogin
        ? await login(formData.email, formData.password)
        : await register(formData.name, formData.email, formData.password, formData.phone);

      if (result.success) {
        navigate(from, { replace: true });
      } else {
        setErrors({ submit: result.error });
      }
    } catch {
      setErrors({ submit: 'An unexpected error occurred. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleAuthMode = () => {
    setIsLogin((prev) => !prev);
    setFormData({ name: '', email: '', password: '', phone: '' });
    setErrors({});
  };

  const inputBase =
    'w-full px-3.5 py-2.5 bg-[#1b1916] border rounded-lg text-sm text-[#f5efe6] placeholder:text-[#7d7468] focus:outline-none transition-colors';

  return (
    <div className="vv-page min-h-screen pt-16 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#b7aea0] hover:text-[#f5efe6] transition-colors mb-8"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to overview
        </Link>

        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Editorial Showcase */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: ATELIER_EASE }}
            className="hidden lg:flex lg:col-span-6 vv-panel rounded-2xl p-8 flex-col justify-between relative overflow-hidden"
          >
            <div className="relative z-10">
              <p className="vv-mono text-[10px] uppercase tracking-[0.16em] text-[#c8a25f] mb-2">
                VedaVerse Atelier
              </p>
              <h2 className="vv-serif text-4xl font-normal text-[#f5efe6] leading-[1.1]">
                Your chart, your transcripts,{' '}
                <span className="italic text-[#d4b06c]">always private.</span>
              </h2>
            </div>

            <div className="my-6 max-w-[300px] mx-auto w-full">
              <AstrolabeDial />
            </div>

            <div className="relative z-10 grid grid-cols-3 gap-4 pt-6 border-t border-[rgba(237,227,206,0.08)]">
              {[
                { value: '12', label: 'Houses mapped' },
                { value: '24/7', label: 'Live access' },
                { value: 'VOICE', label: 'Audio replies' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="vv-mono text-base font-medium text-[#d9b878]">{stat.value}</p>
                  <p className="text-[11px] text-[#7d7468] mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Auth Form */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: ATELIER_EASE }}
            className="lg:col-span-6 flex flex-col"
          >
            <div className="vv-panel rounded-2xl p-5 sm:p-9 flex-1 flex flex-col justify-center">
              {/* Mode Switcher */}
              <div className="grid grid-cols-2 p-1 rounded-lg bg-[#110f0d] border border-[rgba(237,227,206,0.08)] mb-7">
                {[
                  { label: 'Sign in', active: isLogin, target: true },
                  { label: 'Create account', active: !isLogin, target: false },
                ].map((tab) => (
                  <button
                    key={tab.label}
                    type="button"
                    onClick={() => isLogin !== tab.target && toggleAuthMode()}
                    className={`relative py-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                      tab.active ? 'text-[#120f0a]' : 'text-[#b7aea0] hover:text-[#f5efe6]'
                    }`}
                  >
                    {tab.active && (
                      <motion.span
                        layoutId="authModeSwitch"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 bg-[#d4b06c] rounded-md"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                ))}
              </div>

              <div className="mb-7">
                <h1 className="vv-serif text-3xl sm:text-4xl font-normal text-[#f5efe6] mb-1.5">
                  <RevealText key={isLogin ? 'login-h' : 'reg-h'}>
                    {isLogin ? 'Welcome back' : 'Create your account'}
                  </RevealText>
                </h1>
                <p className="text-sm text-[#b7aea0]">
                  {isLogin
                    ? 'Sign in to access your Kundli and consultation history.'
                    : 'Save your birth details and begin private text & voice readings.'}
                </p>
              </div>

              {errors.submit && (
                <div className="mb-5 px-4 py-3 bg-rose-500/10 border border-rose-500/30 rounded-lg">
                  <p className="text-rose-300 text-xs">{errors.submit}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <AnimatePresence initial={false}>
                  {!isLogin && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <label className="flex items-center gap-1.5 text-xs text-[#b7aea0] mb-1.5">
                        <User className="w-3.5 h-3.5 text-[#c8a25f]" />
                        Full name
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className={`${inputBase} ${
                          errors.name
                            ? 'border-rose-500/60'
                            : 'border-[rgba(237,227,206,0.12)] focus:border-[rgba(200,162,95,0.5)]'
                        }`}
                        placeholder="Enter your full name"
                      />
                      {errors.name && <p className="mt-1.5 text-xs text-rose-400">{errors.name}</p>}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div>
                  <label className="flex items-center gap-1.5 text-xs text-[#b7aea0] mb-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#c8a25f]" />
                    Email address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={`${inputBase} ${
                      errors.email
                        ? 'border-rose-500/60'
                        : 'border-[rgba(237,227,206,0.12)] focus:border-[rgba(200,162,95,0.5)]'
                    }`}
                    placeholder="you@example.com"
                  />
                  {errors.email && <p className="mt-1.5 text-xs text-rose-400">{errors.email}</p>}
                </div>

                <AnimatePresence initial={false}>
                  {!isLogin && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <label className="flex items-center gap-1.5 text-xs text-[#b7aea0] mb-1.5">
                        <Phone className="w-3.5 h-3.5 text-[#c8a25f]" />
                        Phone number
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className={`${inputBase} ${
                          errors.phone
                            ? 'border-rose-500/60'
                            : 'border-[rgba(237,227,206,0.12)] focus:border-[rgba(200,162,95,0.5)]'
                        }`}
                        placeholder="10-digit mobile number"
                      />
                      {errors.phone && (
                        <p className="mt-1.5 text-xs text-rose-400">{errors.phone}</p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div>
                  <label className="flex items-center gap-1.5 text-xs text-[#b7aea0] mb-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#c8a25f]" />
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className={`${inputBase} pr-11 ${
                        errors.password
                          ? 'border-rose-500/60'
                          : 'border-[rgba(237,227,206,0.12)] focus:border-[rgba(200,162,95,0.5)]'
                      }`}
                      placeholder="Minimum 6 characters"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7d7468] hover:text-[#f5efe6] cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.password}</p>
                  )}
                </div>

                {isLogin ? (
                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 text-xs text-[#b7aea0] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        className="w-3.5 h-3.5 rounded bg-[#1b1916] border border-[rgba(237,227,206,0.2)] accent-[#d4b06c] cursor-pointer"
                      />
                      Remember me
                    </label>
                    <Link
                      to="/forgot-password"
                      className="text-xs font-medium text-[#d4b06c] hover:text-[#e2c68c] transition-colors"
                    >
                      Forgot password?
                    </Link>
                  </div>
                ) : (
                  <label className="flex items-start gap-2 pt-1 text-xs text-[#b7aea0] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      className="w-3.5 h-3.5 mt-0.5 rounded bg-[#1b1916] border border-[rgba(237,227,206,0.2)] accent-[#d4b06c] cursor-pointer"
                    />
                    <span>
                      I agree to the{' '}
                      <Link to="/terms" className="text-[#d4b06c] hover:underline">
                        Terms of Service
                      </Link>{' '}
                      and{' '}
                      <Link to="/privacy" className="text-[#d4b06c] hover:underline">
                        Privacy Policy
                      </Link>
                    </span>
                  </label>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="vv-btn-gold w-full py-3 rounded-lg text-sm mt-2 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {isLogin ? 'Signing in...' : 'Creating account...'}
                    </>
                  ) : isLogin ? (
                    'Sign in'
                  ) : (
                    'Create account'
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="my-6 flex items-center gap-3">
                <div className="flex-1 h-px bg-[rgba(237,227,206,0.08)]" />
                <span className="vv-mono text-[10px] tracking-widest text-[#7d7468]">OR</span>
                <div className="flex-1 h-px bg-[rgba(237,227,206,0.08)]" />
              </div>

              {/* Google Sign-In */}
              <div ref={googleWrapRef} className="w-full flex justify-center overflow-hidden">
                <div
                  ref={googleBtnRef}
                  id="googleSignInBtn"
                  className="min-h-[44px] flex justify-center [color-scheme:dark]"
                />
              </div>

              <p className="mt-6 text-center text-xs text-[#7d7468]">
                {isLogin ? "Don't have an account? " : 'Already have an account? '}
                <button
                  type="button"
                  onClick={toggleAuthMode}
                  className="text-[#d4b06c] hover:text-[#e2c68c] font-medium cursor-pointer"
                >
                  {isLogin ? 'Sign up' : 'Sign in'}
                </button>
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Login;

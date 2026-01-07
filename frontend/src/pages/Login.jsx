import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Phone, Eye, EyeOff, Loader2, ChevronLeft } from 'lucide-react';
import { useAuth } from '../utils/auth.jsx';
// import ZodiacScene from '../components/3d/ZodiacScene';
import { useEffect } from 'react';


const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: ''
  });
  const [errors, setErrors] = useState({});

  const { login, register, googleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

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
  if (window.google) {
    google.accounts.id.initialize({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      callback: async (response) => {
        const result = await googleLogin(response.credential);
        if (result.success) navigate('/');
      }
    });

    google.accounts.id.renderButton(
      document.getElementById("googleSignInBtn"),
      {
        theme: "outline",
        size: "large",
        width: "200",
        shape: "square",
      }
    );
  }
}, []);


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      let result;
      
      if (isLogin) {
        result = await login(formData.email, formData.password);
      } else {
        result = await register(
          formData.name,
          formData.email,
          formData.password,
          formData.phone
        );
      }

      if (result.success) {
        navigate(from, { replace: true });
      } else {
        setErrors({ submit: result.error });
      }
    } catch (error) {
      setErrors({ submit: 'An unexpected error occurred. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleAuthMode = () => {
    setIsLogin(!isLogin);
    setFormData({
      name: '',
      email: '',
      password: '',
      phone: ''
    });
    setErrors({});
  };

  return (
        <div className="min-h-screen via-slate-900 to-black text-white">
          {/* Back to Home - Fixed positioning */}
          <div className="container mx-auto px-4 pt-6">
            <Link
              to="/"
              className="inline-flex items-center text-white/80 hover:text-white"
            >
              <ChevronLeft className="w-5 h-5 mr-2" />
              Back to Home
            </Link>
          </div>

          <div className="container mx-auto px-4 py-8">
            <div className="max-w-6xl mx-auto">
              <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
                {/* Left Side - 3D Visualization - Completely restructured */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5 }}
                  className="hidden lg:flex flex-col"
                >
                  <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-black rounded-2xl border border-white/10 shadow-2xl shadow-amber-500/10 p-8 flex-1 flex flex-col relative overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,200,87,0.08),transparent_30%),radial-gradient(circle_at_80%_0%,rgba(255,255,255,0.05),transparent_28%)]" />
                    <div className="absolute inset-0 opacity-20 [mask-image:radial-gradient(circle_at_center,white,transparent_70%)] bg-[linear-gradient(120deg,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(210deg,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:140px_140px]" />
                    <div className="relative flex-1 flex flex-col">
                    {/* Logo at top */}
                    <div className="mb-8">
                      <Link to="/" className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center shadow-lg shadow-amber-500/30">
                          <span className="text-black font-bold text-xl">✦</span>
                        </div>
                        <span className="text-3xl font-bold text-white">VedaVerse</span>
                      </Link>
                    </div>

                    {/* 3D Scene - Properly centered with fixed height */}
                    <div className="flex-1 flex items-center justify-center mb-8">
                      <div className="w-full h-100 rounded-xl overflow-hidden border border-white/10 shadow-inner shadow-black/30">
                       {/* <ZodiacScene /> */}
                      </div>
                    </div>

                    {/* Content - Properly aligned */}
                    <div className="text-white relative">
                      <h2 className="text-3xl font-bold mb-4">
                        Connect with the Cosmos
                      </h2>
                      <p className="text-lg text-white/90 mb-8">
                        Discover your true potential with guidance from our expert astrologers.
                        Real insights for real life.
                      </p>
                    </div>

                    {/* Stats - Properly aligned at bottom */}
                    <div className="grid grid-cols-3 gap-4 mt-auto">
                      {[
                        { value: '10K+', label: 'Happy Users' },
                        { value: '98%', label: 'Satisfaction' },
                        { value: '24/7', label: 'Support' }
                      ].map((stat, index) => (
                        <div key={index} className="text-center">
                          <div className="text-2xl font-bold text-amber-300">{stat.value}</div>
                          <div className="text-sm text-white/80">{stat.label}</div>
                        </div>
                      ))}
                    </div>
                    </div>
                  </div>
                </motion.div>

                {/* Right Side - Form - Proper alignment */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="flex flex-col"
                >
                  {/* Mobile Logo and 3D Scene */}
                  <div className="lg:hidden mb-8">
                    <div className="text-center mb-6">
                      <Link to="/" className="inline-flex items-center gap-3">
                        <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                          <span className="text-white font-bold text-xl">✦</span>
                        </div>
                        <span className="text-2xl font-bold text-gray-800">VedaVerse</span>
                      </Link>
                    </div>
                    <div className="rounded-xl overflow-hidden h-48 mb-6">
                      {/* <ZodiacScene /> */}
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl shadow-2xl shadow-amber-500/10 p-6 md:p-8 flex-1 border border-amber-100">
                    <div className="text-center mb-8">
                      <h2 className="text-3xl font-bold text-gray-800 mb-2">
                        {isLogin ? 'Welcome Back' : 'Create Account'}
                      </h2>
                      <p className="text-gray-600">
                        {isLogin
                          ? 'Sign in to continue your astrological journey'
                          : 'Join us to discover your cosmic potential'}
                      </p>
                    </div>

                    {/* Error Message */}
                    {errors.submit && (
                      <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-700 text-sm">{errors.submit}</p>
                      </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                      {/* Name Field (Register only) */}
                      {!isLogin && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            <User className="w-4 h-4 inline mr-2" />
                            Full Name
                          </label>
                          <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            className={`w-full px-4 py-3 border text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-200 ${
                              errors.name ? 'border-red-300' : 'border-gray-300 focus:border-yellow-500'
                            }`}
                            placeholder="Enter your full name"
                          />
                          {errors.name && (
                            <p className="mt-2 text-sm text-red-600">{errors.name}</p>
                          )}
                        </div>
                      )}

                      {/* Email Field */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <Mail className="w-4 h-4 inline mr-2" />
                          Email Address
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className={`w-full px-4 py-3 border text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-200 ${
                            errors.email ? 'border-red-300' : 'border-gray-300 focus:border-yellow-500'
                          }`}
                          placeholder="Enter your email"
                        />
                        {errors.email && (
                          <p className="mt-2 text-sm text-red-600">{errors.email}</p>
                        )}
                      </div>

                      {/* Phone Field (Register only) */}
                      {!isLogin && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            <Phone className="w-4 h-4 inline mr-2" />
                            Phone Number
                          </label>
                          <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            className={`w-full px-4 py-3 border text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-200 ${
                              errors.phone ? 'border-red-300' : 'border-gray-300 focus:border-yellow-500'
                            }`}
                            placeholder="Enter your 10-digit phone number"
                          />
                          {errors.phone && (
                            <p className="mt-2 text-sm text-red-600">{errors.phone}</p>
                          )}
                        </div>
                      )}

                      {/* Password Field */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <Lock className="w-4 h-4 inline mr-2" />
                          Password
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={formData.password}
                            onChange={handleInputChange}
                            className={`w-full px-4 py-3 pr-12 text-gray-900 border rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-200 ${
                              errors.password ? 'border-red-300' : 'border-gray-300 focus:border-yellow-500'
                            }`}
                            placeholder="Enter your password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                          >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                        {errors.password && (
                          <p className="mt-2 text-sm text-red-600">{errors.password}</p>
                        )}
                      </div>

                      {/* Remember Me & Forgot Password (Login only) */}
                      {isLogin && (
                        <div className="flex items-center justify-between">
                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              className="w-4 h-4 text-yellow-500 border-gray-300 rounded focus:ring-yellow-200"
                            />
                            <span className="ml-2 text-sm text-gray-700">Remember me</span>
                          </label>
                          <Link
                            to="/forgot-password"
                            className="text-sm text-yellow-600 hover:text-yellow-700 font-medium"
                          >
                            Forgot password?
                          </Link>
                        </div>
                      )}

                      {/* Terms (Register only) */}
                      {!isLogin && (
                        <div className="flex items-start">
                          <input
                            type="checkbox"
                            id="terms"
                            className="w-4 h-4 mt-1 text-yellow-500 border-gray-300 rounded focus:ring-yellow-200"
                          />
                          <label htmlFor="terms" className="ml-2 text-sm text-gray-700">
                            I agree to the{' '}
                            <Link to="/terms" className="text-yellow-600 hover:text-yellow-700 font-medium">
                              Terms of Service
                            </Link>{' '}
                            and{' '}
                            <Link to="/privacy" className="text-yellow-600 hover:text-yellow-700 font-medium">
                              Privacy Policy
                            </Link>
                          </label>
                        </div>
                      )}

                      {/* Submit Button */}
                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold py-3 rounded-lg hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isLoading ? (
                          <div className="flex items-center justify-center">
                            <Loader2 className="w-5 h-5 animate-spin mr-2" />
                            {isLogin ? 'Signing In...' : 'Creating Account...'}
                          </div>
                        ) : isLogin ? (
                          'Sign In'
                        ) : (
                          'Create Account'
                        )}
                      </button>
                    </form>

                    {/* Toggle Auth Mode */}
                    <div className="mt-8 text-center">
                      <p className="text-gray-600">
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                        <button
                          type="button"
                          onClick={toggleAuthMode}
                          className="text-yellow-600 hover:text-yellow-700 font-bold"
                        >
                          {isLogin ? 'Sign Up' : 'Sign In'}
                        </button>
                      </p>
                    </div>

                    {/* Divider */}
                    <div className="mt-8 flex items-center">
                      <div className="flex-1 border-t border-gray-300" />
                      <span className="px-4 text-gray-500 text-sm">OR</span>
                  <div className="flex-1 border-t border-gray-300" />
                </div>

                {/* Social Login */}
                <div className="mt-8 grid sm:grid-cols-2 gap-3">
                  <div
                    id="googleSignInBtn"
                    className="w-full h-10 min-h-[40px] rounded-lg border border-gray-300 bg-white flex items-center justify-center hover:bg-gray-50 transition-colors shadow-sm"
                  />

                  <button className="flex items-center justify-center gap-2 h-10 px-5  border border-gray-300  bg-white hover:bg-gray-50 transition-colors shadow-sm">
                    <svg className="w-5 h-4" fill="#1877F2" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                    <span className="text-sm font-medium text-gray-700">Facebook</span>
                  </button>
                </div>

                {/* Footer Text */}
                <div className="mt-8 pt-6 border-t border-gray-200 text-center text-gray-500 text-sm">
                  <p>
                    By continuing, you agree to our{' '}
                    <Link to="/terms" className="text-yellow-600 hover:text-yellow-700">
                      Terms
                    </Link>{' '}
                    and acknowledge you've read our{' '}
                    <Link to="/privacy" className="text-yellow-600 hover:text-yellow-700">
                      Privacy Policy
                    </Link>
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
    import React, { useState, useEffect } from 'react';
    import { Link, useNavigate } from 'react-router-dom';
    import { AnimatePresence, motion } from 'framer-motion';
    import { Mail, Lock, Eye, EyeOff, Loader2, ChevronLeft, KeyRound, ShieldCheck, RefreshCw,XCircle,CheckCircle,X } from 'lucide-react';
    // import ZodiacScene from '../components/3d/ZodiacScene';
    import { resetPasswordAPI } from '../utils/api';





    const Toast = ({ message, type = "success", onClose }) => {
    useEffect(() => {
        const timer = setTimeout(onClose, 3500);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <motion.div
        initial={{ opacity: 0, y: -30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={`fixed top-6 right-6 z-[9999] flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg min-w-[320px]
            ${
            type === "error"
                ? "bg-red-50 border border-red-200"
                : "bg-green-50 border border-green-200"
            }`}
        >
        <div
            className={`w-8 h-8 flex items-center justify-center rounded-full ${
            type === "error" ? "bg-red-100" : "bg-green-100"
            }`}
        >
            {type === "error" ? (
            <XCircle className="w-5 h-5 text-red-600" />
            ) : (
            <CheckCircle className="w-5 h-5 text-green-600" />
            )}
        </div>

        <div className="flex-1">
            <p
            className={`font-medium ${
                type === "error" ? "text-red-800" : "text-green-800"
            }`}
            >
            {type === "error" ? "Error" : "Success"}
            </p>
            <p className="text-sm text-gray-600">{message}</p>
        </div>

        <button onClick={onClose}>
            <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
        </button>
        </motion.div>
    );
    };

    const ForgotPassword = () => {
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [resetVerified, setResetVerified] = useState(false);
    const [verifyAttempts, setVerifyAttempts] = useState(0);
    const [resetToken, setResetToken] = useState(null);
    const [showLimitToast, setShowLimitToast] = useState(false);
    const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
    });

    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const [formData, setFormData] = useState({
        email: '',
        resetCode: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState({ text: '', type: '' });

    const navigate = useNavigate();

    useEffect(() => {
  if (showLimitToast) {
    showToast(
      "Too many incorrect attempts. Please wait a few minutes before trying again.",
      "error"
    );

    // Optional: auto-hide flag after toast
    setShowLimitToast(false);
  }
}, [showLimitToast]);

    // Countdown timer for resend code
    useEffect(() => {
        if (countdown > 0) {
        const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
        return () => clearTimeout(timer);
        }
    }, [countdown]);
    const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    };

    const validateEmail = () => {
        const newErrors = {};
        if (!formData.email) {
        newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = 'Email is invalid';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validateResetCode = () => {
        const newErrors = {};
        if (!formData.resetCode) {
        newErrors.resetCode = 'Reset code is required';
        } else if (formData.resetCode.length !== 6) {
        newErrors.resetCode = 'Reset code must be 6 digits';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validatePassword = () => {
        const newErrors = {};
        
        if (!formData.newPassword) {
        newErrors.newPassword = 'Password is required';
        } else if (formData.newPassword.length < 8) {
        newErrors.newPassword = 'Password must be at least 8 characters';
        } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.newPassword)) {
        newErrors.newPassword = 'Must include uppercase, lowercase, and number';
        }
        
        if (!formData.confirmPassword) {
        newErrors.confirmPassword = 'Please confirm your password';
        } else if (formData.newPassword !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const getPasswordStrength = (password) => {
        if (!password) return { score: 0, label: '', color: 'bg-gray-200' };
        
        let score = 0;
        if (password.length >= 8) score += 25;
        if (/[a-z]/.test(password)) score += 25;
        if (/[A-Z]/.test(password)) score += 25;
        if (/\d/.test(password)) score += 25;
        
        let color = 'bg-red-500';
        let label = 'Weak';
        
        if (score >= 75) {
        color = 'bg-green-500';
        label = 'Strong';
        } else if (score >= 50) {
        color = 'bg-yellow-500';
        label = 'Good';
        } else if (score >= 25) {
        color = 'bg-orange-500';
        label = 'Fair';
        }
        
        return { score, label, color };
    };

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

    const handleSendResetCode = async (e) => {
        e?.preventDefault();
        
        if (!validateEmail()) return;
        
        setIsLoading(true);
        setErrors({});
        setMessage({ text: '', type: '' });
        
        try {
        // Simulate API call
        await resetPasswordAPI.requestReset({
        email: formData.email,
        // phone: formData.phone // add later if needed
        });
        setMessage({ 
            text: 'Reset code sent to your email!', 
            type: 'success' 
        });
        setStep(2);
        setCountdown(60); // Start 60-second countdown
        } catch (error) {
        setMessage({ 
            text: 'Failed to send reset code. Please try again.', 
            type: 'error' 
        });
        } finally {
        setIsLoading(false);
        }
    };

    const handleVerifyResetCode = async (e) => {
        e?.preventDefault();
        
        if (!validateResetCode()) return;
        
        setIsLoading(true);
        setErrors({});
        setMessage({ text: '', type: '' });
        
        try {
        // Simulate API calla
    const res = await resetPasswordAPI.verifyCode({
        email: formData.email.trim().toLowerCase(),
        code: formData.resetCode,
        });
        setResetVerified(true);
       

        setVerifyAttempts(0);
    setResetToken(res.data.resetToken);
     setStep(3);

    }catch (error) {
        setVerifyAttempts(prev => {
        const next = prev + 1;

        if (next >= 5) {
       setShowLimitToast(true); 
        }

        return next;
    });

    if (error.response?.status === 429) {
        showToast(
        "Too many requests. Please wait and try again later.",
        "error"
        );
    } else {  
        showToast(
        error.response?.data?.message || "Invalid or expired reset code",
        "error"
        );
    }
        } finally {
        setIsLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        
        if (!validatePassword()) return;
        
        setIsLoading(true);
        setErrors({});
        setMessage({ text: '', type: '' });
        
        try {
        // Simulate API call
    await resetPasswordAPI.resetPassword({
     resetToken,
        newPassword: formData.newPassword,
        });      
        setMessage({ 
            text: 'Password reset successful! Redirecting to login...', 
            type: 'success' 
        });
        setStep(4);
        
        // Redirect to login after 2 seconds
        setTimeout(() => {
            navigate('/login');
        }, 2000);
        } catch (error) {
        setMessage({ 
            text: 'Failed to reset password. Please try again.', 
            type: 'error' 
        });
        } finally {
        setIsLoading(false);
        }
    };

    const handleResendCode = async () => {
        if (countdown > 0) return;
        
        setIsLoading(true);
        setMessage({ text: '', type: '' });
        
        try {
            await resetPasswordAPI.requestReset({ email: formData.email });
            setMessage({ 
            text: 'New reset code sent!', 
            type: 'success' 
        });
        setStep(2);
        setCountdown(60);
        } catch (error) {
        setMessage({ 
            text: 'Failed to resend code. Please try again.', 
            type: 'error' 
        });
        } finally {
        setIsLoading(false);
        }
    };
    

    const passwordStrength = getPasswordStrength(formData.newPassword);

    return (
        <div className="min-h-screen bg-gray-50">
        {/* Back to Home - Fixed positioning */}
    <AnimatePresence>
    {toast.show && (
        <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ ...toast, show: false })}
        />
    )}
    </AnimatePresence>

        <div className="container mx-auto px-4 pt-6">
            <Link
            to="/"
            className="inline-flex items-center text-gray-600 hover:text-gray-800"
            >
            <ChevronLeft className="w-5 h-5 mr-2" />
            Back to Home
            </Link>
        </div>

        <div className="container mx-auto px-4 py-8">
            <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
                {/* Left Side - 3D Visualization */}
                <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className="hidden lg:flex flex-col"
                >
                <div className="bg-gradient-to-br from-gray-900 to-purple-900 rounded-2xl shadow-xl p-8 flex-1 flex flex-col">
                    {/* Logo at top */}
                    <div className="mb-8">
                    <Link to="/" className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-xl">✦</span>
                        </div>
                        <span className="text-3xl font-bold text-white">VedaVerse</span>
                    </Link>
                    </div>

                    {/* 3D Scene */}
                    <div className="flex-1 flex items-center justify-center mb-8">
                    <div className="w-full h-100 rounded-xl overflow-hidden">
                        <ZodiacScene />
                    </div>
                    </div>

                    {/* Content */}
                    <div className="text-white">
                    <h2 className="text-3xl font-bold mb-4">
                        Reclaim Your Cosmic Connection
                    </h2>
                    <p className="text-lg text-white/90 mb-8">
                        Secure your journey through the stars. Reset your password and continue exploring your cosmic potential with VedaVerse.
                    </p>
                    </div>

                    {/* Steps Indicator */}
                    <div className="grid grid-cols-3 gap-4 mt-auto">
                    {[
                        { step: 1, label: 'Enter Email', active: step === 1 },
                        { step: 2, label: 'Verify Code', active: step === 2 },
                        { step: 3, label: 'New Password', active: step === 3 },
                    ].map((item) => (
                        <div key={item.step} className="text-center">
                        <div className={`w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center ${
                            item.active 
                            ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white' 
                            : 'bg-gray-800 text-gray-400'
                        }`}>
                            {item.step}
                        </div>
                        <div className={`text-sm ${item.active ? 'text-yellow-400 font-medium' : 'text-white/80'}`}>
                            {item.label}
                        </div>
                        </div>
                    ))}
                    </div>
                </div>
                </motion.div>

                {/* Right Side - Form */}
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
                    <ZodiacScene />
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 flex-1">
                    <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <KeyRound className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-800 mb-2">
                        Reset Your Password
                    </h2>
                    <p className="text-gray-600">
                        Follow the steps to secure your cosmic journey
                    </p>
                    </div>

                    {/* Steps Indicator - Mobile */}
                    <div className="lg:hidden mb-6">
                    <div className="flex items-center justify-center gap-4">
                        {[1, 2, 3].map((num) => (
                        <React.Fragment key={num}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            step === num 
                                ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white' 
                                : num < step
                                ? 'bg-green-500 text-white'
                                : 'bg-gray-200 text-gray-600'
                            }`}>
                            {step > num ? '✓' : num}
                            </div>
                            {num < 3 && (
                            <div className={`h-1 w-8 ${
                                step > num ? 'bg-green-500' : 'bg-gray-200'
                            }`} />
                            )}
                        </React.Fragment>
                        ))}
                    </div>
                    </div>

                    {/* Message Display */}
                    {message.text && (
                    <div className={`mb-6 p-4 rounded-lg ${
                        message.type === 'success' 
                        ? 'bg-green-50 border border-green-200 text-green-700' 
                        : 'bg-red-50 border border-red-200 text-red-700'
                    }`}>
                        <p className="text-sm">{message.text}</p>
                    </div>
                    )}

                    {/* Step 1: Email Input */}
                    {step === 1 && (
                    <motion.form
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        onSubmit={handleSendResetCode}
                        className="space-y-6"
                    >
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
                            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-200 ${
                            errors.email ? 'border-red-300' : 'border-gray-300 focus:border-yellow-500'
                            }`}
                            placeholder="Enter your registered email"
                        />
                        {errors.email && (
                            <p className="mt-2 text-sm text-red-600">{errors.email}</p>
                        )}
                        </div>

                        <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold py-3 rounded-lg hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                        {isLoading ? (
                            <div className="flex items-center justify-center">
                            <Loader2 className="w-5 h-5 animate-spin mr-2" />
                            Sending Reset Code...
                            </div>
                        ) : (
                            'Send Reset Code'
                        )}
                        </button>

                        <div className="text-center">
                        <Link
                            to="/login"
                            className="text-yellow-600 hover:text-yellow-700 font-medium"
                        >
                            Remember your password? Back to Login
                        </Link>
                        </div>
                    </motion.form>
                    )}

                    {/* Step 2: Reset Code Verification */}
                    {step === 2 && (
                    <motion.form
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        onSubmit={handleVerifyResetCode}
                        className="space-y-6"
                    >
                        <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <ShieldCheck className="w-4 h-4 inline mr-2" />
                            6-Digit Reset Code
                        </label>
                        <input
                            type="text"
                            name="resetCode"
                            value={formData.resetCode}
                            onChange={handleInputChange}
                            maxLength="6"
                            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-200 ${
                            errors.resetCode ? 'border-red-300' : 'border-gray-300 focus:border-yellow-500'
                            }`}
                            placeholder="Enter 6-digit code"
                        />
                        {errors.resetCode && (
                            <p className="mt-2 text-sm text-red-600">{errors.resetCode}</p>
                        )}
                        <div className="mt-2 flex items-center justify-between">
                            <span className="text-sm text-gray-500">
                            Check your email for the reset code
                            </span>
                            <button
                            type="button"
                            onClick={handleResendCode}
                            disabled={countdown > 0 || isLoading}
                            className="text-sm text-yellow-600 hover:text-yellow-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                            {countdown > 0 ? `Resend in ${countdown}s` : 'Resend Code'}
                            </button>
                        </div>
                        </div>

                        <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="flex-1 border border-gray-300 text-gray-700 font-medium py-3 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Back
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading || verifyAttempts >= 5}
                            className="flex-1 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold py-3 rounded-lg hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                            <div className="flex items-center justify-center">
                                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                                Verifying...
                            </div>
                            ) : (
                            'Verify Code'
                            )}
                        </button>
                        </div>
                    </motion.form>
                    )}

                    {/* Step 3: New Password */}
                    {step === 3 && (
                    <motion.form
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        onSubmit={handleResetPassword}
                        className="space-y-6"
                    >
                        <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <Lock className="w-4 h-4 inline mr-2" />
                            New Password
                        </label>
                        <div className="relative">
                            <input
                            type={showPassword ? 'text' : 'password'}
                            name="newPassword"
                            value={formData.newPassword}
                            onChange={handleInputChange}
                            className={`w-full px-4 py-3 pr-12 border rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-200 ${
                                errors.newPassword ? 'border-red-300' : 'border-gray-300 focus:border-yellow-500'
                            }`}
                            placeholder="Create a strong password"
                            />
                            <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                            >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                        
                        {/* Password Strength Meter */}
                        {formData.newPassword && (
                            <div className="mt-3">
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-gray-600">Password strength:</span>
                                <span className={`font-medium ${
                                passwordStrength.score >= 75 ? 'text-green-600' :
                                passwordStrength.score >= 50 ? 'text-yellow-600' :
                                'text-red-600'
                                }`}>
                                {passwordStrength.label}
                                </span>
                            </div>
                            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div 
                                className={`h-full transition-all duration-300 ${passwordStrength.color}`}
                                style={{ width: `${passwordStrength.score}%` }}
                                />
                            </div>
                            <ul className="mt-2 text-sm text-gray-600 space-y-1">
                                <li className="flex items-center">
                                <div className={`w-2 h-2 rounded-full mr-2 ${
                                    formData.newPassword.length >= 8 ? 'bg-green-500' : 'bg-gray-300'
                                }`} />
                                At least 8 characters
                                </li>
                                <li className="flex items-center">
                                <div className={`w-2 h-2 rounded-full mr-2 ${
                                    /[a-z]/.test(formData.newPassword) ? 'bg-green-500' : 'bg-gray-300'
                                }`} />
                                Lowercase letter
                                </li>
                                <li className="flex items-center">
                                <div className={`w-2 h-2 rounded-full mr-2 ${
                                    /[A-Z]/.test(formData.newPassword) ? 'bg-green-500' : 'bg-gray-300'
                                }`} />
                                Uppercase letter
                                </li>
                                <li className="flex items-center">
                                <div className={`w-2 h-2 rounded-full mr-2 ${
                                    /\d/.test(formData.newPassword) ? 'bg-green-500' : 'bg-gray-300'
                                }`} />
                                Number
                                </li>
                            </ul>
                            </div>
                        )}
                        
                        {errors.newPassword && (
                            <p className="mt-2 text-sm text-red-600">{errors.newPassword}</p>
                        )}
                        </div>

                        <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <Lock className="w-4 h-4 inline mr-2" />
                            Confirm New Password
                        </label>
                        <div className="relative">
                            <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleInputChange}
                            className={`w-full px-4 py-3 pr-12 border rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-200 ${
                                errors.confirmPassword ? 'border-red-300' : 'border-gray-300 focus:border-yellow-500'
                            }`}
                            placeholder="Re-enter your new password"
                            />
                            <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                            >
                            {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                        {errors.confirmPassword && (
                            <p className="mt-2 text-sm text-red-600">{errors.confirmPassword}</p>
                        )}
                        </div>

                        <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={() => setStep(2)}
                            className="flex-1 border border-gray-300 text-gray-700 font-medium py-3 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Back
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold py-3 rounded-lg hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                            <div className="flex items-center justify-center">
                                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                                Resetting Password...
                            </div>
                            ) : (
                            <>
                                <RefreshCw className="w-5 h-5 inline mr-2" />
                                Reset Password
                            </>
                            )}
                        </button>
                        </div>
                    </motion.form>
                    )}

                    {/* Footer Links */}
                    <div className="mt-8 pt-6 border-t border-gray-200 text-center text-gray-500 text-sm">
                    <p>
                        Need help?{' '}
                        <Link to="/support" className="text-yellow-600 hover:text-yellow-700 font-medium">
                        Contact Support
                        </Link>
                    </p>
                    <p className="mt-2">
                        By continuing, you agree to our{' '}
                        <Link to="/terms" className="text-yellow-600 hover:text-yellow-700">
                        Terms
                        </Link>{' '}
                        and{' '}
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

    export default ForgotPassword;
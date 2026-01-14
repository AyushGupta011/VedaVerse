import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Phone, Calendar, Wallet, Edit2, Save, Camera, Shield, Bell, Globe, LogOut, CheckCircle, XCircle, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../utils/auth';
import { profileAPI } from '../utils/api';
import WalletComponent from '../components/dashboard/Wallet';

const Profile = () => {
  const { user, logout, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    profileImage: ''
  });
  const [selectedImageFile, setSelectedImageFile] = useState(null);

  const [activeTab, setActiveTab] = useState('personal');
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    chatNotifications: true,
    promotionalEmails: false
  });
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [show2FASetup, setShow2FASetup] = useState(false);
  const [qrData, setQrData] = useState(null);
  const [otpInput, setOtpInput] = useState('');
  const [isVerifying2FA, setIsVerifying2FA] = useState(false);
  const [showDisable2FAModal, setShowDisable2FAModal] = useState(false);
  const [disableOtp, setDisableOtp] = useState('');
  const [isDisabling2FA, setIsDisabling2FA] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        profileImage: user.profileImage || ''
      });
      setTwoFactorEnabled(!!user.twoFactorEnabled);
    }
  },[user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
     setSelectedImageFile(file);
      
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileData(prev => ({
          ...prev,
          profileImage: reader.result
        }));
     
    }
     
      reader.readAsDataURL(file);
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      // Update profile via API
      const formData = new FormData();
      formData.append("name", profileData.name);
      formData.append("phone", profileData.phone);

      if (selectedImageFile) {
        // console.log("Appending image file:", selectedImageFile.name, selectedImageFile.type, selectedImageFile.size);
        formData.append("profileImage", selectedImageFile);
      }
      
      // console.log("Sending profile update...");
      const response = await profileAPI.updateProfile(formData);
      // console.log("Profile update response:", response.data);
      
      // Update local storage and context
      updateProfile(response.data.user);
      setIsEditing(false);
      setSelectedImageFile(null);
      
      toast.success('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      console.error('Error response:', error.response?.data);
      toast.error(error.response?.data?.message || 'Failed to update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleNotificationChange = (key) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
    
    // Show toast for notification change
    showToast(
      `${key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} ${!notifications[key] ? 'enabled' : 'disabled'}`,
      'success'
    );
  };

  const tabs = [
    { id: 'personal', label: 'Personal Info', icon: User },
    { id: 'wallet', label: 'Wallet', icon: Wallet },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield }
  ];

  return (
  
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 mt-13">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">My Profile</h1>
          <p className="text-gray-600">Manage your account settings and preferences</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Sidebar */}
          <div className="lg:w-80 flex-shrink-0">
            {/* Profile Card */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
              <div className="relative mb-6">
                <div className="w-32 h-32 mx-auto relative">
                  <div className="w-full h-full rounded-full overflow-hidden border-4 border-yellow-500">
                    {profileData.profileImage ? (
                      <img
                        src={profileData.profileImage}
                        alt={profileData.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-r from-yellow-400 to-orange-500 flex items-center justify-center">
                        <User className="w-16 h-16 text-white" />
                      </div>
                    )}
                  </div>
                  
                  {isEditing && (
                    <label className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-lg cursor-pointer hover:bg-gray-50">
                      <Camera className="w-5 h-5 text-gray-600" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
                
                <div className="text-center">
                  <h3 className="text-xl font-bold text-gray-800">{profileData.name}</h3>
                  <p className="text-gray-600">{profileData.email}</p>
                </div>
              </div>

              {/* Wallet Balance */}
              <div className="bg-yellow-50 rounded-xl p-4 mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-700 font-medium">Wallet Balance</span>
                  <Wallet className="w-5 h-5 text-yellow-600" />
                </div>
                <div className="text-2xl font-bold text-yellow-700">₹{user?.wallet || 0}</div>
                <p className="text-gray-500 text-sm mt-1">Available for consultations</p>
              </div>

              {/* Member Since */}
              <div className="text-center">
                <div className="inline-flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">
                    Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : 'Recently'}
                  </span>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="bg-white rounded-xl shadow-lg p-4">
              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-yellow-50 text-yellow-700 border border-yellow-200'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{tab.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Logout Button */}
              <button
                onClick={logout}
                className="w-full flex items-center gap-3 px-4 py-3 mt-4 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </div>

          {/* Right Content */}
          <div className="flex-1">
            {/* Personal Info Tab */}
            {activeTab === 'personal' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-lg p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-800">Personal Information</h2>
                  <button
                    onClick={() => isEditing ? handleSaveProfile() : setIsEditing(true)}
                    disabled={isSaving}
                    className="flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSaving ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : isEditing ? (
                      <>
                        <Save className="w-5 h-5" />
                        <span>Save Changes</span>
                      </>
                    ) : (
                      <>
                        <Edit2 className="w-5 h-5" />
                        <span>Edit Profile</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <User className="w-4 h-4 inline mr-2" />
                      Full Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        name="name"
                        value={profileData.name}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                      />
                    ) : (
                      <div className="text-lg font-medium text-gray-800">{profileData.name}</div>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Mail className="w-4 h-4 inline mr-2" />
                      Email Address
                    </label>
                    {isEditing ? (
                      <input
                        type="email"
                        name="email"
                        value={profileData.email}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                      />
                    ) : (
                      <div className="text-lg font-medium text-gray-800">{profileData.email}</div>
                    )}
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Phone className="w-4 h-4 inline mr-2" />
                      Phone Number
                    </label>
                    {isEditing ? (
                      <input
                        type="tel"
                        name="phone"
                        value={profileData.phone}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                      />
                    ) : (
                      <div className="text-lg font-medium text-gray-800">
                        {profileData.phone || 'Not provided'}
                      </div>
                    )}
                  </div>

                  {/* Additional Info */}
                  {!isEditing && (
                    <div className="pt-6 border-t border-gray-200">
                      <h4 className="font-bold text-gray-800 mb-4">Additional Information</h4>
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="bg-gray-50 rounded-lg p-4">
                          <div className="text-sm text-gray-500 mb-1">Total Consultations</div>
                          <div className="text-2xl font-bold text-gray-800">24</div>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-4">
                          <div className="text-sm text-gray-500 mb-1">Account Status</div>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-green-500" />
                            <span className="font-medium text-gray-800">Active</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Wallet Tab */}
            {activeTab === 'wallet' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <WalletComponent />
              </motion.div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-lg p-6"
              >
                <h2 className="text-xl font-bold text-gray-800 mb-6">Notification Preferences</h2>
                
                <div className="space-y-6">
                  {Object.entries(notifications).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-800 capitalize">
                          {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </h4>
                        <p className="text-gray-600 text-sm mt-1">
                          {key === 'emailNotifications' && 'Receive email notifications about your account'}
                          {key === 'chatNotifications' && 'Get notified when astrologers reply to your messages'}
                          {key === 'promotionalEmails' && 'Receive promotional offers and astrological insights'}
                        </p>
                      </div>
                      <button
                        onClick={() => handleNotificationChange(key)}
                        className={`w-12 h-6 rounded-full transition-colors ${
                          value ? 'bg-yellow-500' : 'bg-gray-300'
                        }`}
                      >
                        <div className={`w-5 h-5 bg-white rounded-full transform transition-transform ${
                          value ? 'translate-x-7' : 'translate-x-1'
                        }`} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="mt-8 pt-6 border-t border-gray-200">
                  <h4 className="font-bold text-gray-800 mb-4">Notification Channels</h4>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-blue-50 rounded-xl p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <Mail className="w-5 h-5 text-blue-600" />
                        <h5 className="font-medium text-gray-800">Email Notifications</h5>
                      </div>
                      <p className="text-gray-600 text-sm">
                        All important updates will be sent to {user?.email}
                      </p>
                    </div>
                    <div className="bg-green-50 rounded-xl p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <Bell className="w-5 h-5 text-green-600" />
                        <h5 className="font-medium text-gray-800">In-App Notifications</h5>
                      </div>
                      <p className="text-gray-600 text-sm">
                        Real-time notifications within the application
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-lg p-6"
              >
                <h2 className="text-xl font-bold text-gray-800 mb-6">Security Settings</h2>
                
                <div className="space-y-6">
                  {/* Password Change */}
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <h4 className="font-medium text-gray-800 mb-2">Change Password</h4>
                    {!showChangePassword ? (
                      <>
                        <p className="text-gray-600 text-sm mb-4">Update your password regularly to keep your account secure</p>
                        <div className="flex gap-3">
                          <button
                            onClick={() => setShowChangePassword(true)}
                            className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-medium transition-colors"
                          >
                            Change Password
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="space-y-3">
                        <div>
                          <label className="text-sm text-gray-600">Current Password</label>
                          <input
                            type="password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="text-sm text-gray-600">New Password</label>
                          <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="text-sm text-gray-600">Confirm New Password</label>
                          <input
                            type="password"
                            value={confirmNewPassword}
                            onChange={(e) => setConfirmNewPassword(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          />
                        </div>
                        <div className="flex gap-3">
                          <button
                            onClick={async () => {
                              if (!currentPassword || !newPassword) {
                                toast.error('Please fill all password fields');
                                return;
                              }
                              if (newPassword !== confirmNewPassword) {
                                toast.error("New passwords don't match");
                                return;
                              }
                              setIsChangingPassword(true);
                              try {
                                const res = await profileAPI.changePassword({ currentPassword, newPassword });
                                toast.success(res.data?.message || 'Password changed');
                                setShowChangePassword(false);
                                setCurrentPassword('');
                                setNewPassword('');
                                setConfirmNewPassword('');
                              } catch (err) {
                                console.error(err);
                                toast.error(err.response?.data?.message || 'Failed to change password');
                              } finally {
                                setIsChangingPassword(false);
                              }
                            }}
                            disabled={isChangingPassword}
                            className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                          >
                            {isChangingPassword ? 'Saving...' : 'Save Password'}
                          </button>
                          <button
                            onClick={() => setShowChangePassword(false)}
                            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Two-Factor Authentication */}
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h4 className="font-medium text-gray-800">Two-Factor Authentication</h4>
                        <p className="text-gray-600 text-sm mt-1">
                          Add an extra layer of security to your account
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">{twoFactorEnabled ? 'Enabled' : 'Disabled'}</span>
                        <button
                          onClick={async () => {
                            if (!twoFactorEnabled) {
                              // start setup
                              try {
                                const res = await profileAPI.getTwoFactorSetup();
                                setQrData(res.data?.qr || null);
                                setShow2FASetup(true);
                                setOtpInput('');
                              } catch (err) {
                                console.error('2FA setup failed', err);
                                toast.error(err.response?.data?.message || 'Failed to start 2FA setup');
                              }
                            } else {
                              // prompt to disable
                              setShowDisable2FAModal(true);
                              setDisableOtp('');
                            }
                          }}
                          className={`w-12 h-6 rounded-full transition-colors ${twoFactorEnabled ? 'bg-yellow-500' : 'bg-gray-300'}`}
                        >
                          <div className={`w-5 h-5 bg-white rounded-full transform transition-transform ${twoFactorEnabled ? 'translate-x-7' : 'translate-x-1'}`} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 2FA Setup Modal */}
                  <AnimatePresence>
                    {show2FASetup && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                        <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
                          <h3 className="text-lg font-bold mb-3">Enable Two-Factor Authentication</h3>
                          <p className="text-sm text-gray-600 mb-4">Scan the QR code with your authenticator app (Google Authenticator, Authy) and enter the 6-digit code below.</p>
                          {qrData ? (
                            <div className="flex flex-col items-center gap-4">
                              <img src={qrData} alt="2FA QR" className="w-40 h-40 bg-white p-2 rounded" />
                              <input type="text" value={otpInput} onChange={(e)=>setOtpInput(e.target.value)} placeholder="Enter 6-digit code" className="w-full px-3 py-2 border rounded" />
                              <div className="flex gap-3 w-full">
                                <button onClick={async ()=>{
                                  if (!otpInput) { toast.error('Enter the code from your app'); return; }
                                  setIsVerifying2FA(true);
                                  try {
                                    const res = await profileAPI.verifyTwoFactor({ token: otpInput });
                                    setTwoFactorEnabled(true);
                                    updateProfile({ twoFactorEnabled: true });
                                    setShow2FASetup(false);
                                    toast.success(res.data?.message || 'Two-factor enabled');
                                  } catch (err) {
                                    console.error('Verify 2FA failed', err);
                                    toast.error(err.response?.data?.message || 'Invalid code');
                                  } finally { setIsVerifying2FA(false); }
                                }} className="flex-1 px-4 py-2 bg-yellow-500 text-white rounded">{isVerifying2FA ? 'Verifying...' : 'Verify & Enable'}</button>
                                <button onClick={()=>setShow2FASetup(false)} className="flex-1 px-4 py-2 bg-gray-100 rounded">Cancel</button>
                              </div>
                            </div>
                          ) : (
                            <div className="text-center">Loading QR...</div>
                          )}
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Disable 2FA Modal */}
                  <AnimatePresence>
                    {showDisable2FAModal && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                        <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
                          <h3 className="text-lg font-bold mb-3">Disable Two-Factor Authentication</h3>
                          <p className="text-sm text-gray-600 mb-4">Enter the current 6-digit code from your authenticator app to disable two-factor authentication.</p>
                          <input type="text" value={disableOtp} onChange={(e)=>setDisableOtp(e.target.value)} placeholder="Enter current code" className="w-full px-3 py-2 border rounded mb-4" />
                          <div className="flex gap-3">
                            <button onClick={async ()=>{
                              if (!disableOtp) { toast.error('Enter the code from your app'); return; }
                              setIsDisabling2FA(true);
                              try {
                                const res = await profileAPI.disableTwoFactor({ token: disableOtp });
                                setTwoFactorEnabled(false);
                                updateProfile({ twoFactorEnabled: false });
                                setShowDisable2FAModal(false);
                                toast.success(res.data?.message || 'Two-factor disabled');
                              } catch (err) {
                                console.error('Disable 2FA failed', err);
                                toast.error(err.response?.data?.message || 'Invalid code');
                              } finally { setIsDisabling2FA(false); }
                            }} className="flex-1 px-4 py-2 bg-red-500 text-white rounded">{isDisabling2FA ? 'Processing...' : 'Disable'}</button>
                            <button onClick={()=>setShowDisable2FAModal(false)} className="flex-1 px-4 py-2 bg-gray-100 rounded">Cancel</button>
                          </div>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Session Management */}
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <h4 className="font-medium text-gray-800 mb-4">Active Sessions</h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-800">Current Session</div>
                          <div className="text-sm text-gray-600">
                            {navigator.userAgent} • Just now
                          </div>
                        </div>
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-800">Previous Session</div>
                          <div className="text-sm text-gray-600">
                            Chrome on Windows • 2 days ago
                          </div>
                        </div>
                        <button className="text-red-600 hover:text-red-700 text-sm font-medium">
                          Revoke
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Privacy Settings */}
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <h4 className="font-medium text-gray-800 mb-4">Privacy Settings</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-700">Show online status to astrologers</span>
                        <button className="w-12 h-6 bg-yellow-500 rounded-full">
                          <div className="w-5 h-5 bg-white rounded-full transform translate-x-7" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-700">Allow chat history storage</span>
                        <button className="w-12 h-6 bg-yellow-500 rounded-full">
                          <div className="w-5 h-5 bg-white rounded-full transform translate-x-7" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-700">Share anonymous usage data</span>
                        <button className="w-12 h-6 bg-gray-300 rounded-full">
                          <div className="w-5 h-5 bg-white rounded-full transform translate-x-1" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Data Export */}
                <div className="mt-8 p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-800 mb-1">Export Your Data</h4>
                      <p className="text-gray-600 text-sm">
                        Download a copy of your personal data and chat history
                      </p>
                    </div>
                    <button 
                      onClick={() => showToast('Data export feature coming soon!', 'success')}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Request Export
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        
      </div>
    </div>
  );
};

export default Profile;
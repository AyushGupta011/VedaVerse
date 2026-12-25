import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Mail,
  Phone,
  Calendar,
  Wallet,
  Edit2,
  Save,
  Camera,
  Shield,
  Bell,
  LogOut,
  Loader2,
  Download,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../utils/auth';
import { profileAPI } from '../utils/api';
import WalletComponent from '../components/dashboard/Wallet';
import { HairlineDraw, RevealText } from '../components/common/MotionPrimitives';

const Profile = () => {
  const { user, logout, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    profileImage: '',
  });
  const [selectedImageFile, setSelectedImageFile] = useState(null);

  const [activeTab, setActiveTab] = useState('personal');
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    chatNotifications: true,
    promotionalEmails: false,
  });
  const [privacy, setPrivacy] = useState({
    showOnlineStatus: true,
    allowChatHistory: true,
    shareAnonymousUsage: false,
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
        profileImage: user.profileImage || '',
      });
      setImgError(false);
      setTwoFactorEnabled(Boolean(user.twoFactorEnabled));
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSelectedImageFile(file);
    setImgError(false);

    const reader = new FileReader();
    reader.onloadend = () => {
      setProfileData((prev) => ({ ...prev, profileImage: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', profileData.name);
      formData.append('phone', profileData.phone);
      if (selectedImageFile) {
        formData.append('profileImage', selectedImageFile);
      }

      const response = await profileAPI.updateProfile(formData);
      updateProfile(response.data.user);
      setIsEditing(false);
      setSelectedImageFile(null);
      toast.success('Profile updated successfully');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleNotificationChange = (key) => {
    const nextValue = !notifications[key];
    setNotifications((prev) => ({ ...prev, [key]: nextValue }));
    const label = key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (str) => str.toUpperCase());
    toast.success(`${label} ${nextValue ? 'enabled' : 'disabled'}`);
  };

  const tabs = [
    { id: 'personal', label: 'Personal Info', icon: User },
    { id: 'wallet', label: 'Wallet & Billing', icon: Wallet },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  const inputClass =
    'w-full px-3.5 py-2.5 bg-[#1b1916] border border-[rgba(237,227,206,0.12)] rounded-lg text-sm text-[#f5efe6] placeholder:text-[#7d7468] focus:outline-none focus:border-[rgba(200,162,95,0.5)] transition-colors';

  const Switch = ({ checked, onClick, label }) => (
    <button
      type="button"
      onClick={onClick}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
        checked ? 'bg-[#d4b06c]' : 'bg-[#2c2822]'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full transition-transform ${
          checked ? 'translate-x-4.5 bg-[#120f0a]' : 'translate-x-0.5 bg-[#8f8679]'
        }`}
      />
    </button>
  );

  return (
    <div className="vv-page min-h-screen pt-16 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="pb-8 mb-8">
          <RevealText className="vv-mono text-[11px] uppercase tracking-[0.16em] text-[#c8a25f] mb-2">
            Account
          </RevealText>
          <h1 className="vv-serif text-4xl sm:text-5xl font-normal text-[#f5efe6]">
            <RevealText delay={0.08}>My Profile</RevealText>
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16 }}
            className="text-sm text-[#b7aea0] mt-1.5"
          >
            Manage personal details, wallet balance, alerts, and account security.
          </motion.p>
          <HairlineDraw delay={0.2} className="mt-8" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Left Sidebar */}
          <div className="lg:col-span-4 xl:col-span-3 space-y-5">
            <div className="vv-panel rounded-2xl p-6">
              <div className="flex flex-col items-center text-center mb-6">
                <div className="relative w-24 h-24 mb-4">
                  <div className="w-full h-full rounded-full overflow-hidden border-2 border-[rgba(200,162,95,0.45)] bg-[#1b1916] flex items-center justify-center">
                    {profileData.profileImage && !imgError ? (
                      <img
                        src={profileData.profileImage}
                        alt={profileData.name}
                        loading="lazy"
                        onError={() => setImgError(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="vv-serif text-4xl text-[#d9b878]">
                        {profileData.name?.charAt(0).toUpperCase() || 'U'}
                      </span>
                    )}
                  </div>

                  {isEditing && (
                    <label className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#d4b06c] text-[#120f0a] flex items-center justify-center shadow-lg cursor-pointer hover:bg-[#dfc084] transition-colors">
                      <Camera className="w-4 h-4" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                <h2 className="vv-serif text-2xl font-medium text-[#f5efe6] truncate max-w-full">
                  {profileData.name}
                </h2>
                <p className="text-xs text-[#7d7468] truncate max-w-full mt-0.5">
                  {profileData.email}
                </p>
              </div>

              <div className="rounded-xl bg-[#1b1916] border border-[rgba(200,162,95,0.28)] p-4 mb-5">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="vv-mono text-[10px] uppercase tracking-wider text-[#c8a25f]">
                    Wallet Balance
                  </span>
                  <Wallet className="w-3.5 h-3.5 text-[#c8a25f]" />
                </div>
                <div className="vv-mono text-2xl font-medium text-[#f5efe6]">
                  ₹{(user?.wallet || 0).toLocaleString('en-IN')}
                </div>
                <p className="text-[11px] text-[#7d7468] mt-1">Available for consultations</p>
              </div>

              <div className="flex items-center justify-center gap-2 text-xs text-[#7d7468]">
                <Calendar className="w-3.5 h-3.5 text-[#c8a25f]" />
                <span>
                  Joined{' '}
                  {user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString('en-IN', {
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'Recently'}
                </span>
              </div>
            </div>

            {/* Sidebar Tabs */}
            <div className="vv-panel rounded-2xl p-2.5">
              <nav className="space-y-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[rgba(200,162,95,0.14)] text-[#d9b878] border border-[rgba(200,162,95,0.3)]'
                          : 'text-[#b7aea0] hover:text-[#f5efe6] hover:bg-[#1b1916] border border-transparent'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="mt-2 pt-2 border-t border-[rgba(237,227,206,0.08)]">
                <button
                  type="button"
                  onClick={logout}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-8 xl:col-span-9">
            <AnimatePresence mode="wait">
              {activeTab === 'personal' && (
                <motion.div
                  key="personal"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  className="vv-panel rounded-2xl p-6 sm:p-8"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[rgba(237,227,206,0.08)]">
                    <div>
                      <p className="vv-mono text-[10px] uppercase tracking-[0.14em] text-[#c8a25f]">
                        Identity
                      </p>
                      <h2 className="vv-serif text-2xl text-[#f5efe6]">Personal Information</h2>
                    </div>

                    <div className="flex items-center gap-2">
                      {isEditing && (
                        <button
                          type="button"
                          onClick={() => setIsEditing(false)}
                          disabled={isSaving}
                          className="vv-btn-ghost px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => (isEditing ? handleSaveProfile() : setIsEditing(true))}
                        disabled={isSaving}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium cursor-pointer ${
                          isEditing ? 'vv-btn-gold' : 'vv-btn-ghost'
                        }`}
                      >
                        {isSaving ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Saving...
                          </>
                        ) : isEditing ? (
                          <>
                            <Save className="w-3.5 h-3.5" />
                            Save changes
                          </>
                        ) : (
                          <>
                            <Edit2 className="w-3.5 h-3.5 text-[#c8a25f]" />
                            Edit profile
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="flex items-center gap-1.5 text-xs text-[#7d7468] mb-2">
                        <User className="w-3.5 h-3.5 text-[#c8a25f]" />
                        Full name
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          name="name"
                          value={profileData.name}
                          onChange={handleInputChange}
                          className={inputClass}
                        />
                      ) : (
                        <div className="text-base font-medium text-[#f5efe6]">
                          {profileData.name || '—'}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-xs text-[#7d7468] mb-2">
                        <Mail className="w-3.5 h-3.5 text-[#c8a25f]" />
                        Email address
                      </label>
                      {isEditing ? (
                        <input
                          type="email"
                          name="email"
                          value={profileData.email}
                          onChange={handleInputChange}
                          className={inputClass}
                        />
                      ) : (
                        <div className="text-base font-medium text-[#f5efe6]">
                          {profileData.email || '—'}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-xs text-[#7d7468] mb-2">
                        <Phone className="w-3.5 h-3.5 text-[#c8a25f]" />
                        Phone number
                      </label>
                      {isEditing ? (
                        <input
                          type="tel"
                          name="phone"
                          value={profileData.phone}
                          onChange={handleInputChange}
                          className={inputClass}
                        />
                      ) : (
                        <div className="vv-mono text-base text-[#f5efe6]">
                          {profileData.phone || 'Not provided'}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs text-[#7d7468] mb-2">Account status</label>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 vv-mono text-[11px]">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        ACTIVE · {(user?.role || 'member').toUpperCase()}
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'wallet' && (
                <motion.div
                  key="wallet"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  <WalletComponent />
                </motion.div>
              )}

              {activeTab === 'notifications' && (
                <motion.div
                  key="notifications"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  className="vv-panel rounded-2xl p-6 sm:p-8"
                >
                  <div className="pb-5 mb-6 border-b border-[rgba(237,227,206,0.08)]">
                    <p className="vv-mono text-[10px] uppercase tracking-[0.14em] text-[#c8a25f]">
                      Preferences
                    </p>
                    <h2 className="vv-serif text-2xl text-[#f5efe6]">Notification Settings</h2>
                  </div>

                  <div className="space-y-3">
                    {Object.entries(notifications).map(([key, value]) => (
                      <div
                        key={key}
                        className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#1b1916] border border-[rgba(237,227,206,0.08)]"
                      >
                        <div>
                          <h4 className="text-sm font-medium text-[#f5efe6]">
                            {key
                              .replace(/([A-Z])/g, ' $1')
                              .replace(/^./, (str) => str.toUpperCase())}
                          </h4>
                          <p className="text-xs text-[#7d7468] mt-0.5">
                            {key === 'emailNotifications' &&
                              'Receive account and billing updates via email'}
                            {key === 'chatNotifications' &&
                              'Get alerted when astrologers reply to your messages'}
                            {key === 'promotionalEmails' &&
                              'Receive seasonal transit notes and platform offers'}
                          </p>
                        </div>
                        <Switch
                          checked={value}
                          onClick={() => handleNotificationChange(key)}
                          label={key}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mt-6 pt-6 border-t border-[rgba(237,227,206,0.08)]">
                    <div className="rounded-xl bg-[#1b1916] border border-[rgba(237,227,206,0.08)] p-4">
                      <div className="flex items-center gap-2 mb-1.5">
                        <Mail className="w-4 h-4 text-[#c8a25f]" />
                        <h5 className="text-sm font-medium text-[#f5efe6]">Email channel</h5>
                      </div>
                      <p className="text-xs text-[#7d7468]">
                        Delivered to <span className="text-[#b7aea0]">{user?.email}</span>
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#1b1916] border border-[rgba(237,227,206,0.08)] p-4">
                      <div className="flex items-center gap-2 mb-1.5">
                        <Bell className="w-4 h-4 text-[#c8a25f]" />
                        <h5 className="text-sm font-medium text-[#f5efe6]">In-app alerts</h5>
                      </div>
                      <p className="text-xs text-[#7d7468]">
                        Real-time session notices inside the workspace
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'security' && (
                <motion.div
                  key="security"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  className="vv-panel rounded-2xl p-6 sm:p-8 space-y-5"
                >
                  <div className="pb-5 border-b border-[rgba(237,227,206,0.08)]">
                    <p className="vv-mono text-[10px] uppercase tracking-[0.14em] text-[#c8a25f]">
                      Protection
                    </p>
                    <h2 className="vv-serif text-2xl text-[#f5efe6]">Security Settings</h2>
                  </div>

                  {/* Change Password */}
                  <div className="p-5 rounded-xl bg-[#1b1916] border border-[rgba(237,227,206,0.08)]">
                    <h4 className="text-sm font-medium text-[#f5efe6] mb-1">Password</h4>
                    {!showChangePassword ? (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <p className="text-xs text-[#7d7468]">
                          Rotate your password periodically to keep your account protected.
                        </p>
                        <button
                          type="button"
                          onClick={() => setShowChangePassword(true)}
                          className="vv-btn-ghost px-3.5 py-2 rounded-lg text-xs font-medium shrink-0 cursor-pointer"
                        >
                          Change password
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3 mt-3 max-w-md">
                        <input
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="Current password"
                          className={inputClass}
                        />
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="New password"
                          className={inputClass}
                        />
                        <input
                          type="password"
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          placeholder="Confirm new password"
                          className={inputClass}
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={isChangingPassword}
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
                                const res = await profileAPI.changePassword({
                                  currentPassword,
                                  newPassword,
                                });
                                toast.success(res.data?.message || 'Password changed');
                                setShowChangePassword(false);
                                setCurrentPassword('');
                                setNewPassword('');
                                setConfirmNewPassword('');
                              } catch (err) {
                                toast.error(
                                  err.response?.data?.message || 'Failed to change password'
                                );
                              } finally {
                                setIsChangingPassword(false);
                              }
                            }}
                            className="vv-btn-gold px-4 py-2 rounded-lg text-xs cursor-pointer"
                          >
                            {isChangingPassword ? 'Saving...' : 'Save password'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowChangePassword(false)}
                            className="vv-btn-ghost px-4 py-2 rounded-lg text-xs font-medium cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Two-Factor Authentication */}
                  <div className="p-5 rounded-xl bg-[#1b1916] border border-[rgba(237,227,206,0.08)] flex items-center justify-between gap-4">
                    <div>
                      <h4 className="text-sm font-medium text-[#f5efe6]">
                        Two-Factor Authentication (2FA)
                      </h4>
                      <p className="text-xs text-[#7d7468] mt-0.5">
                        Require a 6-digit authenticator code when signing in.
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="vv-mono text-[10px] text-[#b7aea0]">
                        {twoFactorEnabled ? 'ENABLED' : 'OFF'}
                      </span>
                      <Switch
                        checked={twoFactorEnabled}
                        label="Two-Factor Authentication"
                        onClick={async () => {
                          if (!twoFactorEnabled) {
                            try {
                              const res = await profileAPI.getTwoFactorSetup();
                              setQrData(res.data?.qr || null);
                              setShow2FASetup(true);
                              setOtpInput('');
                            } catch (err) {
                              toast.error(
                                err.response?.data?.message || 'Failed to start 2FA setup'
                              );
                            }
                          } else {
                            setShowDisable2FAModal(true);
                            setDisableOtp('');
                          }
                        }}
                      />
                    </div>
                  </div>

                  {/* Privacy Settings */}
                  <div className="p-5 rounded-xl bg-[#1b1916] border border-[rgba(237,227,206,0.08)] space-y-3.5">
                    <h4 className="text-sm font-medium text-[#f5efe6]">Privacy</h4>
                    {[
                      { key: 'showOnlineStatus', label: 'Show online status to astrologers' },
                      { key: 'allowChatHistory', label: 'Store consultation transcript history' },
                      { key: 'shareAnonymousUsage', label: 'Share anonymous diagnostics' },
                    ].map((item) => (
                      <div key={item.key} className="flex items-center justify-between gap-4">
                        <span className="text-xs text-[#b7aea0]">{item.label}</span>
                        <Switch
                          checked={privacy[item.key]}
                          label={item.label}
                          onClick={() =>
                            setPrivacy((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                          }
                        />
                      </div>
                    ))}
                  </div>

                  {/* Data Export */}
                  <div className="p-5 rounded-xl bg-[#141210] border border-[rgba(237,227,206,0.08)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="text-sm font-medium text-[#f5efe6]">Export Your Data</h4>
                      <p className="text-xs text-[#7d7468] mt-0.5">
                        Request a copy of your account profile and consultation transcripts.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toast.success('Data export feature coming soon!')}
                      className="vv-btn-ghost inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium shrink-0 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#c8a25f]" />
                      Request export
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* 2FA Setup Modal */}
      <AnimatePresence>
        {show2FASetup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[2500] flex items-center justify-center bg-black/65 backdrop-blur-sm px-4"
          >
            <motion.div
              initial={{ scale: 0.96 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.96 }}
              className="vv-panel rounded-2xl p-6 w-full max-w-md"
            >
              <h3 className="vv-serif text-2xl text-[#f5efe6] mb-2">Enable 2FA</h3>
              <p className="text-xs text-[#b7aea0] mb-5">
                Scan the QR code with Google Authenticator or Authy and enter the 6-digit code.
              </p>
              {qrData ? (
                <div className="flex flex-col items-center gap-4">
                  <img
                    src={qrData}
                    alt="2FA QR"
                    className="w-40 h-40 bg-white p-2.5 rounded-xl"
                  />
                  <input
                    type="text"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="6-digit code"
                    className={`${inputClass} text-center vv-mono tracking-widest`}
                  />
                  <div className="flex gap-2.5 w-full">
                    <button
                      type="button"
                      onClick={() => setShow2FASetup(false)}
                      className="vv-btn-ghost flex-1 py-2.5 rounded-lg text-xs font-medium cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!otpInput) {
                          toast.error('Enter the code from your app');
                          return;
                        }
                        setIsVerifying2FA(true);
                        try {
                          const res = await profileAPI.verifyTwoFactor({ token: otpInput });
                          setTwoFactorEnabled(true);
                          updateProfile({ twoFactorEnabled: true });
                          setShow2FASetup(false);
                          toast.success(res.data?.message || 'Two-factor enabled');
                        } catch (err) {
                          toast.error(err.response?.data?.message || 'Invalid code');
                        } finally {
                          setIsVerifying2FA(false);
                        }
                      }}
                      className="vv-btn-gold flex-1 py-2.5 rounded-lg text-xs cursor-pointer"
                    >
                      {isVerifying2FA ? 'Verifying...' : 'Verify & enable'}
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-center text-xs text-[#7d7468] py-8">Loading QR code...</p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Disable 2FA Modal */}
      <AnimatePresence>
        {showDisable2FAModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[2500] flex items-center justify-center bg-black/65 backdrop-blur-sm px-4"
          >
            <motion.div
              initial={{ scale: 0.96 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.96 }}
              className="vv-panel rounded-2xl p-6 w-full max-w-md"
            >
              <h3 className="vv-serif text-2xl text-[#f5efe6] mb-2">Disable 2FA</h3>
              <p className="text-xs text-[#b7aea0] mb-4">
                Enter your current 6-digit authenticator code to turn off two-factor protection.
              </p>
              <input
                type="text"
                value={disableOtp}
                onChange={(e) => setDisableOtp(e.target.value)}
                placeholder="6-digit code"
                className={`${inputClass} vv-mono text-center tracking-widest mb-5`}
              />
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowDisable2FAModal(false)}
                  className="vv-btn-ghost flex-1 py-2.5 rounded-lg text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!disableOtp) {
                      toast.error('Enter the code from your app');
                      return;
                    }
                    setIsDisabling2FA(true);
                    try {
                      const res = await profileAPI.disableTwoFactor({ token: disableOtp });
                      setTwoFactorEnabled(false);
                      updateProfile({ twoFactorEnabled: false });
                      setShowDisable2FAModal(false);
                      toast.success(res.data?.message || 'Two-factor disabled');
                    } catch (err) {
                      toast.error(err.response?.data?.message || 'Invalid code');
                    } finally {
                      setIsDisabling2FA(false);
                    }
                  }}
                  className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-medium cursor-pointer"
                >
                  {isDisabling2FA ? 'Processing...' : 'Disable'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Profile;

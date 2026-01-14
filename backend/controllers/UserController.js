import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt.js'
import { OAuth2Client } from "google-auth-library";
import { sendResetEmail, sendWelcomeEmail } from '../utils/email.js';
import { sendResetSMS, sendWelcomeSMS } from '../utils/sendSms.js';

import crypto from 'crypto';
import { profile } from 'console';
import speakeasy from 'speakeasy';
import qrcode from 'qrcode';


const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
// Register a new user
export const registerUser = async (req, res) => {
    
     try {
    const { name, email, password ,phone} = req.body;
   
        const existingUser = await User.findOne({ email });
        console.log('Existing user:', existingUser);
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ 
            name, 
            email, 
            password: hashedPassword,
            phone,
            wallet: 100000 // Starting balance for new users
        });

        const token=generateAccessToken(newUser._id);
        const refreshToken=generateRefreshToken(newUser._id);
newUser.refreshToken=refreshToken;

          await newUser.save();
          res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: 'Lax',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

 await sendWelcomeEmail(email, name);
 await sendWelcomeSMS(phone, name);
       return res.status(201).json({ message: 'User registered successfully', token,user:{
            id: newUser._id,
            name: newUser.name,
            email: newUser.email,
            phone: newUser.phone,
            role: newUser.role,
            wallet: newUser.wallet || 0
        } });
       
    } catch (error) {
       return res.status(500).json({ message: 'Server error' });
    }
};

// Login user
export const loginUser = async (req, res) => {

     try {
    const { email, password } = req.body;
   
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const token=generateAccessToken(user._id);
        const refreshToken=generateRefreshToken(user._id);
        user.refreshToken=refreshToken;
      await User.updateOne(
  { _id: user._id },
  { $set: { refreshToken } }
);

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: 'Lax',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });
        console.log("UPDATED USER:", user);

       return res.status(200).json({ message: 'Login successful', token,user:{
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            wallet: user.wallet
        } });
    }
     catch (error) {
       return res.status(500).json({ message: 'Server error' });
    }
};
//refrshtoken
export const refreshToken = async (req, res) => {
    try {
    const token = req.cookies.refreshToken;
    if (!token) {
        return res.status(401).json({ message: 'No refresh token provided' });
    }
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || user.refreshToken !== token) {
        return res.status(401).json({ message: 'Invalid refresh token' });
    }
    const newAccessToken = generateAccessToken(user._id);
    return res.json({ accessToken: newAccessToken });
} catch (error) {
   return res.status(500).json({ message: 'Server error' });
}
};

export const googleLogin = async (req, res) => {
    try {
          console.log('Google login request body:', req.body);
       const {credential}=req.body;
       const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
       });
       const payload = ticket.getPayload();
       

       let user = await User.findOne({ email: payload.email });
       let isNewUser = false;
         if (!user) {
            isNewUser = true;
          user = new User({
            name: payload.name,
            email: payload.email,
            googleId: payload.sub,
            password:undefined,
            profileImage: payload.picture,
            wallet: 100000 // Starting balance for new users
            });
            await user.save();
        } else if (!user.profileImage && payload.picture) {
      // ✅ fill image for old users
      user.profileImage = payload.picture;
      await user.save();
    }
            const token = generateAccessToken(user._id);
            const refreshToken = generateRefreshToken(user._id);
            user.refreshToken = refreshToken;
            await User.updateOne(
  { _id: user._id },
  { $set: { refreshToken } }
);



            res.cookie('refreshToken', refreshToken, {
                httpOnly: true,
                secure: false,
                sameSite: 'Lax',
            });
console.log('Google login successful for user:', user.email);
           return res.status(isNewUser ? 201 : 200).json({ message:isNewUser ? 'User registered successfully' : 'User logged in successfully', token, user:{
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            wallet: user.wallet,
             profileImage: user.profileImage 
           }});
            
        }catch (error) {
            console.error("GOOGLE LOGIN ERROR:", error); 
           return res.status(500).json({ message: 'Google login error', error: error.message });
        }
};


// Get user profile
export const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(200).json(user);
    } catch (error) {
        return res.status(500).json({ message: 'Server error' });
    }
};

// Update user profile
export const updateUserProfile = async (req, res) => {
    try {
     
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        const { name, phone } = req.body;
        if (name) user.name = name;
        if (phone) user.phone = phone;

        // Handle profile image upload
        // CloudinaryStorage uses req.file.path for the secure URL
        if (req.file) {
            user.profileImage = req.file.path;
            console.log("Profile image updated to:", user.profileImage);
        }

        await user.save();
        console.log("Profile updated successfully");
        
        return res.status(200).json({ 
            message: 'Profile updated successfully', 
            user: {
                id: user._id,
                name: user.name,
                phone: user.phone,
                email: user.email,
                profileImage: user.profileImage,
                wallet: user.wallet
            } 
        });
    } catch (error) {
        console.error("Profile update error:", error);
        return res.status(500).json({ message: 'Server error', error: error.message });
    }
};
// Update user password


export const sendResetCode = async (req, res) => {

    try {
  let { email, phone } = req.body;
if (email) email = email.trim().toLowerCase();

const orConditions = [];
if (email) orConditions.push({ email });
if (phone) orConditions.push({ phone });

const user = await User.findOne({
  $or: orConditions,
});

  if (!user) {
    return res.json({
      message: "If account exists, reset code has been sent",
    });
  }

     if (user.resetPasswordExpire && user.resetPasswordExpire > Date.now()) {
      return res.status(429).json({
        message: "Please wait before requesting another code",
      });
    }

  const resetCode = Math.floor(100000 + Math.random() * 900000).toString();

  user.resetPasswordCode = crypto
    .createHash("sha256")
    .update(resetCode)
    .digest("hex");

user.resetPasswordExpire = new Date(Date.now() + 10 * 60 * 1000);



    await User.updateOne(
  { _id: user._id },
  {
    $set: {
      resetPasswordCode: user.resetPasswordCode,
      resetPasswordExpire: Date.now() + 10 * 60 * 1000
    }
  }
);


  // Send email
if (email) {
  sendResetEmail(email, resetCode)
    .catch(err => console.error("❌ Email failed:", err.message));
}

if (phone) {
  sendResetSMS(phone, resetCode)
    .catch(err => console.error("❌ SMS failed:", err.message));
}

  res.json({
    message: "Reset code sent successfully",
  });
} catch (error) {
   return res.status(500).json({ message: 'Server error' });
}
};

export const verifyResetCode = async (req, res) => {
    try {
  let { email, phone, code } = req.body;

  if (!code  || (!email && !phone)) {
      return res.status(400).json({
        message: "Email and code are required",
      });
    }

      if (email) email = email.trim().toLowerCase();
  const hashedCode = crypto
    .createHash("sha256")
    .update(code)
    .digest("hex");
console.log("HASHED CODE:", hashedCode);

  const query = {
      resetPasswordCode: hashedCode,
      resetPasswordExpire: { $gt: new Date() },
    };
     if (email) query.email = email;
    if (phone) query.phone = phone;

    console.log("VERIFY QUERY:", query);

  const user = await User.findOne(query);

  const userByEmail = await User.findOne({ email });




  if (!user) {
    return res.status(400).json({
      message: "Invalid or expired reset code",
    });
  }
    const resetToken = jwt.sign(
      { id: user._id },
      process.env.JWT_RESET_SECRET,
      { expiresIn: "5m" }
    );
       user.resetPasswordCode = undefined;
    user.resetPasswordExpire = undefined;
  await User.updateOne(
  { _id: user._id },
  {
    $unset: {
      resetPasswordCode: "",
      resetPasswordExpire: ""
    }
  }
);
  res.json({ message: "Code verified", resetToken });
} catch (error) {
      console.error("VERIFY RESET ERROR:", error);
  return res.status(500).json({
    message: "Server error",
    error: error.message,
  });
}
};
export const resetPassword = async (req, res) => {
     try {
    const { resetToken, newPassword } = req.body;
   const decoded = jwt.verify(resetToken, process.env.JWT_RESET_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
        return res.status(400).json({ message: 'Invalid token' });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.resetPasswordCode = undefined;
    user.resetPasswordExpire = undefined;
    user.refreshToken = undefined; 
   await User.updateOne(
  { _id: user._id },
  {
    $set: { password: hashedPassword },
    $unset: {
      resetPasswordCode: "",
      resetPasswordExpire: "",
      refreshToken: ""
    }
  }
);

   return res.status(200).json({ message: 'Password reset successfully' });
} catch (error) {
   return res.status(500).json({ message: 'Server error' });
}
};

// Change password for authenticated user
export const changePassword = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new passwords are required' });
    }
    if(currentPassword === newPassword){
      return res.status(400).json({ message: 'New password must be different from current password' });
    }
    if(newPassword.length < 6){
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }
    //strong password check can be added here
    if(!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword)){
      return res.status(400).json({ message: 'Password must contain uppercase, lowercase letters and numbers' });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // If user has no password (social login), disallow change
    if (!user.password) {
      return res.status(400).json({ message: 'Password change not available for social login accounts' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' });

    const hashed = await bcrypt.hash(newPassword, 10);
    user.password = hashed;
    // optional: invalidate refresh token
    user.refreshToken = undefined;
    await user.save();

    return res.status(200).json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Toggle two-factor authentication flag (simple enable/disable)
export const toggleTwoFactor = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const { enable } = req.body;
    if (typeof enable !== 'boolean') return res.status(400).json({ message: 'Invalid payload' });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.twoFactorEnabled = enable;
    await user.save();

    return res.status(200).json({ message: `Two-factor authentication ${enable ? 'enabled' : 'disabled'}`, twoFactorEnabled: user.twoFactorEnabled });
  } catch (error) {
    console.error('Toggle 2FA error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Generate a temporary secret and QR code for enabling 2FA
export const twoFactorSetup = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
   

    const secret = speakeasy.generateSecret({ length: 20, name: `AiAstrotalk:${user.email || user._id}` });

    // store temp secret (base32)
    user.twoFactorTempSecret = secret.base32;
    await user.save();

    const otpauth = secret.otpauth_url;
  

    const qrDataUrl = await qrcode.toDataURL(otpauth);
  

    return res.status(200).json({ otpauth, qr: qrDataUrl });
  } catch (error) {
    console.error('2FA setup error:', error?.message || error);
    return res.status(500).json({ message: 'Server error', error: error?.message });
  }
};

// Verify token provided by user to enable 2FA
export const verifyTwoFactor = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const { token } = req.body;
    if (!token) return res.status(400).json({ message: 'Token required' });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const tempSecret = user.twoFactorTempSecret;
   
    if (!tempSecret) return res.status(400).json({ message: 'No pending 2FA setup found' });

    const verified = speakeasy.totp.verify({ secret: tempSecret, encoding: 'base32', token, window: 1 });
    if (!verified) return res.status(400).json({ message: 'Invalid token' });

    // Save as active secret
    user.twoFactorSecret = tempSecret;
    user.twoFactorTempSecret = undefined;
    user.twoFactorEnabled = true;
    await user.save();

    return res.status(200).json({ message: 'Two-factor enabled', twoFactorEnabled: true });
  } catch (error) {
    console.error('2FA verify error:', error?.message || error);
    return res.status(500).json({ message: 'Server error', error: error?.message });
  }
};

// Disable 2FA using current TOTP token
export const disableTwoFactor = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const { token } = req.body;
    if (!token) return res.status(400).json({ message: 'Token required' });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const secret = user.twoFactorSecret;
    
    if (!secret) return res.status(400).json({ message: '2FA not enabled' });

    const verified = speakeasy.totp.verify({ secret, encoding: 'base32', token, window: 1 });
    if (!verified) return res.status(400).json({ message: 'Invalid token' });

    user.twoFactorEnabled = false;
    user.twoFactorSecret = undefined;
    await user.save();

    return res.status(200).json({ message: 'Two-factor disabled', twoFactorEnabled: false });
  } catch (error) {
    console.error('2FA disable error:', error?.message || error);
    return res.status(500).json({ message: 'Server error', error: error?.message });
  }
};

// // Unprotected test endpoint to verify speakeasy + qrcode generation (for debugging)
// export const twoFactorTest = async (req, res) => {
//   try {
//     const secret = speakeasy.generateSecret({ length: 20, name: `AiAstrotalk:debug` });
//     const otpauth = secret.otpauth_url;
//     const qrDataUrl = await qrcode.toDataURL(otpauth);
//     return res.status(200).json({ otpauth, qr: qrDataUrl });
//   } catch (error) {
//     console.error('2FA test error:', error?.message || error);
//     return res.status(500).json({ message: '2FA test failed', error: error?.message });
//   }
// };

// Add funds to user wallet
export const addToWallet = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        const { amount } = req.body;
        if(!amount || amount <= 0){
            return res.status(400).json({ message: 'Invalid amount' });
        }
        user.wallet += amount;
        await user.save();
        return res.status(200).json({ message: 'Wallet updated successfully', wallet: user.wallet });
    } catch (error) {
        return res.status(500).json({ message: 'Server error' });
    }
};

// Get user wallet balance
export const getWalletBalance = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(200).json({ wallet: user.wallet });
    } catch (error) {
        return res.status(500).json({ message: 'Server error' });
    }
};

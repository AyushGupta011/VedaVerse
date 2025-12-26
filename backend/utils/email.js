import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendResetEmail = async (email, code) => {
  const htmlTemplate = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Password Reset - VedaVerse</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }
        
        .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 40px 20px;
        }
        
        .email-wrapper {
            background: white;
            border-radius: 20px;
            overflow: hidden;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            position: relative;
        }
        
        .header {
            background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
            padding: 40px 30px;
            text-align: center;
            position: relative;
            overflow: hidden;
        }
        
        .header::before {
            content: '✦✦✦';
            position: absolute;
            top: 10px;
            left: 0;
            right: 0;
            font-size: 60px;
            color: rgba(255, 255, 255, 0.1);
            letter-spacing: 20px;
        }
        
        .logo {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 15px;
            margin-bottom: 20px;
            position: relative;
            z-index: 1;
        }
        
        .logo-icon {
            width: 60px;
            height: 60px;
            background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 28px;
            color: white;
            font-weight: bold;
        }
        
        .logo-text {
            font-size: 36px;
            font-weight: 800;
            color: white;
            letter-spacing: -0.5px;
        }
        
        .content {
            padding: 40px 30px;
            background: #f8fafc;
        }
        
        .greeting {
            color: #334155;
            font-size: 24px;
            font-weight: 700;
            margin-bottom: 20px;
        }
        
        .message {
            color: #64748b;
            font-size: 16px;
            line-height: 1.6;
            margin-bottom: 30px;
        }
        
        .code-container {
            background: white;
            border-radius: 12px;
            padding: 25px;
            text-align: center;
            margin: 30px 0;
            border: 2px solid #e2e8f0;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
        }
        
        .code-label {
            color: #64748b;
            font-size: 14px;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 15px;
            font-weight: 600;
        }
        
        .code {
            font-size: 48px;
            font-weight: 800;
            color: #0f172a;
            letter-spacing: 8px;
            background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            margin: 15px 0;
            font-family: 'Inter', monospace;
        }
        
        .expiry {
            color: #ef4444;
            font-size: 14px;
            font-weight: 600;
            margin-top: 15px;
            padding: 8px 16px;
            background: #fef2f2;
            border-radius: 6px;
            display: inline-block;
        }
        
        .instructions {
            background: white;
            border-radius: 12px;
            padding: 25px;
            margin: 30px 0;
            border-left: 4px solid #3b82f6;
        }
        
        .instruction-title {
            color: #1e40af;
            font-size: 16px;
            font-weight: 700;
            margin-bottom: 15px;
        }
        
        .instruction-list {
            color: #475569;
            font-size: 14px;
            line-height: 1.6;
            margin: 0;
            padding-left: 20px;
        }
        
        .instruction-list li {
            margin-bottom: 10px;
        }
        
        .security-note {
            background: #f0f9ff;
            border-radius: 12px;
            padding: 20px;
            margin: 30px 0;
            border: 1px solid #bae6fd;
        }
        
        .security-title {
            color: #0369a1;
            font-size: 14px;
            font-weight: 700;
            margin-bottom: 10px;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        .security-text {
            color: #0c4a6e;
            font-size: 13px;
            line-height: 1.5;
            margin: 0;
        }
        
        .button {
            display: inline-block;
            background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
            color: white;
            text-decoration: none;
            padding: 16px 40px;
            border-radius: 10px;
            font-weight: 700;
            font-size: 16px;
            margin: 20px 0;
            border: none;
            cursor: pointer;
            transition: transform 0.2s, box-shadow 0.2s;
        }
        
        .button:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 25px rgba(251, 191, 36, 0.3);
        }
        
        .footer {
            background: #0f172a;
            padding: 30px;
            text-align: center;
            border-top: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .footer-text {
            color: #cbd5e1;
            font-size: 14px;
            line-height: 1.6;
            margin-bottom: 20px;
        }
        
        .footer-links {
            display: flex;
            justify-content: center;
            gap: 30px;
            margin-top: 20px;
        }
        
        .footer-link {
            color: #94a3b8;
            text-decoration: none;
            font-size: 13px;
            transition: color 0.2s;
        }
        
        .footer-link:hover {
            color: #fbbf24;
        }
        
        .social-links {
            display: flex;
            justify-content: center;
            gap: 20px;
            margin-top: 25px;
        }
        
        .social-icon {
            width: 40px;
            height: 40px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            text-decoration: none;
            transition: background 0.2s;
        }
        
        .social-icon:hover {
            background: #fbbf24;
        }
        
        .copyright {
            color: #64748b;
            font-size: 12px;
            margin-top: 30px;
        }
        
        .stars {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            pointer-events: none;
        }
        
        .star {
            position: absolute;
            background: white;
            border-radius: 50%;
            opacity: 0;
            animation: twinkle 3s infinite;
        }
        
        @keyframes twinkle {
            0%, 100% { opacity: 0; }
            50% { opacity: 0.8; }
        }
        
        @media (max-width: 600px) {
            .container {
                padding: 20px 15px;
            }
            
            .header {
                padding: 30px 20px;
            }
            
            .logo {
                flex-direction: column;
                gap: 10px;
            }
            
            .logo-text {
                font-size: 28px;
            }
            
            .content {
                padding: 30px 20px;
            }
            
            .code {
                font-size: 36px;
                letter-spacing: 6px;
            }
            
            .footer-links {
                flex-direction: column;
                gap: 15px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="email-wrapper">
            <!-- Animated stars background -->
            <div class="stars" id="stars"></div>
            
            <!-- Header -->
            <div class="header">
                <div class="logo">
                    <div class="logo-icon">✦</div>
                    <div class="logo-text">VedaVerse</div>
                </div>
                <h1 style="color: white; font-size: 24px; margin: 0; position: relative; z-index: 1;">
                    Password Reset
                </h1>
                <p style="color: #cbd5e1; margin-top: 10px; position: relative; z-index: 1;">
                    Reconnect with your cosmic journey
                </p>
            </div>
            
            <!-- Content -->
            <div class="content">
                <h2 class="greeting">Hello Cosmic Traveler,</h2>
                
                <p class="message">
                    We received a request to reset your password for your VedaVerse account. 
                    To complete the process, please use the verification code below:
                </p>
                
                <div class="code-container">
                    <div class="code-label">Your Reset Code</div>
                    <div class="code">${code}</div>
                    <div class="expiry">⏳ Expires in 10 minutes</div>
                </div>
                
                <div style="text-align: center;">
                    <a href="${process.env.FRONTEND_URL}/reset-password?code=${code}" class="button">
                        Reset Password
                    </a>
                </div>
                
                <div class="instructions">
                    <div class="instruction-title">📋 How to use this code:</div>
                    <ol class="instruction-list">
                        <li>Go to the VedaVerse website and navigate to the password reset page</li>
                        <li>Enter the code above when prompted</li>
                        <li>Create a strong new password for your account</li>
                        <li>Return to your cosmic exploration!</li>
                    </ol>
                </div>
                
                <div class="security-note">
                    <div class="security-title">
                        <span>🔒 Security Notice</span>
                    </div>
                    <p class="security-text">
                        For your security, this code will expire in 10 minutes. 
                        If you didn't request this password reset, please ignore this email or contact our support team immediately.
                    </p>
                </div>
                
                <p class="message" style="margin-bottom: 0;">
                    Need help? Our cosmic support team is always here to assist you on your journey.
                </p>
            </div>
            
            <!-- Footer -->
            <div class="footer">
                <p class="footer-text">
                    VedaVerse · Cosmic Guidance for Modern Souls<br>
                    Unlock your potential with AI-powered astrology
                </p>
                
                <div class="social-links">
                    <a href="https://twitter.com/vedaverse" class="social-icon">𝕏</a>
                    <a href="https://facebook.com/vedaverse" class="social-icon">f</a>
                    <a href="https://instagram.com/vedaverse" class="social-icon">📷</a>
                    <a href="https://discord.gg/vedaverse" class="social-icon">◈</a>
                </div>
                
                <div class="footer-links">
                    <a href="${process.env.FRONTEND_URL}/privacy" class="footer-link">Privacy Policy</a>
                    <a href="${process.env.FRONTEND_URL}/terms" class="footer-link">Terms of Service</a>
                    <a href="${process.env.FRONTEND_URL}/support" class="footer-link">Support Center</a>
                    <a href="${process.env.FRONTEND_URL}" class="footer-link">Visit Website</a>
                </div>
                
                <div class="copyright">
                    © ${new Date().getFullYear()} VedaVerse. All rights reserved.<br>
                    This email was sent to ${email}
                </div>
            </div>
        </div>
    </div>
    
    <script>
        // Generate animated stars
        const starsContainer = document.getElementById('stars');
        for (let i = 0; i < 50; i++) {
            const star = document.createElement('div');
            star.className = 'star';
            star.style.left = Math.random() * 100 + '%';
            star.style.top = Math.random() * 100 + '%';
            star.style.width = (Math.random() * 3 + 1) + 'px';
            star.style.height = star.style.width;
            star.style.animationDelay = (Math.random() * 3) + 's';
            starsContainer.appendChild(star);
        }
    </script>
</body>
</html>
  `;

  const textTemplate = `
Password Reset Request - VedaVerse

Hello Cosmic Traveler,

We received a request to reset your password for your VedaVerse account.

Your reset code is: ${code}

This code will expire in 10 minutes.

To reset your password:
1. Go to ${process.env.FRONTEND_URL}/reset-password
2. Enter the code: ${code}
3. Create a strong new password

If you didn't request this password reset, please ignore this email.

For assistance, contact our support team.

--
VedaVerse
Cosmic Guidance for Modern Souls
${process.env.FRONTEND_URL}
  `;

  await transporter.sendMail({
    from: `"VedaVerse Astrology" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "🔮 Your VedaVerse Password Reset Code",
    text: textTemplate,
    html: htmlTemplate,
  });
};

// Optional: Send welcome email with similar styling
export const sendWelcomeEmail = async (email, name) => {
  const htmlTemplate = `
<!DOCTYPE html>
<html>
<head>
    <style>
        /* Same styles as above, with minor adjustments */
        .welcome-message {
            color: #334155;
            font-size: 20px;
            font-weight: 600;
            margin-bottom: 20px;
        }
        .benefits {
            background: #f0f9ff;
            border-radius: 12px;
            padding: 25px;
            margin: 30px 0;
        }
        .benefit-item {
            display: flex;
            align-items: center;
            gap: 15px;
            margin-bottom: 15px;
            color: #475569;
        }
    </style>
</head>
<body>
    <!-- Similar structure with welcome-specific content -->
    <div class="email-wrapper">
        <div class="header">
            <div class="logo">
                <div class="logo-icon">✨</div>
                <div class="logo-text">VedaVerse</div>
            </div>
            <h1 style="color: white; font-size: 24px; margin: 0;">
                Welcome to Your Cosmic Journey!
            </h1>
        </div>
        <div class="content">
            <h2 class="welcome-message">Hello ${name},</h2>
            <p class="message">Welcome to VedaVerse! We're thrilled to have you join our cosmic community.</p>
            <!-- Add welcome benefits and next steps -->
        </div>
    </div>
</body>
</html>
  `;

  await transporter.sendMail({
    from: `"VedaVerse Astrology" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "✨ Welcome to VedaVerse - Your Cosmic Journey Begins!",
    html: htmlTemplate,
  });
};
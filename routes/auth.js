const express = require('express');
const router = express.Router();
const { sendOTPEmail } = require('../utils/emailService');

// In-memory OTP storage (consider using Redis or Firestore for production)
const otpStore = new Map();

// Generate a 6-digit OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// Send OTP
router.post('/send-otp', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ success: false, message: 'Email is required' });
  }

  const otp = generateOTP();
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

  otpStore.set(email, { otp, expiresAt });

  const result = await sendOTPEmail(email, otp);

  if (result.success) {
    res.status(200).json({ success: true, message: 'OTP sent successfully' });
  } else {
    res.status(500).json({ success: false, message: 'Failed to send OTP', error: result.error });
  }
});

// Verify OTP
router.post('/verify-otp', (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ success: false, message: 'Email and OTP are required' });
  }

  const storedData = otpStore.get(email);

  if (!storedData) {
    return res.status(400).json({ success: false, message: 'No OTP found for this email' });
  }

  if (Date.now() > storedData.expiresAt) {
    otpStore.delete(email);
    return res.status(400).json({ success: false, message: 'OTP has expired' });
  }

  if (storedData.otp === otp) {
    otpStore.delete(email); // OTP used, delete it
    res.status(200).json({ success: true, message: 'OTP verified successfully' });
  } else {
    res.status(400).json({ success: false, message: 'Invalid OTP' });
  }
});


// --- MOBILE OTP ---

// POST /api/auth/send-mobile-otp
router.post('/send-mobile-otp', async (req, res) => {
    try {
        const { mobile } = req.body;
        if (!mobile) return res.status(400).json({ message: 'Mobile number is required' });

        const otp = generateOTP();
        const expires = Date.now() + 10 * 60 * 1000; // 10 mins

        otpStore.set(mobile, { otp, expires });

        // Placeholder for real SMS service
        console.log(`[SMS MOCK] Sending OTP ${otp} to ${mobile}`);
        
        res.status(200).json({ 
            success: true, 
            message: 'OTP sent to mobile successfully',
            debug_otp: process.env.NODE_ENV === 'development' ? otp : undefined 
        });
    } catch (error) {
        console.error('Send mobile OTP error:', error);
        res.status(500).json({ message: 'Failed to send OTP to mobile' });
    }
});

// POST /api/auth/verify-mobile-otp
router.post('/verify-mobile-otp', async (req, res) => {
    try {
        const { mobile, otp } = req.body;
        if (!mobile || !otp) return res.status(400).json({ message: 'Mobile and OTP are required' });

        const storedData = otpStore.get(mobile);
        if (!storedData) return res.status(400).json({ message: 'OTP not found' });

        if (Date.now() > storedData.expires) {
            otpStore.delete(mobile);
            return res.status(410).json({ message: 'OTP expired' });
        }

        if (storedData.otp !== otp) {
            return res.status(401).json({ message: 'Invalid OTP' });
        }

        otpStore.delete(mobile);
        res.status(200).json({ success: true, message: 'Mobile verified successfully' });
    } catch (error) {
        console.error('Verify mobile OTP error:', error);
        res.status(500).json({ message: 'Mobile verification failed' });
    }
});

module.exports = router;

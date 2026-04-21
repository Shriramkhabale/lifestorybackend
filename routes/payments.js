const express = require('express');
const router = express.Router();

// Mock payment verification / order creation
// In production, use razorpay / stripe SDKs

// POST /api/payment/razorpay/create-order
router.post('/razorpay/create-order', async (req, res) => {
    try {
        const { amount, currency, receipt } = req.body;
        
        // Mock order object
        const order = {
            id: 'order_' + Date.now(),
            amount: amount,
            currency: currency || 'INR',
            receipt: receipt,
            status: 'created'
        };

        console.log(`[Payment MOCK] Created Razorpay order: ${order.id} for ${amount} ${currency}`);
        
        res.status(200).json(order);
    } catch (error) {
        console.error('Create Razorpay order error:', error);
        res.status(500).json({ message: 'Failed to create payment order' });
    }
});

// POST /api/payment/razorpay/verify
router.post('/razorpay/verify', async (req, res) => {
    try {
        const { orderId, paymentId, signature } = req.body;
        
        // In real app: verify signature using HMAC
        console.log(`[Payment MOCK] Verifying Razorpay payment: ${paymentId}`);
        
        res.status(200).json({
            success: true,
            message: 'Payment verified successfully',
            paymentId,
            orderId
        });
    } catch (error) {
        console.error('Verify Razorpay payment error:', error);
        res.status(500).json({ message: 'Payment verification failed' });
    }
});

// POST /api/payment/stripe/create-checkout
router.post('/stripe/create-checkout', async (req, res) => {
    try {
        const { planId, userEmail } = req.body;
        
        console.log(`[Payment MOCK] Creating Stripe checkout for ${planId} (${userEmail})`);
        
        res.status(200).json({
            id: 'cs_test_' + Date.now(),
            url: 'https://checkout.stripe.com/pay/mock'
        });
    } catch (error) {
        console.error('Create Stripe checkout error:', error);
        res.status(500).json({ message: 'Failed to create checkout session' });
    }
});

module.exports = router;

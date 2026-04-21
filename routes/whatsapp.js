const express = require('express');
const router = express.Router();

// POST /api/whatsapp/send
router.post('/send', async (req, res) => {
    try {
        const { to, message } = req.body;
        
        console.log(`[WhatsApp MOCK] Sending message to ${to}: ${message}`);
        
        // In real app, integrate with Twilio or WhatsApp Business API
        
        res.status(200).json({
            success: true,
            message: 'WhatsApp message sent successfully (Mock)',
            messageId: 'wa_' + Date.now()
        });
    } catch (error) {
        console.error('WhatsApp send error:', error);
        res.status(500).json({ message: 'Failed to send WhatsApp message' });
    }
});

module.exports = router;

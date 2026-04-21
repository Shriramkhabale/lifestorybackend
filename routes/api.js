const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const audioController = require('../controllers/audioController');

// Health check endpoint
router.get('/health', (req, res) => {
    res.status(200).json({
        status: 'success',
        message: 'Server is healthy',
        timestamp: new Date().toISOString()
    });
});

// AI endpoints
router.post('/chat', aiController.handleChat);
router.post('/ai/translate', aiController.translate);

// Specific provider endpoints
router.post('/openai', (req, res, next) => {
    req.body.provider = 'openai';
    aiController.handleChat(req, res, next);
});

router.post('/gemini', (req, res, next) => {
    req.body.provider = 'gemini';
    aiController.handleChat(req, res, next);
});

router.post('/claude', (req, res, next) => {
    req.body.provider = 'claude';
    aiController.handleChat(req, res, next);
});

// Audio/Speech routes
router.post('/audio/speech', audioController.generateSpeech);
router.get('/audio/voices', audioController.getVoices);

// Multer setup for voice cloning (memory storage)
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });
router.post('/audio/add-voice', upload.single('sample'), audioController.addVoice);


module.exports = router;

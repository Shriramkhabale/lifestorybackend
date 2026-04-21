const axios = require('axios');

/**
 * Controller to handle Audio/ElevenLabs requests
 */

/**
 * Proxies Text-to-Speech requests to ElevenLabs
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.generateSpeech = async (req, res, next) => {
    try {
        const { text, voice_id, settings } = req.body;
        const voiceId = voice_id || '21m00Tcm4TlvDq8ikWAM'; // Default Rachel voice
        
        if (!text) {
            return res.status(400).json({
                status: 'error',
                message: 'Text is required'
            });
        }

        const apiKey = process.env.ELEVENLABS_API_KEY;
        if (!apiKey) {
            return res.status(500).json({
                status: 'error',
                message: 'ElevenLabs API Key is not configured.'
            });
        }

        const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`;

        const payload = {
            text: text,
            model_id: 'eleven_multilingual_v2',
            voice_settings: settings || {
                stability: 0.5,
                similarity_boost: 0.5,
                style: 0.0,
                use_speaker_boost: true
            }
        };

        const response = await axios.post(url, payload, {
            headers: {
                'xi-api-key': apiKey,
                'Content-Type': 'application/json',
                'Accept': 'audio/mpeg'
            },
            responseType: 'arraybuffer'
        });


        // Convert the binary audio data to base64
        const audioBuffer = Buffer.from(response.data, 'binary');
        const base64Audio = audioBuffer.toString('base64');

        return res.status(200).json({
            success: true,
            audioContent: base64Audio,
            format: 'audio/mpeg'
        });

    } catch (error) {
        console.error('ElevenLabs Speech Error:', error.response?.data ? error.response.data.toString() : error.message);
        
        const statusCode = error.response?.status || 500;
        let errorMessage = 'Error generating speech';
        
        if (error.response?.data) {
            try {
                const errorData = JSON.parse(Buffer.from(error.response.data).toString());
                errorMessage = errorData.detail?.message || errorMessage;
            } catch (e) {
                // Not JSON
            }
        }

        res.status(statusCode).json({
            status: 'error',
            message: errorMessage
        });
    }
};

/**
 * Fetches available voices from ElevenLabs API
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getVoices = async (req, res, next) => {
    try {
        const apiKey = process.env.ELEVENLABS_API_KEY;
        if (!apiKey) {
            return res.status(500).json({
                status: 'error',
                message: 'ElevenLabs API Key is not configured.'
            });
        }

        const response = await axios.get('https://api.elevenlabs.io/v1/voices', {
            headers: {
                'xi-api-key': apiKey,
                'Accept': 'application/json'
            }
        });

        return res.status(200).json(response.data);

    } catch (error) {
        console.error('ElevenLabs GetVoices Error:', error.response?.data || error.message);
        const statusCode = error.response?.status || 500;
        res.status(statusCode).json({
            status: 'error',
            message: 'Error fetching voices',
            details: error.response?.data || null
        });
    }
};

/**
 * Adds a new cloned voice to ElevenLabs
 * @param {Object} req - Express request object (must contain file and name)
 */
exports.addVoice = async (req, res, next) => {
    try {
        const apiKey = process.env.ELEVENLABS_API_KEY;
        console.log('--- ElevenLabs AddVoice Request ---');
        console.log('API Key configured:', !!apiKey);
        if (apiKey) console.log('API Key starts with:', apiKey.substring(0, 5) + '...');
        
        const { name, description } = req.body;
        const file = req.file;

        if (!apiKey) {
            console.error('AddVoice Error: Missing API Key');
            return res.status(500).json({ status: 'error', message: 'ElevenLabs API Key is not configured in Vercel environment variables.' });
        }

        if (!file || !name) {
            return res.status(400).json({ status: 'error', message: 'Voice name and sample file are required' });
        }

        const FormData = require('form-data');
        const form = new FormData();
        form.append('name', name);
        form.append('description', description || 'Cloned via LifeStory App');
        form.append('files', file.buffer, {
            filename: file.originalname,
            contentType: file.mimetype,
        });

        const response = await axios.post('https://api.elevenlabs.io/v1/voices/add', form, {
            headers: {
                ...form.getHeaders(),
                'xi-api-key': apiKey,
            }
        });

        console.log('AddVoice Success:', response.data.voice_id);
        return res.status(200).json({
            success: true,
            voice_id: response.data.voice_id,
            name: name
        });

    } catch (error) {
        const errorData = error.response?.data ? (Buffer.isBuffer(error.response.data) ? error.response.data.toString() : error.response.data) : error.message;
        console.error('ElevenLabs AddVoice Error Detail:', errorData);
        
        res.status(error.response?.status || 500).json({
            status: 'error',
            message: 'Error cloning voice',
            details: errorData
        });
    }
};


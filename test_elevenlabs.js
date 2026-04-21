const axios = require('axios');
const dotenv = require('dotenv');
const fs = require('fs');

// Load environment variables
dotenv.config();

/**
 * Test ElevenLabs API integration
 */
async function testElevenLabs() {
    console.log('--- ElevenLabs API Test ---');
    
    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
        console.error('❌ ELEVENLABS_API_KEY is not defined in .env');
        return;
    }

    try {
        // 1. Test Fetching Voices
        console.log('\n1. Fetching available voices...');
        const voicesResponse = await axios.get('https://api.elevenlabs.io/v1/voices', {
            headers: { 'xi-api-key': apiKey }
        });
        
        console.log(`✅ Successfully fetched ${voicesResponse.data.voices.length} voices.`);
        const rachel = voicesResponse.data.voices.find(v => v.name === 'Rachel');
        const voiceId = rachel ? rachel.voice_id : voicesResponse.data.voices[0].voice_id;
        console.log(`Using Voice: ${rachel ? rachel.name : 'First available'} (${voiceId})`);

        // 2. Test Text-to-Speech
        console.log('\n2. Testing Text-to-Speech generation...');
        const ttsUrl = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`;
        const payload = {
            text: "Hello! This is a test of the LifeStory AI ElevenLabs integration. Your audio book system is now running on Nodejs.",
            model_id: "eleven_multilingual_v2",
            voice_settings: {
                stability: 0.5,
                similarity_boost: 0.5
            }
        };

        const ttsResponse = await axios.post(ttsUrl, payload, {
            headers: {
                'xi-api-key': apiKey,
                'Content-Type': 'application/json',
                'Accept': 'audio/mpeg'
            },
            responseType: 'arraybuffer'
        });

        console.log('✅ Successfully generated audio content.');
        console.log(`Audio length: ${ttsResponse.data.length} bytes`);

        // 3. Save to a temporary file to verify
        const testFile = 'elevenlabs_test.mp3';
        fs.writeFileSync(testFile, ttsResponse.data);
        console.log(`✅ Saved test audio to ${testFile}`);
        console.log('\n--- Test Completed Successfully ---');

    } catch (error) {
        console.error('❌ Test failed!');
        if (error.response) {
            console.error('Status:', error.response.status);
            try {
                const errorData = JSON.parse(error.response.data.toString());
                console.error('Error Details:', errorData.detail?.message || errorData);
            } catch (e) {
                console.error('Error Body:', error.response.data.toString());
            }
        } else {
            console.error('Error:', error.message);
        }
    }
}

testElevenLabs();

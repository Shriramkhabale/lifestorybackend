const axios = require('axios');
require('dotenv').config();

async function testClaude() {
    const apiKey = process.env.CLAUDE_API_KEY;
    if (!apiKey) {
        console.error("Claude API Key not found in .env");
        return;
    }

    try {
        console.log("Testing Claude Key...");
        const response = await axios.post(
            'https://api.anthropic.com/v1/messages',
            {
                model: 'claude-3-haiku-20240307',
                max_tokens: 10,
                messages: [{ role: 'user', content: 'Say hello!' }]
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': apiKey,
                    'anthropic-version': '2023-06-01'
                }
            }
        );
        console.log("Response:", response.data.content[0].text);
        console.log("Claude Check: SUCCESS");
    } catch (error) {
        console.error("Claude Check: FAILED");
        console.error("Error:", error.response?.data || error.message);
    }
}

testClaude();

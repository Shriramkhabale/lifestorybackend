const axios = require('axios');
require('dotenv').config();

async function testOpenAI() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
        console.error("OpenAI API Key not found in .env");
        return;
    }

    try {
        console.log("Testing OpenAI Key...");
        const response = await axios.post(
            'https://api.openai.com/v1/chat/completions',
            {
                model: 'gpt-3.5-turbo',
                messages: [{ role: 'user', content: 'Say hello!' }],
                max_tokens: 10
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                }
            }
        );
        console.log("Response:", response.data.choices[0].message.content);
        console.log("OpenAI Check: SUCCESS");
    } catch (error) {
        console.error("OpenAI Check: FAILED");
        console.error("Error:", error.response?.data || error.message);
    }
}

testOpenAI();

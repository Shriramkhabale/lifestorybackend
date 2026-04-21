const axios = require('axios');
const { GoogleGenerativeAI } = require("@google/generative-ai");

/**
 * Controller to handle AI chat requests
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
exports.handleChat = async (req, res, next) => {
    try {
        let { message, history, systemPrompt, provider = 'openai', model: requestedModel, messages } = req.body;

        // Compatibility for OpenAI style messages array if message is missing
        if (!message && messages && Array.isArray(messages) && messages.length > 0) {
            const lastMessage = messages[messages.length - 1];
            if (lastMessage.role === 'user' || !lastMessage.role) {
                message = lastMessage.content || lastMessage.text;
            }
            if (!history && messages.length > 1) {
                history = messages.slice(0, -1).map(m => ({
                    role: m.role || (m.parts ? 'user' : 'assistant'),
                    content: m.content || (m.parts ? m.parts[0].text : '')
                }));
            }
        }

        // Final check for message
        if (!message) {
            return res.status(400).json({
                status: 'error',
                message: 'Message is required'
            });
        }

        // Handle Gemini provider
        if (provider === 'gemini') {
            const geminiKey = process.env.GEMINI_API_KEY;

            if (!geminiKey) {
                return res.status(500).json({
                    status: 'error',
                    message: 'Gemini API key is not configured.'
                });
            }

            const genAI = new GoogleGenerativeAI(geminiKey);
            const model = genAI.getGenerativeModel({
                model: requestedModel || "gemini-2.0-flash",
                systemInstruction: systemPrompt
            });

            // Convert history to Gemini-style
            const contents = [];
            if (history && Array.isArray(history)) {
                history.forEach(item => {
                    contents.push({
                        role: item.role === 'assistant' ? 'model' : 'user',
                        parts: [{ text: item.content || item.text || '' }]
                    });
                });
            }

            const chat = model.startChat({
                history: contents,
            });

            const result = await chat.sendMessage(message);
            const response = await result.response;
            const text = response.text();

            return res.status(200).json({
                status: 'success',
                data: {
                    reply: text,
                    model: requestedModel || 'gemini-2.0-flash',
                    provider: 'gemini'
                },
                // Compatibility layers
                content: [{ text: text }],
                choices: [{ message: { content: text } }]
            });
        }

        // Handle Claude provider
        if (provider === 'claude') {
            const claudeKey = process.env.CLAUDE_API_KEY || process.env.ANTHROPIC_API_KEY;

            if (!claudeKey) {
                console.error('❌ Claude API configuration error: No API key found in CLAUDE_API_KEY or ANTHROPIC_API_KEY');
                return res.status(500).json({
                    status: 'error',
                    message: 'Claude API key is not configured.'
                });
            }

            const response = await axios.post(
                'https://api.anthropic.com/v1/messages',
                {
                    model: requestedModel || 'claude-3-haiku-20240307',
                    max_tokens: 4000,
                    system: systemPrompt,
                    messages: [
                        ...(history || []).map(h => ({
                            role: h.role === 'assistant' || h.role === 'model' ? 'assistant' : 'user',
                            content: h.content || h.text || ''
                        })),
                        { role: 'user', content: message }
                    ]
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'x-api-key': claudeKey,
                        'anthropic-version': '2023-06-01'
                    }
                }
            );

            const text = response.data.content[0].text;

            return res.status(200).json({
                status: 'success',
                data: {
                    reply: text,
                    model: response.data.model,
                    provider: 'claude'
                },
                content: response.data.content,
                choices: [{ message: { content: text } }]
            });
        }

        // Handle OpenAI provider (default)
        const apiKey = process.env.OPENAI_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                status: 'error',
                message: 'OpenAI API key is not configured.'
            });
        }

        // Prepare messages for OpenAI
        const openaiMessages = [];

        if (systemPrompt) {
            openaiMessages.push({ role: 'system', content: systemPrompt });
        }

        if (history && Array.isArray(history)) {
            history.forEach(h => {
                openaiMessages.push({
                    role: h.role === 'model' ? 'assistant' : h.role,
                    content: h.content || h.text || ''
                });
            });
        }

        openaiMessages.push({ role: 'user', content: message });

        const response = await axios.post(
            'https://api.openai.com/v1/chat/completions',
            {
                model: requestedModel || 'gpt-3.5-turbo',
                messages: openaiMessages,
                temperature: 0.7,
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                }
            }
        );

        const aiResponse = response.data.choices[0].message.content;

        res.status(200).json({
            status: 'success',
            data: {
                reply: aiResponse,
                model: response.data.model,
                usage: response.data.usage,
                provider: 'openai'
            },
            choices: response.data.choices,
            content: [{ text: aiResponse }]
        });

    } catch (error) {
        if (req.body && req.body.provider === 'claude') {
            const statusCode = error.response?.status || 500;
            const errorDetails = error.response?.data || error.message;
            console.error(`❌ Claude API Error (${statusCode}):`, JSON.stringify(errorDetails));

            return res.status(statusCode).json({
                status: 'error',
                message: error.response?.data?.error?.message || error.message,
                details: error.response?.data?.error || null,
                provider: 'claude'
            });
        }
        console.error('AI HandleChat Error:', error.response?.data || error.message);
        next(error);
    }
};

/**
 * Translates content into a target language
 */
exports.translate = async (req, res, next) => {
    try {
        const { text, targetLanguage } = req.body;
        if (!text || !targetLanguage) {
            return res.status(400).json({ status: 'error', message: 'Text and targetLanguage are required' });
        }

        const geminiKey = process.env.GEMINI_API_KEY;
        if (!geminiKey) {
            return res.status(500).json({ status: 'error', message: 'Gemini API key is not configured for translation.' });
        }

        const genAI = new GoogleGenerativeAI(geminiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = `Professional Translator: Translate the following personal biography content into ${targetLanguage}. 
        Keep the emotional tone warm, respectful, and story-like. 
        Maintain all proper names and dates as they are.
        Provide ONLY the translated text, no extra commentary.
        
        Content: ${text}`;

        const result = await model.generateContent(prompt);
        const translatedText = result.response.text();

        return res.status(200).json({
            success: true,
            translatedText: translatedText.trim(),
            targetLanguage
        });

    } catch (error) {
        console.error('Translation Error:', error);
        res.status(500).json({ status: 'error', message: 'Translation failed' });
    }
};

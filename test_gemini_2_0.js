const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

async function testGemini() {
    const apiKey = 'AIzaSyC2FzfjvLZdfOqmtVS3nfL_oAugGTlDfIg';
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    try {
        console.log("Testing with gemini-2.0-flash...");
        const result = await model.generateContent("Say hello!");
        const response = await result.response;
        console.log("Response:", response.text());
        console.log("Gemini 2.0 Flash Check: SUCCESS");
    } catch (error) {
        console.error("Gemini 2.0 Flash Check: FAILED");
        console.error("Error Details:", error.message);
    }
}

testGemini();

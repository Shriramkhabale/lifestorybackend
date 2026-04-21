const axios = require('axios');
require('dotenv').config();

async function listModels() {
    const apiKey = 'AIzaSyC2FzfjvLZdfOqmtVS3nfL_oAugGTlDfIg';
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

    try {
        const response = await axios.get(url);
        console.log('START_MODELS');
        response.data.models.forEach(m => {
            console.log(m.name);
        });
        console.log('END_MODELS');
    } catch (error) {
        console.error('Error:', error.message);
    }
}

listModels();

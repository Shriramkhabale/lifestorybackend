/**
 * Global error handling middleware
 */
const errorHandler = (err, req, res, next) => {
    console.error('❌ Error stack:', err.stack);

    let statusCode = err.status || 500;
    let message = err.message || 'Internal Server Error';

    // Specific error handling for Axios/API calls
    if (err.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        statusCode = err.response.status;
        message = err.response.data.error?.message || 'External API Error';
        console.error('❌ External API Error Data:', err.response.data);
    } else if (err.request) {
        // The request was made but no response was received
        statusCode = 503;
        message = 'API Service Unavailable';
        console.error('❌ No response received from external API');
    }

    res.status(statusCode).json({
        status: 'error',
        message: message,
        // Include stack trace only in development
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
};

module.exports = errorHandler;

# Lifestory AI Backend Server

A Node.js Express backend server designed to integrate with AI services (OpenAI) for the Lifestory AI project.

## Project Structure

```
server/
├── server.js               # Main entry point
├── routes/
│   └── api.js              # API routes definition
├── controllers/
│   └── aiController.js     # Logic for AI service integration
├── middleware/
│   └── errorHandler.js    # Global error handling
├── .env.example            # Environment variables template
├── .gitignore              # Files to ignore in git
└── package.json            # Project dependencies and scripts
```

## Setup Instructions

1. **Install Dependencies**
   Navigate to the server directory and install the necessary packages:
   ```bash
   cd server
   npm install
   ```

2. **Configure Environment Variables**
   Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and add your **OPENAI_API_KEY**.

3. **Start the Server**
   To start the server in development mode (with auto-reload):
   ```bash
   npm run dev
   ```
   For production:
   ```bash
   npm start
   ```

## API Endpoints

### Health Check
- **URL:** `/api/health`
- **Method:** `GET`
- **Description:** Returns the health status of the server.

### AI Chat
- **URL:** `/api/chat`
- **Method:** `POST`
- **Request Body:**
  ```json
  {
    "message": "Hello, can you help me write my biography?",
    "history": [],
    "systemPrompt": "You are a helpful biography writing assistant."
  }
  ```
- **Description:** Forwards requested message to OpenAI and returns the AI response.

## Security & Features
- **CORS:** Configured for React Vite (`http://localhost:5173`).
- **Rate Limiting:** Prevents abuse by limiting requests per IP.
- **Error Handling:** Robust centralized error management.
- **Validation:** Basic request validation for required fields.

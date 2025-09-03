# WhatsApp-Langflow Node.js Server

A Node.js server that connects Twilio WhatsApp with Langflow API, handling user sessions by phone number and returning LLM responses.

## Features

- Receives WhatsApp messages from Twilio webhooks
- Forwards messages to Langflow API with phone number as session ID
- Returns Langflow responses back to users via WhatsApp
- Handles non-text messages with appropriate responses
- Error handling for API failures and timeouts
- Session management using phone numbers

## Prerequisites

- Node.js (v18 or higher)
- Twilio account with WhatsApp Business API access
- Langflow API endpoint and API key

## Installation

1. Install dependencies:
```bash
npm install
```

2. Copy the example environment file and configure your API keys:
```bash
cp .env.example .env
```

3. Edit `.env` file with your actual credentials:
```
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_WHATSAPP_NUMBER=your_twilio_whatsapp_number
LANGFLOW_API_URL=your_langflow_api_endpoint
LANGFLOW_API_KEY=your_langflow_api_key
PORT=3000
```

## Running the Server

Start the server locally:
```bash
npm start
```

The server will run on port 3000 by default (configurable via PORT environment variable).

## Configuring Twilio Webhook

1. Log in to your Twilio Console
2. Navigate to your WhatsApp Sandbox or WhatsApp Business API settings
3. Set the webhook URL to: `https://your-domain.com/webhook`
   - For local development with ngrok: `https://your-ngrok-url.ngrok.io/webhook`
4. Set the HTTP method to POST
5. Save the configuration

## API Endpoints

### POST /webhook
Receives WhatsApp messages from Twilio and processes them through Langflow.

### GET /health
Health check endpoint that returns server status and configuration validation.

## Message Flow

1. User sends WhatsApp message to your Twilio number
2. Twilio forwards message to `/webhook` endpoint
3. Server extracts phone number (used as session_id) and message text
4. Server sends request to Langflow API with:
   - `session_id`: User's phone number
   - `input`: Message text
   - `max_tokens`: 500
5. Server receives Langflow response
6. Server sends response back to user via Twilio WhatsApp API

## Error Handling

- **Non-text messages**: Responds with "Only text please."
- **Langflow API failures**: Responds with "Sorry, we're having trouble right now."
- **All errors are logged to console for debugging**

## Session Management

- Phone numbers are used as session IDs
- Langflow maintains up to 10 past messages per session
- No database storage required in this Node.js server

## Development

The server includes console logging for:
- Incoming webhook requests
- Langflow API requests and responses
- Outgoing WhatsApp messages
- Errors and exceptions

Check the console output for debugging and monitoring message flow.
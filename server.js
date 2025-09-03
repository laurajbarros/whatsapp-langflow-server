require('dotenv').config();
const express = require('express');
const twilio = require('twilio');
const axios = require('axios');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Initialize Twilio client
const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// Langflow API configuration
const LANGFLOW_API_URL = process.env.LANGFLOW_API_URL;
const LANGFLOW_API_KEY = process.env.LANGFLOW_API_KEY;

// Function to send request to Langflow API
async function sendToLangflow(sessionId, messageText) {
  try {
    console.log(`Sending to Langflow - Session: ${sessionId}, Message: ${messageText}`);
    
    const response = await axios.post(LANGFLOW_API_URL, {
      session_id: sessionId,
      input: messageText,
      max_tokens: 500
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${LANGFLOW_API_KEY}`
      },
      timeout: 30000 // 30 second timeout
    });

    console.log('Langflow response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error calling Langflow API:', error.message);
    throw error;
  }
}

// Function to send WhatsApp message via Twilio
async function sendWhatsAppMessage(to, body) {
  try {
    const message = await twilioClient.messages.create({
      body: body,
      from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
      to: `whatsapp:${to}`
    });
    
    console.log(`Message sent to ${to}: ${message.sid}`);
    return message;
  } catch (error) {
    console.error('Error sending WhatsApp message:', error.message);
    throw error;
  }
}

// Webhook endpoint for Twilio WhatsApp messages
app.post('/webhook', async (req, res) => {
  try {
    console.log('Received webhook:', req.body);
    
    // Extract data from Twilio webhook
    const fromNumber = req.body.From?.replace('whatsapp:', '') || '';
    const messageBody = req.body.Body || '';
    const messageType = req.body.MediaContentType0;
    
    // Validate that we have required data
    if (!fromNumber || !messageBody) {
      console.log('Missing required data in webhook');
      return res.status(400).send('Missing required data');
    }
    
    // Check if message is non-text (has media)
    if (messageType) {
      console.log(`Non-text message received from ${fromNumber}: ${messageType}`);
      await sendWhatsAppMessage(fromNumber, "Only text please.");
      return res.status(200).send('OK');
    }
    
    // Use phone number as session ID (remove any special characters)
    const sessionId = fromNumber.replace(/[^\d]/g, '');
    
    try {
      // Send message to Langflow
      const langflowResponse = await sendToLangflow(sessionId, messageBody);
      
      // Extract response text (adjust based on Langflow API response format)
      let responseText = '';
      if (typeof langflowResponse === 'string') {
        responseText = langflowResponse;
      } else if (langflowResponse.text) {
        responseText = langflowResponse.text;
      } else if (langflowResponse.response) {
        responseText = langflowResponse.response;
      } else if (langflowResponse.output) {
        responseText = langflowResponse.output;
      } else {
        responseText = JSON.stringify(langflowResponse);
      }
      
      // Send response back to user via WhatsApp
      await sendWhatsAppMessage(fromNumber, responseText);
      
    } catch (langflowError) {
      console.error('Langflow API error:', langflowError.message);
      // Send error message to user
      await sendWhatsAppMessage(fromNumber, "Sorry, we're having trouble right now.");
    }
    
    res.status(200).send('OK');
    
  } catch (error) {
    console.error('Webhook error:', error.message);
    res.status(500).send('Internal Server Error');
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: {
      twilioConfigured: !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN),
      langflowConfigured: !!(process.env.LANGFLOW_API_URL && process.env.LANGFLOW_API_KEY)
    }
  });
});

// Start server
app.listen(port, '0.0.0.0', () => {
  console.log(`WhatsApp-Langflow server running on port ${port}`);
  console.log('Environment check:');
  console.log('- Twilio Account SID:', process.env.TWILIO_ACCOUNT_SID ? 'Set' : 'Not set');
  console.log('- Twilio Auth Token:', process.env.TWILIO_AUTH_TOKEN ? 'Set' : 'Not set');
  console.log('- Twilio WhatsApp Number:', process.env.TWILIO_WHATSAPP_NUMBER ? 'Set' : 'Not set');
  console.log('- Langflow API URL:', process.env.LANGFLOW_API_URL ? 'Set' : 'Not set');
  console.log('- Langflow API Key:', process.env.LANGFLOW_API_KEY ? 'Set' : 'Not set');
});
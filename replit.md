# Overview

This is a Node.js server that acts as a bridge between Twilio WhatsApp Business API and Langflow AI platform. The server receives WhatsApp messages via Twilio webhooks, forwards them to a Langflow API for AI processing using the sender's phone number as a session identifier, and returns the AI responses back to users through WhatsApp. The system enables conversational AI experiences through WhatsApp with session persistence managed by Langflow.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Application Structure
- **Single-file server architecture** using Express.js for simplicity and ease of deployment
- **Stateless design** where session management is delegated to Langflow API
- **Webhook-based communication** with Twilio for real-time message processing

## Message Processing Flow
1. **Inbound Processing**: Twilio webhook receives WhatsApp messages and forwards to Express server
2. **Session Management**: Phone numbers serve as unique session identifiers for conversation continuity
3. **AI Processing**: Messages are forwarded to Langflow API with session context
4. **Response Delivery**: AI responses are sent back to users via Twilio WhatsApp API

## Error Handling Strategy
- **Timeout Management**: 30-second timeout for Langflow API calls to prevent hanging requests
- **Graceful Degradation**: Non-text messages receive appropriate fallback responses
- **API Failure Recovery**: Error handling for both Twilio and Langflow API failures

## Configuration Management
- **Environment-based configuration** using dotenv for API keys and endpoints
- **Flexible port configuration** with default fallback to port 3000

# External Dependencies

## Primary Services
- **Twilio WhatsApp Business API**: Handles WhatsApp message sending/receiving and webhook delivery
- **Langflow API**: Provides AI/LLM processing capabilities and manages conversation sessions

## Node.js Dependencies
- **Express.js**: Web framework for handling HTTP requests and webhook endpoints
- **Twilio SDK**: Official Twilio client library for WhatsApp integration
- **Axios**: HTTP client for making requests to Langflow API
- **dotenv**: Environment variable management for secure configuration

## Authentication Requirements
- **Twilio credentials**: Account SID, Auth Token, and WhatsApp phone number
- **Langflow API**: API endpoint URL and bearer token authentication
#!/usr/bin/env node

/**
 * Simple Mock OpenAI-Compatible LLM API
 *
 * This is a lightweight mock for testing on ARM64 (Apple Silicon).
 * It implements just enough of the OpenAI API to make LibreChat work.
 */

const express = require('express');
const app = express();

app.use(express.json());

const PORT = process.env.PORT || 8000;

// Available models
const MODELS = [
  {
    id: 'gpt-3.5-turbo',
    object: 'model',
    created: Date.now(),
    owned_by: 'mock-llm',
  },
  {
    id: 'gpt-4',
    object: 'model',
    created: Date.now(),
    owned_by: 'mock-llm',
  },
];

// Mock responses for testing
const MOCK_RESPONSES = {
  confluence_search: 'I found several pages in Confluence related to your query. Here are the results:\n\n1. **Getting Started** - Contains prerequisites and quick start guide\n2. **API Documentation** - Describes available REST API endpoints\n3. **Troubleshooting Guide** - Common issues and solutions',

  confluence_spaces: 'Available Confluence spaces:\n\n- **TEST** - Test Space (used for testing)\n- Contains documentation pages and guides',

  confluence_page: 'Here is the content from the Confluence page:\n\n**Getting Started**\n\nWelcome to our test documentation!\n\nPrerequisites:\n- Docker installed\n- Basic knowledge of command line\n- Access to Confluence\n\nQuick Start:\n1. Clone the repository\n2. Run docker-compose up\n3. Access the application',

  default: 'This is a mock response from the test LLM. In a production environment, you would see a real AI-generated response here. The mock LLM is designed for testing the LibreChat interface and MCP integration without requiring a real language model.',
};

// Determine which mock response to use based on message content
function getMockResponse(message) {
  const msg = message.toLowerCase();

  if (msg.includes('search') && msg.includes('confluence')) {
    return MOCK_RESPONSES.confluence_search;
  }
  if (msg.includes('space') && msg.includes('confluence')) {
    return MOCK_RESPONSES.confluence_spaces;
  }
  if (msg.includes('page') || msg.includes('content')) {
    return MOCK_RESPONSES.confluence_page;
  }

  return MOCK_RESPONSES.default;
}

// Health check
app.get('/healthz', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/readyz', (req, res) => {
  res.json({ status: 'ready' });
});

// List models
app.get('/v1/models', (req, res) => {
  res.json({
    object: 'list',
    data: MODELS,
  });
});

// Get specific model
app.get('/v1/models/:model', (req, res) => {
  const model = MODELS.find(m => m.id === req.params.model);
  if (model) {
    res.json(model);
  } else {
    res.status(404).json({ error: 'Model not found' });
  }
});

// Chat completions (streaming)
app.post('/v1/chat/completions', (req, res) => {
  const { messages, stream = false, model = 'gpt-3.5-turbo' } = req.body;

  // Get last user message
  const lastMessage = messages.filter(m => m.role === 'user').pop();
  const userMessage = lastMessage ? lastMessage.content : '';

  // Generate mock response
  const responseText = getMockResponse(userMessage);

  if (stream) {
    // Streaming response
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const id = 'chatcmpl-' + Date.now();
    const words = responseText.split(' ');

    // Send chunks
    let i = 0;
    const interval = setInterval(() => {
      if (i < words.length) {
        const chunk = {
          id,
          object: 'chat.completion.chunk',
          created: Math.floor(Date.now() / 1000),
          model,
          choices: [{
            index: 0,
            delta: {
              content: (i === 0 ? '' : ' ') + words[i],
            },
            finish_reason: null,
          }],
        };
        res.write(`data: ${JSON.stringify(chunk)}\n\n`);
        i++;
      } else {
        // Final chunk
        const finalChunk = {
          id,
          object: 'chat.completion.chunk',
          created: Math.floor(Date.now() / 1000),
          model,
          choices: [{
            index: 0,
            delta: {},
            finish_reason: 'stop',
          }],
        };
        res.write(`data: ${JSON.stringify(finalChunk)}\n\n`);
        res.write('data: [DONE]\n\n');
        res.end();
        clearInterval(interval);
      }
    }, 50); // Simulate typing speed

  } else {
    // Non-streaming response
    res.json({
      id: 'chatcmpl-' + Date.now(),
      object: 'chat.completion',
      created: Math.floor(Date.now() / 1000),
      model,
      choices: [{
        index: 0,
        message: {
          role: 'assistant',
          content: responseText,
        },
        finish_reason: 'stop',
      }],
      usage: {
        prompt_tokens: userMessage.length / 4,
        completion_tokens: responseText.length / 4,
        total_tokens: (userMessage.length + responseText.length) / 4,
      },
    });
  }
});

// Completions endpoint (legacy)
app.post('/v1/completions', (req, res) => {
  const { prompt, stream = false, model = 'gpt-3.5-turbo' } = req.body;
  const responseText = getMockResponse(prompt || '');

  if (stream) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const id = 'cmpl-' + Date.now();
    const words = responseText.split(' ');

    let i = 0;
    const interval = setInterval(() => {
      if (i < words.length) {
        const chunk = {
          id,
          object: 'text_completion',
          created: Math.floor(Date.now() / 1000),
          choices: [{
            text: (i === 0 ? '' : ' ') + words[i],
            index: 0,
            finish_reason: null,
          }],
          model,
        };
        res.write(`data: ${JSON.stringify(chunk)}\n\n`);
        i++;
      } else {
        res.write('data: [DONE]\n\n');
        res.end();
        clearInterval(interval);
      }
    }, 50);

  } else {
    res.json({
      id: 'cmpl-' + Date.now(),
      object: 'text_completion',
      created: Math.floor(Date.now() / 1000),
      model,
      choices: [{
        text: responseText,
        index: 0,
        finish_reason: 'stop',
      }],
      usage: {
        prompt_tokens: (prompt || '').length / 4,
        completion_tokens: responseText.length / 4,
        total_tokens: ((prompt || '').length + responseText.length) / 4,
      },
    });
  }
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: {
      message: err.message,
      type: 'server_error',
    },
  });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Mock LLM API running on http://0.0.0.0:${PORT}`);
  console.log(`   Models: ${MODELS.map(m => m.id).join(', ')}`);
  console.log(`   Endpoints:`);
  console.log(`   - GET  /v1/models`);
  console.log(`   - POST /v1/chat/completions`);
  console.log(`   - POST /v1/completions`);
  console.log(`   - GET  /healthz`);
});

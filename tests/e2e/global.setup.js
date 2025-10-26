const { test as setup, expect } = require('@playwright/test');
const axios = require('axios');

const LIBRECHAT_URL = process.env.LIBRECHAT_URL || 'http://localhost:3080';
const CONFLUENCE_URL = process.env.CONFLUENCE_URL || 'http://localhost:8090';
const MOCK_LLM_URL = process.env.MOCK_LLM_URL || 'http://localhost:8000';

/**
 * Global setup - verify all services are running before tests
 */
setup('verify services are running', async () => {
  console.log('🔍 Verifying test environment...');

  // Check LibreChat
  try {
    const librechatResponse = await axios.get(`${LIBRECHAT_URL}/api/health`, {
      timeout: 10000,
      validateStatus: () => true,
    });
    console.log('✓ LibreChat is running');
  } catch (error) {
    throw new Error(`❌ LibreChat is not accessible at ${LIBRECHAT_URL}. Make sure docker-compose.test.yml is running.`);
  }

  // Check Confluence
  try {
    const confluenceResponse = await axios.get(`${CONFLUENCE_URL}/status`, {
      timeout: 10000,
      validateStatus: () => true,
    });
    console.log('✓ Confluence is running');
  } catch (error) {
    throw new Error(`❌ Confluence is not accessible at ${CONFLUENCE_URL}. Make sure it has finished starting up.`);
  }

  // Check Mock LLM
  try {
    const llmResponse = await axios.get(`${MOCK_LLM_URL}/v1/models`, {
      timeout: 10000,
      validateStatus: () => true,
    });
    console.log('✓ Mock LLM is running');
  } catch (error) {
    throw new Error(`❌ Mock LLM is not accessible at ${MOCK_LLM_URL}. Make sure LocalAI has started.`);
  }

  console.log('✅ All services are ready for testing\n');
});

/**
 * Wait for services to be fully ready
 */
setup('wait for services to be ready', async () => {
  console.log('⏳ Waiting for services to be fully initialized...');

  // Give services extra time to fully initialize
  await new Promise(resolve => setTimeout(resolve, 5000));

  console.log('✅ Services are ready\n');
});

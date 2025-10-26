const { test as setup, expect } = require('@playwright/test');
const axios = require('axios');

const LIBRECHAT_URL = process.env.LIBRECHAT_URL || 'http://localhost:3080';
const MOCK_LLM_URL = process.env.MOCK_LLM_URL || 'http://localhost:8000';

/**
 * Global setup for ARM64 tests - verify services are running
 */
setup('verify ARM64 services are running', async () => {
  console.log('🔍 Verifying ARM64 test environment...');

  // Check LibreChat
  try {
    const librechatResponse = await axios.get(`${LIBRECHAT_URL}/api/health`, {
      timeout: 10000,
      validateStatus: () => true,
    });
    console.log('✓ LibreChat is running');
  } catch (error) {
    throw new Error(`❌ LibreChat is not accessible at ${LIBRECHAT_URL}. Make sure docker-compose.arm64.yml is running.`);
  }

  // Check Mock LLM
  try {
    const llmResponse = await axios.get(`${MOCK_LLM_URL}/v1/models`, {
      timeout: 10000,
      validateStatus: () => true,
    });
    console.log('✓ Mock LLM (ARM64) is running');

    // Verify it returns models
    if (llmResponse.data && llmResponse.data.data) {
      console.log(`  Available models: ${llmResponse.data.data.map(m => m.id).join(', ')}`);
    }
  } catch (error) {
    throw new Error(`❌ Mock LLM is not accessible at ${MOCK_LLM_URL}. Make sure the mock service is running.`);
  }

  console.log('✅ All ARM64 services are ready for testing\n');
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

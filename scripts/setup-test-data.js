#!/usr/bin/env node

/**
 * Test Data Setup Script
 *
 * Creates test data in Confluence for E2E testing:
 * - Creates test space
 * - Creates test pages with sample content
 * - Verifies Confluence API access
 */

const axios = require('axios');

// Configuration
const CONFLUENCE_URL = process.env.CONFLUENCE_URL || 'http://localhost:8090';
const CONFLUENCE_USERNAME = process.env.CONFLUENCE_USERNAME || 'admin';
const CONFLUENCE_API_TOKEN = process.env.CONFLUENCE_API_TOKEN || '';

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function success(message) {
  log(`✓ ${message}`, 'green');
}

function error(message) {
  log(`✗ ${message}`, 'red');
}

function info(message) {
  log(`ℹ ${message}`, 'blue');
}

function warning(message) {
  log(`⚠ ${message}`, 'yellow');
}

// Create axios instance for Confluence API
const confluenceApi = axios.create({
  baseURL: `${CONFLUENCE_URL}/rest/api`,
  auth: {
    username: CONFLUENCE_USERNAME,
    password: CONFLUENCE_API_TOKEN,
  },
  headers: {
    'Content-Type': 'application/json',
  },
  validateStatus: () => true, // Don't throw on any status
});

/**
 * Check if Confluence is accessible
 */
async function checkConfluenceAccess() {
  info('Checking Confluence access...');

  try {
    const response = await confluenceApi.get('/space');

    if (response.status === 200) {
      success('Confluence API is accessible');
      return true;
    } else if (response.status === 401) {
      error('Authentication failed. Check CONFLUENCE_USERNAME and CONFLUENCE_API_TOKEN');
      return false;
    } else {
      error(`Unexpected response: ${response.status}`);
      return false;
    }
  } catch (err) {
    error(`Cannot connect to Confluence: ${err.message}`);
    return false;
  }
}

/**
 * Create test space
 */
async function createTestSpace() {
  info('Creating test space...');

  const spaceKey = 'TEST';
  const spaceName = 'Test Space';

  // Check if space already exists
  const checkResponse = await confluenceApi.get(`/space/${spaceKey}`);

  if (checkResponse.status === 200) {
    warning(`Space "${spaceKey}" already exists, skipping creation`);
    return spaceKey;
  }

  // Create space
  const response = await confluenceApi.post('/space', {
    key: spaceKey,
    name: spaceName,
    description: {
      plain: {
        value: 'This is a test space for automated E2E testing',
        representation: 'plain',
      },
    },
  });

  if (response.status === 200 || response.status === 201) {
    success(`Created space: ${spaceName} (${spaceKey})`);
    return spaceKey;
  } else {
    error(`Failed to create space: ${response.status} - ${JSON.stringify(response.data)}`);
    return null;
  }
}

/**
 * Create test pages
 */
async function createTestPages(spaceKey) {
  info('Creating test pages...');

  const pages = [
    {
      title: 'Getting Started',
      content: `
        <h1>Getting Started</h1>
        <p>Welcome to our test documentation!</p>
        <p>This page contains important information about getting started with the system.</p>
        <h2>Prerequisites</h2>
        <ul>
          <li>Docker installed</li>
          <li>Basic knowledge of command line</li>
          <li>Access to Confluence</li>
        </ul>
        <h2>Quick Start</h2>
        <p>Follow these steps to get started quickly:</p>
        <ol>
          <li>Clone the repository</li>
          <li>Run docker-compose up</li>
          <li>Access the application</li>
        </ol>
      `,
    },
    {
      title: 'API Documentation',
      content: `
        <h1>API Documentation</h1>
        <p>This page documents all available API endpoints.</p>
        <h2>REST API</h2>
        <p>The REST API provides the following endpoints:</p>
        <ul>
          <li><strong>GET /api/users</strong> - List all users</li>
          <li><strong>POST /api/users</strong> - Create a new user</li>
          <li><strong>GET /api/spaces</strong> - List all spaces</li>
        </ul>
        <h2>Authentication</h2>
        <p>All API requests require authentication via API token.</p>
      `,
    },
    {
      title: 'Troubleshooting Guide',
      content: `
        <h1>Troubleshooting Guide</h1>
        <p>Common issues and their solutions.</p>
        <h2>Connection Issues</h2>
        <p>If you cannot connect to the service:</p>
        <ul>
          <li>Check if the service is running</li>
          <li>Verify network connectivity</li>
          <li>Check firewall settings</li>
        </ul>
        <h2>Performance Issues</h2>
        <p>If the system is slow:</p>
        <ul>
          <li>Check available RAM</li>
          <li>Monitor CPU usage</li>
          <li>Review database queries</li>
        </ul>
      `,
    },
    {
      title: 'Installation Guide',
      content: `
        <h1>Installation Guide</h1>
        <p>Complete installation instructions for the system.</p>
        <h2>System Requirements</h2>
        <p>Before installing, ensure your system meets these requirements:</p>
        <ul>
          <li>OS: Ubuntu 20.04 or macOS 11+</li>
          <li>RAM: Minimum 8GB</li>
          <li>Disk: 20GB free space</li>
          <li>Docker: Version 20.10+</li>
        </ul>
        <h2>Installation Steps</h2>
        <p>Follow these steps for installation:</p>
        <ol>
          <li>Download the installer</li>
          <li>Run the setup script</li>
          <li>Configure environment variables</li>
          <li>Start the services</li>
        </ol>
      `,
    },
  ];

  let createdCount = 0;

  for (const page of pages) {
    // Check if page already exists
    const searchResponse = await confluenceApi.get('/content', {
      params: {
        title: page.title,
        spaceKey: spaceKey,
        expand: 'version',
      },
    });

    if (searchResponse.status === 200 && searchResponse.data.results.length > 0) {
      warning(`Page "${page.title}" already exists, skipping`);
      continue;
    }

    // Create page
    const response = await confluenceApi.post('/content', {
      type: 'page',
      title: page.title,
      space: { key: spaceKey },
      body: {
        storage: {
          value: page.content,
          representation: 'storage',
        },
      },
    });

    if (response.status === 200 || response.status === 201) {
      success(`Created page: ${page.title}`);
      createdCount++;
    } else {
      error(`Failed to create page "${page.title}": ${response.status}`);
    }

    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  return createdCount;
}

/**
 * Main execution
 */
async function main() {
  log('\n========================================', 'blue');
  log('Test Data Setup for Confluence', 'blue');
  log('========================================\n', 'blue');

  // Check environment variables
  if (!CONFLUENCE_API_TOKEN) {
    error('CONFLUENCE_API_TOKEN is not set');
    info('Please set the environment variable or update .env.test');
    process.exit(1);
  }

  // Check Confluence access
  const hasAccess = await checkConfluenceAccess();
  if (!hasAccess) {
    error('Cannot access Confluence API. Setup failed.');
    process.exit(1);
  }

  // Create test space
  const spaceKey = await createTestSpace();
  if (!spaceKey) {
    error('Failed to create test space. Setup failed.');
    process.exit(1);
  }

  // Create test pages
  const pagesCreated = await createTestPages(spaceKey);

  // Summary
  log('\n========================================', 'green');
  log('Setup Complete!', 'green');
  log('========================================\n', 'green');
  success(`Test space: ${spaceKey}`);
  success(`Pages created/verified: ${pagesCreated}`);
  info('\nYou can now run the E2E tests with: npm test\n');
}

// Run main function
if (require.main === module) {
  main().catch(err => {
    error(`Setup failed: ${err.message}`);
    console.error(err);
    process.exit(1);
  });
}

module.exports = { main };

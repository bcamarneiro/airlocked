# Airlocked 🔒

> Secure, on-premise AI chat platform with MCP integration

A complete, self-hosted AI chat interface that connects your company's LLM to internal tools (Confluence, GitLab, Jira, databases, etc.) using the Model Context Protocol. Everything stays behind your firewall.

## 📖 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
  - [Production Setup](#production-setup)
  - [Testing Setup (ARM64)](#testing-setup-arm64)
- [Configuration](#configuration)
- [Testing](#testing)
- [Adding More MCP Servers](#adding-more-mcp-servers)
- [Troubleshooting](#troubleshooting)
- [Architecture](#architecture)
- [Cleanup](#cleanup)

---

## Overview

**Airlocked** is your secure, on-premise AI assistant that connects your company's LLM to internal tools and documentation. Built on LibreChat with Model Context Protocol (MCP) integration, it keeps all your data behind your firewall while providing a powerful ChatGPT-like interface.

### What This Does

- 🔒 **100% On-Premise**: All data stays within your network
- 💬 **Chat Interface**: Beautiful, self-hosted UI via LibreChat (port 3080)
- 🤖 **Your LLMs**: Works with any OpenAI-compatible model (Qwen, Gemma, etc.)
- 🔌 **MCP Integration**: Connect to internal tools via Model Context Protocol
  - Confluence (search docs, retrieve pages)
  - GitLab (repos, issues, MRs)
  - Jira (tickets, projects)
  - PostgreSQL (query databases)
  - Slack (search messages)
  - Google Drive (access files)
  - And more...
- 🐳 **Docker-Based**: Easy deployment, network isolation
- 🔐 **Secure**: Environment-based credentials, no external API calls

### How It Works

1. User asks a question in the chat interface
2. Enable MCP tools (Confluence, GitLab, Jira, etc.)
3. MCP servers query your internal systems
4. Your company's LLM generates responses using internal data
5. User gets answers with full context from company resources

**All communication happens within your infrastructure. Zero data leaves your network.**

---

## Features

### Core Features

✅ **Self-Hosted Chat Interface**
- LibreChat web UI (port 3080)
- User authentication and management
- Conversation history
- Multiple model support

✅ **Confluence Integration**
- Search Confluence documentation
- Retrieve specific pages
- List available spaces
- Optional read-only mode

✅ **Company LLM Support**
- Works with any OpenAI-compatible API
- Multiple model configurations
- Custom endpoints

✅ **Complete Privacy**
- All services run on-premises
- No external API calls
- Credential management via .env
- Docker network isolation

### Testing Features

✅ **ARM64 Testing Environment**
- Lightweight setup for Apple Silicon Macs
- Custom mock LLM (Node.js/Express)
- Playwright E2E tests
- Fast startup (30 seconds)
- Low resource usage (2GB RAM)

✅ **Full Testing Suite**
- Playwright browser automation
- Confluence test data setup
- Multiple test modes (headed, debug, UI)
- Automated cleanup scripts
- CI/CD ready

---

## Prerequisites

### For Production

- Docker & Docker Compose installed
- Access to your company's LLM endpoint (OpenAI-compatible)
- Confluence instance with API access
- Confluence API token
- macOS, Linux, or Windows with WSL2

### For Testing (ARM64)

- Docker & Docker Compose
- Node.js 18+ and npm
- Playwright (installed via npm)
- Apple Silicon Mac (or x86 for full Confluence testing)

---

## Quick Start

### Production Setup

#### 1. Clone and Configure

```bash
# Clone the repository
git clone https://github.com/bcamarneiro/airlocked.git
cd airlocked

# Copy environment template
cp .env.example .env

# Edit with your credentials
nano .env
```

#### 2. Update Credentials

Edit `.env`:

```bash
# MongoDB
MONGO_USERNAME=admin
MONGO_PASSWORD=your-secure-password

# Your Company's LLM
COMPANY_LLM_URL=http://your-company-llm:8000/v1
COMPANY_LLM_API_KEY=your-api-key

# Confluence
CONFLUENCE_URL=https://confluence.your-company.com
CONFLUENCE_USERNAME=your.email@company.com
CONFLUENCE_API_TOKEN=your-confluence-api-token
CONFLUENCE_SSL_VERIFY=true
```

#### 3. Configure Available Models

Edit `librechat.yaml`:

```yaml
endpoints:
  custom:
    - name: "Company LLM"
      models:
        default:
          - "qwen"          # Add your available models
          - "gemma"
          - "your-model"
```

#### 4. Start Services

```bash
# Start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

#### 5. Access LibreChat

Open http://localhost:3080 in your browser:

1. Register a new account
2. Log in
3. Enable the Confluence tool from the dropdown
4. Start chatting!

**Example queries**:
- "Search Confluence for API documentation"
- "What spaces are available in Confluence?"
- "Get the Getting Started page from Confluence"

### Testing Setup (ARM64)

Perfect for local development on Apple Silicon Macs.

#### 1. Build and Start

```bash
# Build custom mock LLM
docker-compose -f docker-compose.arm64.yml build

# Start all services
docker-compose -f docker-compose.arm64.yml up -d

# Wait 30 seconds for services to initialize
```

#### 2. Install Test Dependencies

```bash
# Install Node.js dependencies
npm install

# Install Playwright browsers
npm run playwright:install
```

#### 3. Run Tests

```bash
# Run all tests (headless)
./run-tests-arm64.sh

# Run with visible browser
./run-tests-arm64.sh --headed

# Interactive UI mode
./run-tests-arm64.sh --ui

# Debug mode
./run-tests-arm64.sh --debug
```

#### 4. Access Services

- **LibreChat**: http://localhost:3080
- **Mock LLM API**: http://localhost:8000 (internal)

---

## Configuration

### Environment Variables

**MongoDB**:
```bash
MONGO_USERNAME=admin
MONGO_PASSWORD=your-password
```

**Company LLM**:
```bash
COMPANY_LLM_URL=http://your-llm-endpoint:8000/v1
COMPANY_LLM_API_KEY=your-api-key
```

**Confluence**:
```bash
CONFLUENCE_URL=https://confluence.your-company.com
CONFLUENCE_USERNAME=your.email@company.com
CONFLUENCE_API_TOKEN=your-api-token
CONFLUENCE_SSL_VERIFY=true
```

### LibreChat Configuration

Edit `librechat.yaml` to customize:

**Available Models**:
```yaml
models:
  default:
    - "qwen"
    - "gemma"
    - "your-model"
  fetch: false  # Set to true to auto-fetch from endpoint
```

**MCP Tools**:
```yaml
mcpServers:
  confluence:
    enabledTools:
      - confluence_search
      - confluence_get_page
      - confluence_get_spaces
```

**Read-Only Mode** (optional):
```yaml
env:
  READ_ONLY_MODE: "true"
```

### Generating Confluence API Token

**Confluence Cloud**:
1. Go to https://id.atlassian.com/manage-profile/security/api-tokens
2. Click "Create API token"
3. Copy the token

**Confluence Server/Data Center**:
1. Go to Confluence → Settings → Personal Access Tokens
2. Create new token
3. Copy the token

---

## Testing

### ARM64 Testing (Apple Silicon)

Lightweight environment for local development:

```bash
# Start environment
docker-compose -f docker-compose.arm64.yml up -d

# Run tests
./run-tests-arm64.sh

# Stop environment
docker-compose -f docker-compose.arm64.yml down
```

**What's tested**:
- ✅ LibreChat UI loads
- ✅ User registration/login
- ✅ Chat interface functionality
- ✅ Message sending/receiving
- ✅ Mock LLM responses

**Resource usage**:
- RAM: 2GB
- Disk: 500MB
- Startup: 30 seconds

### Full Testing (x86/CI/CD)

Complete testing with local Confluence instance:

```bash
# Start environment
docker-compose -f docker-compose.test.yml up -d

# Wait 3-5 minutes for Confluence to initialize

# Setup Confluence (first time)
# 1. Open http://localhost:8090
# 2. Complete setup wizard
# 3. Generate API token
# 4. Configure .env.test

# Run tests
./run-tests.sh

# Stop environment
docker-compose -f docker-compose.test.yml down
```

**What's tested**:
- ✅ Everything in ARM64 tests
- ✅ Confluence MCP integration
- ✅ Confluence search
- ✅ Page retrieval
- ✅ Space listing
- ✅ Error handling

**Resource usage**:
- RAM: 6GB
- Disk: 10GB
- Startup: 3-5 minutes

### Test Modes

```bash
# Normal (headless)
./run-tests-arm64.sh

# Headed (show browser)
./run-tests-arm64.sh --headed

# UI mode (interactive)
./run-tests-arm64.sh --ui

# Debug mode
./run-tests-arm64.sh --debug
```

### Test Results

```bash
# View HTML report
npm run test:report

# Results location:
# - test-results/html/index.html
# - test-results/results.json
```

### Cleanup Test Environment

```bash
# Quick cleanup
./cleanup-test-env.sh

# Force cleanup (no prompts)
./cleanup-test-env.sh --force

# Manual cleanup
docker-compose -f docker-compose.arm64.yml down -v
docker-compose -f docker-compose.test.yml down -v
```

---

## Adding More MCP Servers

The system supports multiple MCP servers. Here's how to add more:

### Available MCP Servers

- **GitLab** - Access GitLab repositories, issues, MRs
- **GitHub** - Access GitHub repos, issues, PRs
- **Jira** - Manage Jira tickets and projects
- **PostgreSQL** - Query databases
- **Slack** - Search Slack messages
- **Google Drive** - Access Drive files
- **Memory** - Persistent conversation memory

### Example: Adding GitLab

Edit `librechat.yaml`:

```yaml
mcpServers:
  gitlab:
    command: npx
    args:
      - "-y"
      - "@modelcontextprotocol/server-gitlab"
    env:
      GITLAB_PERSONAL_ACCESS_TOKEN: "${GITLAB_API_TOKEN}"
      GITLAB_API_URL: "https://gitlab.your-company.com/api/v4"
    description: "Access GitLab repositories and issues"
    chatMenu: true
```

Add to `.env`:

```bash
GITLAB_API_TOKEN=your-gitlab-token
```

### Example: Adding Jira

```yaml
mcpServers:
  jira:
    command: docker
    args:
      - run
      - --rm
      - -i
      - --network
      - host
      - -e
      - JIRA_URL
      - -e
      - JIRA_USERNAME
      - -e
      - JIRA_API_TOKEN
      - ghcr.io/sooperset/mcp-atlassian:latest
    env:
      JIRA_URL: "${JIRA_URL}"
      JIRA_USERNAME: "${JIRA_USERNAME}"
      JIRA_API_TOKEN: "${JIRA_API_TOKEN}"
    description: "Manage Jira tickets and projects"
    chatMenu: true
```

Add to `.env`:

```bash
JIRA_URL=https://jira.your-company.com
JIRA_USERNAME=your.email@company.com
JIRA_API_TOKEN=your-jira-token
```

### Example: Adding Memory

```yaml
mcpServers:
  memory:
    command: npx
    args:
      - "-y"
      - "@modelcontextprotocol/server-memory"
    description: "Persistent memory across conversations"
    chatMenu: true
```

---

## Troubleshooting

### Common Issues

#### Services Won't Start

```bash
# Check logs
docker-compose logs

# Specific service
docker-compose logs librechat
docker-compose logs mongodb

# Restart services
docker-compose restart
```

#### LibreChat Can't Connect to LLM

**Check**:
- `COMPANY_LLM_URL` is correct in `.env`
- LLM endpoint is accessible from Docker container
- API key is valid

**Test**:
```bash
# Test from host
curl http://your-llm-endpoint:8000/v1/models

# Test from container
docker exec librechat curl http://host.docker.internal:8000/v1/models
```

#### Confluence MCP Not Working

**Check**:
- `CONFLUENCE_API_TOKEN` is set correctly
- Confluence URL is accessible
- User has permission to access Confluence

**Test**:
```bash
# Test API token
curl -u username:api-token https://confluence.your-company.com/rest/api/space
```

**Debug**:
```bash
# Check LibreChat logs for MCP errors
docker-compose logs librechat | grep -i mcp
docker-compose logs librechat | grep -i confluence
```

#### Database Connection Issues

```bash
# Check MongoDB is running
docker-compose ps mongodb

# Check MongoDB logs
docker-compose logs mongodb

# Verify credentials match in docker-compose.yml and .env
```

#### Port Already in Use

```bash
# Find what's using port 3080
lsof -i :3080

# Kill the process
kill -9 <PID>

# Or change port in docker-compose.yml
ports:
  - "3081:3080"  # Use 3081 instead
```

### ARM64-Specific Issues

#### Mock LLM Not Responding

```bash
# Check if running
docker logs test-mock-llm-arm64

# Restart
docker-compose -f docker-compose.arm64.yml restart mock-llm
```

#### LibreChat Restarting

```bash
# Check logs for errors
docker logs test-librechat-arm64

# Common issue: JWT secrets (already configured)
```

### Test Failures

```bash
# View detailed report
npm run test:report

# Run in debug mode
./run-tests-arm64.sh --debug

# Run with visible browser
./run-tests-arm64.sh --headed

# Check service logs
docker-compose -f docker-compose.arm64.yml logs
```

---

## Architecture

### Production Architecture

```
┌─────────────────┐
│   Browser       │
│  (localhost:    │
│     3080)       │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────┐
│   LibreChat                 │
│   - Web UI                  │
│   - User Auth               │
│   - Conversation Management │
└──────┬──────────────┬───────┘
       │              │
       ▼              ▼
┌────────────┐  ┌──────────────────┐
│  MongoDB   │  │  Company LLM     │
│            │  │  (Your Endpoint) │
└────────────┘  └──────────────────┘
       │              │
       │              ▼
       │        ┌─────────────────┐
       │        │  MCP Servers    │
       │        │  - Confluence   │
       │        │  - GitLab       │
       └────────│  - Jira         │
                │  - etc.         │
                └─────────────────┘
```

### ARM64 Test Architecture

```
┌──────────────────┐
│  Playwright      │
│  (Browser Tests) │
└────────┬─────────┘
         │
         ▼
┌─────────────────┐
│  LibreChat      │
│  (Port 3080)    │
└───┬─────────┬───┘
    │         │
    ▼         ▼
┌────────┐  ┌──────────────┐
│MongoDB │  │ Mock LLM     │
│        │  │ (Node.js)    │
│        │  │ (Port 8000)  │
└────────┘  └──────────────┘
```

### Components

**LibreChat**:
- Docker image: `ghcr.io/danny-avila/librechat:latest`
- Port: 3080
- Config: `librechat.yaml`
- Environment: `.env`

**MongoDB**:
- Docker image: `mongo:latest`
- Port: 27017 (internal)
- Data: Stored in Docker volume

**Company LLM**:
- Your OpenAI-compatible endpoint
- Configured via environment variables
- Multiple models supported

**MCP Servers**:
- Run as Docker containers or npx commands
- Communicate via stdio or HTTP
- Provide tools to LibreChat

**Mock LLM (Testing)**:
- Custom Node.js/Express server
- OpenAI API compatible
- ARM64 native
- Lightweight (< 100MB)

---

## Cleanup

### Production Cleanup

```bash
# Stop services
docker-compose down

# Stop and remove volumes (deletes all data!)
docker-compose down -v

# Remove images
docker-compose down --rmi all -v
```

### Test Environment Cleanup

```bash
# Automated cleanup
./cleanup-test-env.sh

# Force cleanup (no prompts)
./cleanup-test-env.sh --force

# Manual ARM64 cleanup
docker-compose -f docker-compose.arm64.yml down -v

# Manual full test cleanup
docker-compose -f docker-compose.test.yml down -v
```

### Clean Docker System

```bash
# Remove unused containers
docker container prune

# Remove unused volumes
docker volume prune

# Remove unused images
docker image prune

# Remove everything unused
docker system prune -a --volumes
```

---

## File Structure

```
airlocked/
├── docker-compose.yml              # Production environment
├── docker-compose.arm64.yml        # ARM64 test environment
├── docker-compose.test.yml         # Full test environment (x86)
├── librechat.yaml                  # LibreChat production config
├── librechat.arm64.yaml            # ARM64 config
├── librechat.test.yaml             # Test config
├── .env.example                    # Environment template
├── .env.test.example               # Test environment template
│
├── mock-services/                  # Custom mock LLM (ARM64)
│   ├── mock-llm.js                 # OpenAI-compatible API
│   ├── Dockerfile                  # Container definition
│   └── package.json                # Dependencies
│
├── scripts/                        # Utility scripts
│   └── setup-test-data.js          # Confluence test data setup
│
├── tests/e2e/                      # E2E test suites
│   ├── global.setup.js             # x86 setup
│   ├── global.setup.arm64.js       # ARM64 setup
│   ├── 01-librechat-basic.spec.js          # ARM64 tests
│   ├── 01-librechat-registration.spec.js   # UI tests
│   └── 02-confluence-mcp-integration.spec.js # MCP tests
│
├── run-tests-arm64.sh              # ARM64 test runner
├── run-tests.sh                    # Full test runner
├── cleanup-test-env.sh             # Cleanup automation
├── setup-git.sh                    # Git configuration
│
├── package.json                    # Test dependencies
├── playwright.config.js            # Playwright config (x86)
├── playwright.arm64.config.js      # Playwright config (ARM64)
│
└── README.md                       # This file
```

---

## FAQ

### Can I use this with OpenAI/Claude/etc?

Yes! Just configure the endpoint in `librechat.yaml`. LibreChat supports many providers out of the box.

### Do I need Confluence?

No. The Confluence MCP server is optional. You can use LibreChat without it, or add other MCP servers instead.

### Can I run this on Windows?

Yes, using WSL2 (Windows Subsystem for Linux) with Docker Desktop.

### How do I add more users?

Users can self-register at http://localhost:3080. To disable registration, set `ALLOW_REGISTRATION=false` in docker-compose.yml.

### Is this production-ready?

Yes, but consider:
- Using strong passwords
- Enabling HTTPS (add reverse proxy like nginx)
- Regular backups of MongoDB data
- Monitoring and logging
- Security hardening

### Can I deploy to cloud?

Yes! Deploy to any cloud provider with Docker support (AWS, GCP, Azure, DigitalOcean, etc.). Make sure to:
- Use managed databases (or backup MongoDB)
- Enable HTTPS
- Configure firewalls
- Use secrets management

### How do I update?

```bash
# Pull latest images
docker-compose pull

# Restart services
docker-compose up -d
```

### Where is data stored?

- **Conversations**: MongoDB Docker volume
- **User data**: MongoDB Docker volume
- **Uploaded files**: `librechat_data` volume
- **Logs**: `librechat_logs` volume

---

## Resources

- **LibreChat**: https://www.librechat.ai/
- **LibreChat Docs**: https://www.librechat.ai/docs
- **Model Context Protocol**: https://modelcontextprotocol.io/
- **MCP Servers**: https://github.com/modelcontextprotocol/servers
- **Atlassian MCP**: https://github.com/sooperset/mcp-atlassian

---

## License

This configuration is provided as-is. LibreChat and other components have their own licenses.

---

## Contributing

Feel free to submit issues or pull requests for improvements to the configuration and testing setup.

---

**Ready to start?**

```bash
# Production
cp .env.example .env
# Edit .env with your credentials
docker-compose up -d
open http://localhost:3080

# Testing (ARM64)
docker-compose -f docker-compose.arm64.yml build
docker-compose -f docker-compose.arm64.yml up -d
./run-tests-arm64.sh --headed
```

🎉 **Enjoy your self-hosted AI chat with Confluence integration!**

#!/bin/bash

# =============================================================================
# LibreChat E2E Test Runner
# =============================================================================
# This script runs the complete E2E test suite for LibreChat + Confluence
#
# Usage:
#   ./run-tests.sh                    # Run all tests
#   ./run-tests.sh --setup-only       # Only setup test data
#   ./run-tests.sh --headed           # Run tests in headed mode (show browser)
#   ./run-tests.sh --ui               # Run tests in UI mode (interactive)
#   ./run-tests.sh --debug            # Run tests in debug mode
#   ./run-tests.sh --help             # Show help
# =============================================================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Script configuration
SETUP_ONLY=false
TEST_MODE="normal"

# Parse arguments
for arg in "$@"; do
    case $arg in
        --setup-only)
            SETUP_ONLY=true
            shift
            ;;
        --headed)
            TEST_MODE="headed"
            shift
            ;;
        --ui)
            TEST_MODE="ui"
            shift
            ;;
        --debug)
            TEST_MODE="debug"
            shift
            ;;
        --help|-h)
            echo "LibreChat E2E Test Runner"
            echo ""
            echo "Usage:"
            echo "  ./run-tests.sh                  Run all tests (headless)"
            echo "  ./run-tests.sh --setup-only     Only setup test data"
            echo "  ./run-tests.sh --headed         Run tests with visible browser"
            echo "  ./run-tests.sh --ui             Run tests in interactive UI mode"
            echo "  ./run-tests.sh --debug          Run tests in debug mode"
            echo "  ./run-tests.sh --help           Show this help"
            echo ""
            echo "Prerequisites:"
            echo "  - Docker services running (docker-compose.test.yml)"
            echo "  - Node.js and npm installed"
            echo "  - Playwright browsers installed (npm run playwright:install)"
            exit 0
            ;;
    esac
done

# Print header
echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}LibreChat E2E Test Runner${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Function to print status
print_status() {
    echo -e "${GREEN}✓${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_info() {
    echo -e "${BLUE}ℹ${NC} $1"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed"
    exit 1
fi

# Check if npm dependencies are installed
if [ ! -d "node_modules" ]; then
    print_info "Installing npm dependencies..."
    npm install
    print_status "Dependencies installed"
fi

# Check if Playwright browsers are installed
if [ ! -d "node_modules/@playwright" ]; then
    print_warning "Playwright not found, installing..."
    npm install @playwright/test
fi

# Check if services are running
echo ""
print_info "Checking if test services are running..."

if ! curl -s http://localhost:3080/api/health > /dev/null 2>&1; then
    print_error "LibreChat is not running at http://localhost:3080"
    print_info "Start services with: docker-compose -f docker-compose.test.yml up -d"
    exit 1
fi
print_status "LibreChat is running"

if ! curl -s http://localhost:8090/status > /dev/null 2>&1; then
    print_error "Confluence is not running at http://localhost:8090"
    print_info "Start services with: docker-compose -f docker-compose.test.yml up -d"
    exit 1
fi
print_status "Confluence is running"

if ! curl -s http://localhost:8000/v1/models > /dev/null 2>&1; then
    print_warning "Mock LLM might not be ready at http://localhost:8000"
    print_info "This is not critical, continuing..."
else
    print_status "Mock LLM is running"
fi

# Load environment variables from .env.test if it exists
if [ -f ".env.test" ]; then
    export $(cat .env.test | grep -v '^#' | xargs)
    print_status "Loaded environment from .env.test"
fi

# Setup test data
echo ""
print_info "Setting up test data in Confluence..."

if [ -z "$CONFLUENCE_API_TOKEN" ]; then
    print_error "CONFLUENCE_API_TOKEN is not set in .env.test"
    print_info "Please configure .env.test with your Confluence API token"
    exit 1
fi

node scripts/setup-test-data.js
if [ $? -eq 0 ]; then
    print_status "Test data setup complete"
else
    print_error "Test data setup failed"
    exit 1
fi

# Exit if setup-only mode
if [ "$SETUP_ONLY" = true ]; then
    echo ""
    print_info "Setup complete (--setup-only mode)"
    exit 0
fi

# Run tests
echo ""
print_info "Running E2E tests..."
echo ""

case $TEST_MODE in
    headed)
        npm run test:headed
        ;;
    ui)
        npm run test:ui
        ;;
    debug)
        npm run test:debug
        ;;
    *)
        npm test
        ;;
esac

TEST_EXIT_CODE=$?

# Summary
echo ""
if [ $TEST_EXIT_CODE -eq 0 ]; then
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}All Tests Passed!${NC}"
    echo -e "${GREEN}========================================${NC}"
    echo ""
    print_info "View detailed report: npm run test:report"
else
    echo -e "${RED}========================================${NC}"
    echo -e "${RED}Some Tests Failed${NC}"
    echo -e "${RED}========================================${NC}"
    echo ""
    print_info "View detailed report: npm run test:report"
    print_info "Debug failed tests: npm run test:debug"
fi

echo ""
exit $TEST_EXIT_CODE

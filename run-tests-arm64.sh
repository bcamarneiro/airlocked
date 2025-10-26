#!/bin/bash

# =============================================================================
# LibreChat ARM64 Test Runner
# =============================================================================
# Simplified test runner for Apple Silicon Macs
#
# Usage:
#   ./run-tests-arm64.sh                # Run all tests
#   ./run-tests-arm64.sh --headed       # Run tests with visible browser
#   ./run-tests-arm64.sh --ui           # Run tests in UI mode
#   ./run-tests-arm64.sh --debug        # Run tests in debug mode
#   ./run-tests-arm64.sh --help         # Show help
# =============================================================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Script configuration
TEST_MODE="normal"

# Parse arguments
for arg in "$@"; do
    case $arg in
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
            echo "LibreChat ARM64 Test Runner"
            echo ""
            echo "Usage:"
            echo "  ./run-tests-arm64.sh           Run all tests (headless)"
            echo "  ./run-tests-arm64.sh --headed  Run tests with visible browser"
            echo "  ./run-tests-arm64.sh --ui      Run tests in interactive UI mode"
            echo "  ./run-tests-arm64.sh --debug   Run tests in debug mode"
            echo "  ./run-tests-arm64.sh --help    Show this help"
            echo ""
            echo "Prerequisites:"
            echo "  - ARM64 services running (docker-compose.arm64.yml)"
            echo "  - Node.js and npm installed"
            echo "  - Playwright browsers installed"
            exit 0
            ;;
    esac
done

# Print header
echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}LibreChat ARM64 Test Runner${NC}"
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

# Check if services are running
echo ""
print_info "Checking if ARM64 services are running..."

if ! curl -s http://localhost:3080/api/health > /dev/null 2>&1; then
    print_error "LibreChat is not running at http://localhost:3080"
    print_info "Start services with:"
    echo "  docker-compose -f docker-compose.arm64.yml build"
    echo "  docker-compose -f docker-compose.arm64.yml up -d"
    exit 1
fi
print_status "LibreChat is running"

if ! curl -s http://localhost:8000/v1/models > /dev/null 2>&1; then
    print_error "Mock LLM is not running at http://localhost:8000"
    print_info "Start services with: docker-compose -f docker-compose.arm64.yml up -d"
    exit 1
fi
print_status "Mock LLM (ARM64) is running"

# Run tests
echo ""
print_info "Running ARM64 tests..."
echo ""

case $TEST_MODE in
    headed)
        npx playwright test --config=playwright.arm64.config.js --headed
        ;;
    ui)
        npx playwright test --config=playwright.arm64.config.js --ui
        ;;
    debug)
        npx playwright test --config=playwright.arm64.config.js --debug
        ;;
    *)
        npx playwright test --config=playwright.arm64.config.js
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
    print_info "View detailed report: npx playwright show-report"
else
    echo -e "${RED}========================================${NC}"
    echo -e "${RED}Some Tests Failed${NC}"
    echo -e "${RED}========================================${NC}"
    echo ""
    print_info "View detailed report: npx playwright show-report"
    print_info "Debug failed tests: ./run-tests-arm64.sh --debug"
fi

echo ""
exit $TEST_EXIT_CODE

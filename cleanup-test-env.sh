#!/bin/bash

# =============================================================================
# LibreChat Test Environment Cleanup Script
# =============================================================================
# This script removes all test containers, volumes, networks, and images
# created by docker-compose.test.yml
#
# Usage:
#   ./cleanup-test-env.sh           # Full cleanup with confirmation
#   ./cleanup-test-env.sh --force   # Skip confirmation prompts
#   ./cleanup-test-env.sh --help    # Show help
# =============================================================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Script configuration
FORCE=false
PROJECT_NAME="librechat-confluence"

# Parse arguments
for arg in "$@"; do
    case $arg in
        --force|-f)
            FORCE=true
            shift
            ;;
        --help|-h)
            echo "LibreChat Test Environment Cleanup Script"
            echo ""
            echo "Usage:"
            echo "  ./cleanup-test-env.sh           Full cleanup with confirmation"
            echo "  ./cleanup-test-env.sh --force   Skip confirmation prompts"
            echo "  ./cleanup-test-env.sh --help    Show this help"
            echo ""
            echo "This script will remove:"
            echo "  - All test containers"
            echo "  - All test volumes (database data, logs, etc.)"
            echo "  - Test network"
            echo "  - Downloaded Docker images (optional)"
            echo "  - Test data directory (optional)"
            exit 0
            ;;
    esac
done

# Print header
echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}LibreChat Test Environment Cleanup${NC}"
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

# Check if docker-compose is available
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    print_error "docker-compose or 'docker compose' command not found"
    exit 1
fi

# Use 'docker compose' if available, otherwise 'docker-compose'
if docker compose version &> /dev/null; then
    DOCKER_COMPOSE="docker compose"
else
    DOCKER_COMPOSE="docker-compose"
fi

# Check if test environment is running
echo "Checking for running test containers..."
RUNNING_CONTAINERS=$(docker ps -q --filter "label=librechat.test=true" | wc -l)

if [ "$RUNNING_CONTAINERS" -gt 0 ]; then
    print_warning "Found $RUNNING_CONTAINERS running test container(s)"
else
    print_status "No running test containers found"
fi

# Confirmation prompt
if [ "$FORCE" = false ]; then
    echo ""
    echo -e "${YELLOW}This will remove:${NC}"
    echo "  - All test containers (running and stopped)"
    echo "  - All test volumes and data"
    echo "  - Test network"
    echo ""
    read -p "Are you sure you want to continue? (y/N) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Cleanup cancelled"
        exit 0
    fi
fi

echo ""
echo -e "${BLUE}Starting cleanup...${NC}"
echo ""

# Step 1: Stop and remove containers
echo "1. Stopping and removing containers..."
if $DOCKER_COMPOSE -f docker-compose.test.yml down 2>/dev/null; then
    print_status "Containers stopped and removed"
else
    print_warning "No containers to stop (or already stopped)"
fi

# Step 2: Remove volumes
echo ""
echo "2. Removing volumes..."
if $DOCKER_COMPOSE -f docker-compose.test.yml down -v 2>/dev/null; then
    print_status "Volumes removed"
else
    print_warning "No volumes to remove (or already removed)"
fi

# Step 3: Remove any orphaned volumes with test labels
echo ""
echo "3. Checking for orphaned volumes..."
ORPHANED_VOLUMES=$(docker volume ls -q --filter "label=librechat.test=true" 2>/dev/null || true)
if [ -n "$ORPHANED_VOLUMES" ]; then
    echo "$ORPHANED_VOLUMES" | xargs docker volume rm 2>/dev/null || true
    print_status "Orphaned volumes removed"
else
    print_status "No orphaned volumes found"
fi

# Step 4: Remove test network
echo ""
echo "4. Removing test network..."
TEST_NETWORK="${PROJECT_NAME}_test-network"
if docker network inspect "$TEST_NETWORK" &>/dev/null; then
    if docker network rm "$TEST_NETWORK" 2>/dev/null; then
        print_status "Test network removed"
    else
        print_warning "Could not remove test network (might still be in use)"
    fi
else
    print_status "Test network already removed"
fi

# Step 5: Remove test containers by label (in case some are orphaned)
echo ""
echo "5. Removing any remaining test containers..."
REMAINING_CONTAINERS=$(docker ps -aq --filter "label=librechat.test=true" 2>/dev/null || true)
if [ -n "$REMAINING_CONTAINERS" ]; then
    echo "$REMAINING_CONTAINERS" | xargs docker rm -f 2>/dev/null || true
    print_status "Remaining containers removed"
else
    print_status "No remaining containers found"
fi

# Step 6: Clean up test data directory
echo ""
if [ -d "test-data" ]; then
    if [ "$FORCE" = false ]; then
        read -p "Remove test-data directory? (y/N) " -n 1 -r
        echo ""
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            rm -rf test-data
            print_status "test-data directory removed"
        else
            print_warning "test-data directory kept"
        fi
    else
        rm -rf test-data
        print_status "test-data directory removed"
    fi
else
    print_status "No test-data directory to remove"
fi

# Step 7: Optional - Remove Docker images
echo ""
if [ "$FORCE" = false ]; then
    read -p "Remove downloaded Docker images? (y/N) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo ""
        echo "Removing Docker images..."
        docker rmi localai/localai:latest-cpu 2>/dev/null && print_status "LocalAI image removed" || true
        docker rmi atlassian/confluence-server:latest 2>/dev/null && print_status "Confluence image removed" || true
        docker rmi postgres:13 2>/dev/null && print_status "PostgreSQL image removed" || true
        docker rmi mongo:latest 2>/dev/null && print_status "MongoDB image removed" || true
        docker rmi ghcr.io/danny-avila/librechat:latest 2>/dev/null && print_status "LibreChat image removed" || true
    else
        print_warning "Docker images kept"
    fi
fi

# Step 8: Prune Docker system
echo ""
if [ "$FORCE" = false ]; then
    read -p "Run docker system prune to clean up unused resources? (y/N) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        docker system prune -f
        print_status "Docker system pruned"
    fi
else
    docker system prune -f
    print_status "Docker system pruned"
fi

# Summary
echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Cleanup Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "All test environment resources have been cleaned up."
echo ""
echo "To start testing again, run:"
echo "  docker-compose -f docker-compose.test.yml up -d"
echo ""

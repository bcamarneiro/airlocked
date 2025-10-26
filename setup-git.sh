#!/bin/bash

# =============================================================================
# Git Setup and GitHub Push Script
# =============================================================================
# This script will configure git and push to your GitHub account
# =============================================================================

echo "🚀 LibreChat Confluence MCP - Git Setup"
echo "========================================"
echo ""

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Please install git first."
    exit 1
fi

# Configure git if not already configured
if [ -z "$(git config user.name)" ]; then
    echo "📝 Git user not configured. Let's set it up."
    echo ""
    read -p "Enter your name: " git_name
    read -p "Enter your email: " git_email
    
    git config --global user.name "$git_name"
    git config --global user.email "$git_email"
    echo "✅ Git user configured!"
    echo ""
else
    echo "✅ Git already configured as: $(git config user.name) <$(git config user.email)>"
    echo ""
fi

# Check if we're in a git repo
if [ ! -d ".git" ]; then
    echo "📦 Initializing git repository..."
    git init
    echo "✅ Git repository initialized!"
    echo ""
fi

# Add all files
echo "📝 Staging files..."
git add .

# Create initial commit
echo "💾 Creating initial commit..."
git commit -m "Initial commit: LibreChat + Confluence MCP integration

- Docker Compose setup with LibreChat and MongoDB
- Confluence MCP server configuration
- Environment variable templates
- Comprehensive README with setup instructions
- Security-focused .gitignore"

echo "✅ Initial commit created!"
echo ""

# Ask for GitHub repository
echo "🔗 GitHub Repository Setup"
echo "--------------------------"
echo "Create a new repository on GitHub first, then provide the URL"
echo "Example: https://github.com/yourusername/librechat-confluence"
echo ""
read -p "Enter your GitHub repository URL (or press Enter to skip): " github_url

if [ -n "$github_url" ]; then
    # Check if remote already exists
    if git remote get-url origin &> /dev/null; then
        echo "⚠️  Remote 'origin' already exists. Updating..."
        git remote set-url origin "$github_url"
    else
        git remote add origin "$github_url"
    fi
    
    echo "✅ Remote added!"
    echo ""
    
    # Rename branch to main if it's master
    current_branch=$(git branch --show-current)
    if [ "$current_branch" = "master" ]; then
        echo "🔄 Renaming branch to 'main'..."
        git branch -M main
    fi
    
    echo "📤 Pushing to GitHub..."
    echo "Note: You may be prompted for GitHub credentials"
    echo ""
    
    git push -u origin main
    
    if [ $? -eq 0 ]; then
        echo ""
        echo "🎉 Success! Your repository is now on GitHub!"
        echo "   View it at: $github_url"
    else
        echo ""
        echo "⚠️  Push failed. You may need to:"
        echo "   1. Set up GitHub authentication (SSH keys or personal access token)"
        echo "   2. Create the repository on GitHub first"
        echo "   3. Check your network connection"
        echo ""
        echo "   To retry later, run:"
        echo "   git push -u origin main"
    fi
else
    echo "⏭️  Skipping GitHub push"
    echo ""
    echo "To push to GitHub later:"
    echo "  1. Create a new repository on GitHub"
    echo "  2. Run: git remote add origin <your-repo-url>"
    echo "  3. Run: git push -u origin main"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo "  1. Copy .env.example to .env"
echo "  2. Fill in your credentials in .env"
echo "  3. Run: docker-compose up -d"
echo "  4. Access LibreChat at http://localhost:3080"
echo ""

#!/bin/bash

echo "🎮 Gaming Analytics Dashboard - Setup Script"
echo "=============================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✓ Node.js version: $(node --version)"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

echo "✓ Docker version: $(docker --version)"

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

echo "✓ Docker Compose version: $(docker-compose --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✓ Dependencies installed"
echo ""

# Set up environment files
echo "🔧 Setting up environment files..."

if [ ! -f .env ]; then
    cp .env.example .env
    echo "✓ Created .env file"
else
    echo "⚠ .env file already exists, skipping"
fi

if [ ! -f packages/backend/.env ]; then
    cp packages/backend/.env.example packages/backend/.env
    echo "✓ Created packages/backend/.env file"
else
    echo "⚠ packages/backend/.env file already exists, skipping"
fi

echo ""

# Set up Husky
echo "🪝 Setting up Git hooks..."
npm run prepare

if [ $? -ne 0 ]; then
    echo "❌ Failed to set up Git hooks"
    exit 1
fi

echo "✓ Git hooks configured"
echo ""

# Start Docker services
echo "🐳 Starting Docker services..."
docker-compose up -d

if [ $? -ne 0 ]; then
    echo "❌ Failed to start Docker services"
    exit 1
fi

echo "✓ Docker services started"
echo ""

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 5

# Check service health
echo "🏥 Checking service health..."
docker-compose ps

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Review and update .env files with your configuration"
echo "  2. Run 'npm run dev' to start the development servers"
echo "  3. Frontend: http://localhost:5173"
echo "  4. Backend: http://localhost:3000"
echo ""
echo "To stop Docker services: docker-compose down"
echo "To view logs: docker-compose logs -f"

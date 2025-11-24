# Gaming Analytics Dashboard - Setup Script (PowerShell)

Write-Host "🎮 Gaming Analytics Dashboard - Setup Script" -ForegroundColor Cyan
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Host "✓ Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed. Please install Node.js 18+ first." -ForegroundColor Red
    exit 1
}

# Check if Docker is installed
try {
    $dockerVersion = docker --version
    Write-Host "✓ Docker version: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker is not installed. Please install Docker first." -ForegroundColor Red
    exit 1
}

# Check if Docker Compose is installed
try {
    $composeVersion = docker-compose --version
    Write-Host "✓ Docker Compose version: $composeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker Compose is not installed. Please install Docker Compose first." -ForegroundColor Red
    exit 1
}

Write-Host ""

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

Write-Host "✓ Dependencies installed" -ForegroundColor Green
Write-Host ""

# Set up environment files
Write-Host "🔧 Setting up environment files..." -ForegroundColor Yellow

if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
    Write-Host "✓ Created .env file" -ForegroundColor Green
} else {
    Write-Host "⚠ .env file already exists, skipping" -ForegroundColor Yellow
}

if (-not (Test-Path packages/backend/.env)) {
    Copy-Item packages/backend/.env.example packages/backend/.env
    Write-Host "✓ Created packages/backend/.env file" -ForegroundColor Green
} else {
    Write-Host "⚠ packages/backend/.env file already exists, skipping" -ForegroundColor Yellow
}

Write-Host ""

# Set up Husky
Write-Host "🪝 Setting up Git hooks..." -ForegroundColor Yellow
npm run prepare

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to set up Git hooks" -ForegroundColor Red
    exit 1
}

Write-Host "✓ Git hooks configured" -ForegroundColor Green
Write-Host ""

# Start Docker services
Write-Host "🐳 Starting Docker services..." -ForegroundColor Yellow
docker-compose up -d

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to start Docker services" -ForegroundColor Red
    exit 1
}

Write-Host "✓ Docker services started" -ForegroundColor Green
Write-Host ""

# Wait for services to be ready
Write-Host "⏳ Waiting for services to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Check service health
Write-Host "🏥 Checking service health..." -ForegroundColor Yellow
docker-compose ps

Write-Host ""
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Review and update .env files with your configuration"
Write-Host "  2. Run 'npm run dev' to start the development servers"
Write-Host "  3. Frontend: http://localhost:5173"
Write-Host "  4. Backend: http://localhost:3000"
Write-Host ""
Write-Host "To stop Docker services: docker-compose down"
Write-Host "To view logs: docker-compose logs -f"

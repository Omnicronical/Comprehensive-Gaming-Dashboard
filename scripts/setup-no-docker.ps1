# Gaming Analytics Dashboard - Setup Without Docker (PowerShell)

Write-Host "🎮 Gaming Analytics Dashboard - Setup (No Docker)" -ForegroundColor Cyan
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Host "✓ Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed. Please install Node.js 18+ first." -ForegroundColor Red
    Write-Host "Download from: https://nodejs.org/" -ForegroundColor Yellow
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

# Create data directory
Write-Host "📁 Creating data directory..." -ForegroundColor Yellow
if (-not (Test-Path "data")) {
    New-Item -ItemType Directory -Path "data" | Out-Null
    Write-Host "✓ Created data directory" -ForegroundColor Green
} else {
    Write-Host "⚠ Data directory already exists" -ForegroundColor Yellow
}

Write-Host ""

# Set up environment files
Write-Host "🔧 Setting up environment files..." -ForegroundColor Yellow

if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
    Write-Host "✓ Created .env file" -ForegroundColor Green
    Write-Host ""
    Write-Host "⚠ IMPORTANT: Edit .env and set a 32-character ENCRYPTION_KEY" -ForegroundColor Yellow
    Write-Host "   Example: ENCRYPTION_KEY=12345678901234567890123456789012" -ForegroundColor Yellow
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

# Run migrations
Write-Host "🗄️  Running database migrations..." -ForegroundColor Yellow
npm run migrate:latest --workspace=packages/backend

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to run migrations" -ForegroundColor Red
    Write-Host "   Make sure you've set DB_CLIENT=better-sqlite3 in .env" -ForegroundColor Yellow
    exit 1
}

Write-Host "✓ Database migrations completed" -ForegroundColor Green
Write-Host ""

Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Edit .env and set a 32-character ENCRYPTION_KEY" -ForegroundColor White
Write-Host "  2. Get a Steam API key from https://steamcommunity.com/dev/apikey" -ForegroundColor White
Write-Host "  3. Add STEAM_API_KEY to your .env file" -ForegroundColor White
Write-Host "  4. Run 'npm run dev' to start the servers" -ForegroundColor White
Write-Host ""
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Cyan
Write-Host "Backend:  http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "See SETUP-NO-DOCKER.md for detailed instructions" -ForegroundColor Gray

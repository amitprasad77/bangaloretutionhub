# Bangalore Tuition Hub - Setup Script
Write-Host "🚀 Setting up Bangalore Tuition Hub..." -ForegroundColor Cyan
Write-Host ""

# Check Node.js installation
Write-Host "📦 Checking Node.js installation..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js $nodeVersion found" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found. Please install Node.js 18+ from nodejs.org" -ForegroundColor Red
    exit 1
}

# Check if .env.local exists
Write-Host ""
Write-Host "🔐 Checking environment variables..." -ForegroundColor Yellow
if (Test-Path .env.local) {
    Write-Host "✅ .env.local file found" -ForegroundColor Green
} else {
    Write-Host "⚠️  .env.local not found. Copying from example..." -ForegroundColor Yellow
    Copy-Item .env.local.example .env.local
    Write-Host "📝 Please edit .env.local with your Supabase credentials" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "To get your Supabase credentials:" -ForegroundColor White
    Write-Host "1. Go to https://supabase.com" -ForegroundColor White
    Write-Host "2. Create a new project (or use existing)" -ForegroundColor White
    Write-Host "3. Go to Project Settings → API" -ForegroundColor White
    Write-Host "4. Copy Project URL and anon key to .env.local" -ForegroundColor White
    Write-Host "5. Go to Project Settings → Database" -ForegroundColor White
    Write-Host "6. Copy connection string to DATABASE_URL in .env.local" -ForegroundColor White
    Write-Host ""
    
    $continue = Read-Host "Have you configured .env.local? (y/n)"
    if ($continue -ne "y") {
        Write-Host "⏸️  Setup paused. Please configure .env.local and run this script again." -ForegroundColor Yellow
        exit 0
    }
}

# Install dependencies
Write-Host ""
Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
Write-Host "This may take a few minutes..." -ForegroundColor Gray
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
npm install

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Dependencies installed successfully" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

# Set up database
Write-Host ""
Write-Host "🗄️  Setting up database..." -ForegroundColor Yellow
$setupDb = Read-Host "Do you want to push the database schema to Supabase? (y/n)"
if ($setupDb -eq "y") {
    npm run db:push
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Database schema created successfully" -ForegroundColor Green
        
        Write-Host ""
        $seedDb = Read-Host "Do you want to seed the database with initial data? (y/n)"
        if ($seedDb -eq "y") {
            npm run db:seed
            
            if ($LASTEXITCODE -eq 0) {
                Write-Host "✅ Database seeded successfully" -ForegroundColor Green
            } else {
                Write-Host "⚠️  Failed to seed database. You can run 'npm run db:seed' later." -ForegroundColor Yellow
            }
        }
    } else {
        Write-Host "❌ Failed to create database schema" -ForegroundColor Red
        Write-Host "Please check your DATABASE_URL in .env.local" -ForegroundColor Yellow
        exit 1
    }
}

# Setup complete
Write-Host ""
Write-Host "✨ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Run 'npm run dev' to start the development server" -ForegroundColor White
Write-Host "2. Open http://localhost:3000 in your browser" -ForegroundColor White
Write-Host "3. Start building your tutoring platform!" -ForegroundColor White
Write-Host ""
Write-Host "Useful commands:" -ForegroundColor Cyan
Write-Host "  npm run dev          - Start development server" -ForegroundColor Gray
Write-Host "  npm run build        - Build for production" -ForegroundColor Gray
Write-Host "  npm run db:studio    - Open Prisma Studio (database GUI)" -ForegroundColor Gray
Write-Host "  npm run db:seed      - Seed database with initial data" -ForegroundColor Gray
Write-Host ""

$startDev = Read-Host "Do you want to start the development server now? (y/n)"
if ($startDev -eq "y") {
    Write-Host ""
    Write-Host "🚀 Starting development server..." -ForegroundColor Cyan
    Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Gray
    Write-Host ""
    npm run dev
}

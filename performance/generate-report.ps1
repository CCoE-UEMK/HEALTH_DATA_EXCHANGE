# Performance Test Report Generator for PowerShell
# Run this script to generate complete performance analysis data

Write-Host "===================================" -ForegroundColor Cyan
Write-Host "Performance Test Report Generator" -ForegroundColor Cyan
Write-Host "===================================" -ForegroundColor Cyan
Write-Host ""

# Create reports directory
$reportsDir = "reports"
if (-not (Test-Path $reportsDir)) {
    New-Item -ItemType Directory -Path $reportsDir | Out-Null
}

# Get current timestamp
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"

Write-Host "Starting performance tests..." -ForegroundColor Green
Write-Host "Timestamp: $timestamp" -ForegroundColor Yellow
Write-Host ""

# Run frontend load test
Write-Host "[1/3] Running frontend load test..." -ForegroundColor Yellow
npm run perf:frontend -- --output "performance/reports/frontend-$timestamp.json"

# Run user flows test
Write-Host "[2/3] Running user flows test..." -ForegroundColor Yellow
npx artillery run performance/user-flows.yml --output "performance/reports/flows-$timestamp.json"

# Run blockchain simulation
Write-Host "[3/3] Running blockchain simulation..." -ForegroundColor Yellow
npx artillery run performance/blockchain-simulation.yml --output "performance/reports/blockchain-$timestamp.json"

# Generate HTML reports
Write-Host ""
Write-Host "Generating HTML reports..." -ForegroundColor Green
npx artillery report "performance/reports/frontend-$timestamp.json" --output "performance/reports/frontend-$timestamp.html"
npx artillery report "performance/reports/flows-$timestamp.json" --output "performance/reports/flows-$timestamp.html"
npx artillery report "performance/reports/blockchain-$timestamp.json" --output "performance/reports/blockchain-$timestamp.html"

Write-Host ""
Write-Host "===================================" -ForegroundColor Cyan
Write-Host "Tests completed!" -ForegroundColor Green
Write-Host "===================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Reports generated:" -ForegroundColor Green
Write-Host "  - performance/reports/frontend-$timestamp.html" -ForegroundColor White
Write-Host "  - performance/reports/flows-$timestamp.html" -ForegroundColor White
Write-Host "  - performance/reports/blockchain-$timestamp.html" -ForegroundColor White
Write-Host ""
Write-Host "Open these files in your browser to view detailed results." -ForegroundColor Yellow
Write-Host ""
Read-Host "Press Enter to exit"

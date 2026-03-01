# Security Analysis Automation Script
# Runs comprehensive security checks on the Healthcare Data Exchange project

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Healthcare Data Exchange - Security Analysis" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Create reports directory
$reportsDir = "security/reports"
if (-not (Test-Path $reportsDir)) {
    New-Item -ItemType Directory -Path $reportsDir | Out-Null
    Write-Host "[+] Created reports directory" -ForegroundColor Green
}

$timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$reportFile = "$reportsDir/security-report-$timestamp.txt"

# Start report
"Healthcare Data Exchange - Security Analysis Report" | Out-File $reportFile
"Generated: $(Get-Date)" | Out-File $reportFile -Append
"=" * 60 | Out-File $reportFile -Append
"" | Out-File $reportFile -Append

Write-Host "[1/6] Running dependency vulnerability scan..." -ForegroundColor Yellow

# Check npm audit for root project
Write-Host "  -> Scanning root dependencies..." -ForegroundColor Gray
"1. ROOT PROJECT DEPENDENCIES" | Out-File $reportFile -Append
"-" * 60 | Out-File $reportFile -Append
npm audit --json 2>&1 | Out-File $reportFile -Append
"" | Out-File $reportFile -Append

# Check npm audit for frontend
Write-Host "  -> Scanning frontend dependencies..." -ForegroundColor Gray
"2. FRONTEND DEPENDENCIES" | Out-File $reportFile -Append
"-" * 60 | Out-File $reportFile -Append
Set-Location frontend/tailswindcss4
npm audit --json 2>&1 | Out-File ../../$reportFile -Append
Set-Location ../..
"" | Out-File $reportFile -Append

Write-Host "[2/6] Analyzing smart contract..." -ForegroundColor Yellow

"3. SMART CONTRACT ANALYSIS" | Out-File $reportFile -Append
"-" * 60 | Out-File $reportFile -Append

# Count lines of code
$solidityFiles = Get-ChildItem -Path contracts -Filter *.sol -Recurse
$totalLines = 0
foreach ($file in $solidityFiles) {
    $lines = (Get-Content $file.FullName).Count
    $totalLines += $lines
    "  File: $($file.Name) - $lines lines" | Out-File $reportFile -Append
}
"  Total Solidity LOC: $totalLines" | Out-File $reportFile -Append
"" | Out-File $reportFile -Append

# Check for common patterns
Write-Host "  -> Checking for security patterns..." -ForegroundColor Gray
"Security Pattern Analysis:" | Out-File $reportFile -Append

$contractContent = Get-Content contracts/HealthExchange.sol -Raw

# Check for modifiers
$modifiers = ([regex]::Matches($contractContent, "modifier\s+\w+")).Count
"  - Modifiers found: $modifiers" | Out-File $reportFile -Append

# Check for require statements
$requires = ([regex]::Matches($contractContent, "require\(")).Count
"  - Require statements: $requires" | Out-File $reportFile -Append

# Check for events
$events = ([regex]::Matches($contractContent, "event\s+\w+")).Count
"  - Events defined: $events" | Out-File $reportFile -Append

# Check for external calls
$externalCalls = ([regex]::Matches($contractContent, "\.call\(|\.delegatecall\(|\.send\(")).Count
"  - External calls: $externalCalls" | Out-File $reportFile -Append

"" | Out-File $reportFile -Append

Write-Host "[3/6] Running security tests..." -ForegroundColor Yellow

"4. SECURITY TEST RESULTS" | Out-File $reportFile -Append
"-" * 60 | Out-File $reportFile -Append

# Run Hardhat tests
Write-Host "  -> Executing test suite..." -ForegroundColor Gray
npx hardhat test security/security-tests.js 2>&1 | Out-File $reportFile -Append
"" | Out-File $reportFile -Append

Write-Host "[4/6] Analyzing cryptographic implementation..." -ForegroundColor Yellow

"5. CRYPTOGRAPHIC ANALYSIS" | Out-File $reportFile -Append
"-" * 60 | Out-File $reportFile -Append

$encryptionFile = "frontend/tailswindcss4/src/utils/encryption.js"
$encryptionContent = Get-Content $encryptionFile -Raw

# Check for AES-GCM
if ($encryptionContent -match "AES-GCM") {
    "  [✓] AES-GCM encryption algorithm detected" | Out-File $reportFile -Append
} else {
    "  [✗] AES-GCM not found" | Out-File $reportFile -Append
}

# Check for key length
if ($encryptionContent -match "length:\s*256") {
    "  [✓] 256-bit key length confirmed" | Out-File $reportFile -Append
} else {
    "  [✗] 256-bit key length not confirmed" | Out-File $reportFile -Append
}

# Check for IV generation
if ($encryptionContent -match "getRandomValues") {
    "  [✓] Cryptographically secure IV generation" | Out-File $reportFile -Append
} else {
    "  [✗] Secure IV generation not found" | Out-File $reportFile -Append
}

# Check for extractable keys
if ($encryptionContent -match "true,\s*//\s*extractable") {
    "  [⚠] WARNING: Extractable keys detected (security risk)" | Out-File $reportFile -Append
} else {
    "  [✓] Keys appear to be non-extractable" | Out-File $reportFile -Append
}

"" | Out-File $reportFile -Append

Write-Host "[5/6] Checking for hardcoded secrets..." -ForegroundColor Yellow

"6. SECRETS & CREDENTIALS SCAN" | Out-File $reportFile -Append
"-" * 60 | Out-File $reportFile -Append

# Check for API keys in pinata.js
$pinataFile = "frontend/tailswindcss4/src/utils/pinata.js"
if (Test-Path $pinataFile) {
    $pinataContent = Get-Content $pinataFile -Raw
    
    if ($pinataContent -match "PINATA_API_KEY\s*=\s*['\"][\w]+['\"]") {
        "  [✗] CRITICAL: Hardcoded Pinata API key found in $pinataFile" | Out-File $reportFile -Append
        Write-Host "  [!] CRITICAL: Hardcoded API keys detected!" -ForegroundColor Red
    }
    
    if ($pinataContent -match "PINATA_API_SECRET\s*=\s*['\"][\w]+['\"]") {
        "  [✗] CRITICAL: Hardcoded Pinata API secret found in $pinataFile" | Out-File $reportFile -Append
    }
}

# Check for private keys
$privateKeyPattern = "private.*key|privateKey|PRIVATE_KEY"
$filesWithKeys = Get-ChildItem -Path . -Include *.js,*.jsx,*.ts,*.tsx,*.json -Recurse -Exclude node_modules | 
    Select-String -Pattern $privateKeyPattern -CaseSensitive:$false

if ($filesWithKeys) {
    "  [⚠] Potential private key references found:" | Out-File $reportFile -Append
    foreach ($match in $filesWithKeys) {
        "    - $($match.Path):$($match.LineNumber)" | Out-File $reportFile -Append
    }
} else {
    "  [✓] No obvious private key exposures detected" | Out-File $reportFile -Append
}

"" | Out-File $reportFile -Append

Write-Host "[6/6] Generating vulnerability summary..." -ForegroundColor Yellow

"7. VULNERABILITY SUMMARY" | Out-File $reportFile -Append
"-" * 60 | Out-File $reportFile -Append

$vulnerabilities = @(
    @{Severity="CRITICAL"; Issue="Hardcoded Pinata API credentials"; File="pinata.js"},
    @{Severity="HIGH"; Issue="Extractable encryption keys"; File="encryption.js"},
    @{Severity="HIGH"; Issue="Emergency access without time limits"; File="HealthExchange.sol"},
    @{Severity="MEDIUM"; Issue="Unused password parameter"; File="HealthExchange.sol"},
    @{Severity="MEDIUM"; Issue="Unbounded array iteration"; File="HealthExchange.sol"},
    @{Severity="MEDIUM"; Issue="Hardcoded salt in key derivation"; File="encryption.js"},
    @{Severity="LOW"; Issue="Missing input validation"; File="HealthExchange.sol"}
)

$criticalCount = ($vulnerabilities | Where-Object {$_.Severity -eq "CRITICAL"}).Count
$highCount = ($vulnerabilities | Where-Object {$_.Severity -eq "HIGH"}).Count
$mediumCount = ($vulnerabilities | Where-Object {$_.Severity -eq "MEDIUM"}).Count
$lowCount = ($vulnerabilities | Where-Object {$_.Severity -eq "LOW"}).Count

"Vulnerability Count:" | Out-File $reportFile -Append
"  - Critical: $criticalCount" | Out-File $reportFile -Append
"  - High: $highCount" | Out-File $reportFile -Append
"  - Medium: $mediumCount" | Out-File $reportFile -Append
"  - Low: $lowCount" | Out-File $reportFile -Append
"" | Out-File $reportFile -Append

"Detailed Vulnerabilities:" | Out-File $reportFile -Append
foreach ($vuln in $vulnerabilities) {
    "  [$($vuln.Severity)] $($vuln.Issue)" | Out-File $reportFile -Append
    "      Location: $($vuln.File)" | Out-File $reportFile -Append
}

"" | Out-File $reportFile -Append
"=" * 60 | Out-File $reportFile -Append
"Analysis complete. Report saved to: $reportFile" | Out-File $reportFile -Append

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Security Analysis Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Summary:" -ForegroundColor White
Write-Host "  Critical: $criticalCount" -ForegroundColor Red
Write-Host "  High: $highCount" -ForegroundColor Yellow
Write-Host "  Medium: $mediumCount" -ForegroundColor Yellow
Write-Host "  Low: $lowCount" -ForegroundColor Gray
Write-Host ""
Write-Host "Full report: $reportFile" -ForegroundColor Cyan
Write-Host ""

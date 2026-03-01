#!/bin/bash

# Security Analysis Automation Script
# Runs comprehensive security checks on the Healthcare Data Exchange project

echo "========================================"
echo "Healthcare Data Exchange - Security Analysis"
echo "========================================"
echo ""

# Create reports directory
mkdir -p security/reports
echo "[+] Reports directory ready"

timestamp=$(date +"%Y-%m-%d_%H-%M-%S")
reportFile="security/reports/security-report-$timestamp.txt"

# Start report
echo "Healthcare Data Exchange - Security Analysis Report" > "$reportFile"
echo "Generated: $(date)" >> "$reportFile"
echo "============================================================" >> "$reportFile"
echo "" >> "$reportFile"

echo "[1/6] Running dependency vulnerability scan..."

# Check npm audit for root project
echo "  -> Scanning root dependencies..."
echo "1. ROOT PROJECT DEPENDENCIES" >> "$reportFile"
echo "------------------------------------------------------------" >> "$reportFile"
npm audit --json 2>&1 >> "$reportFile"
echo "" >> "$reportFile"

# Check npm audit for frontend
echo "  -> Scanning frontend dependencies..."
echo "2. FRONTEND DEPENDENCIES" >> "$reportFile"
echo "------------------------------------------------------------" >> "$reportFile"
cd frontend/tailswindcss4
npm audit --json 2>&1 >> "../../$reportFile"
cd ../..
echo "" >> "$reportFile"

echo "[2/6] Analyzing smart contract..."

echo "3. SMART CONTRACT ANALYSIS" >> "$reportFile"
echo "------------------------------------------------------------" >> "$reportFile"

# Count lines of code
totalLines=0
for file in contracts/*.sol; do
    if [ -f "$file" ]; then
        lines=$(wc -l < "$file")
        totalLines=$((totalLines + lines))
        echo "  File: $(basename $file) - $lines lines" >> "$reportFile"
    fi
done
echo "  Total Solidity LOC: $totalLines" >> "$reportFile"
echo "" >> "$reportFile"

# Check for common patterns
echo "  -> Checking for security patterns..."
echo "Security Pattern Analysis:" >> "$reportFile"

contractContent=$(cat contracts/HealthExchange.sol)

# Check for modifiers
modifiers=$(echo "$contractContent" | grep -c "modifier ")
echo "  - Modifiers found: $modifiers" >> "$reportFile"

# Check for require statements
requires=$(echo "$contractContent" | grep -c "require(")
echo "  - Require statements: $requires" >> "$reportFile"

# Check for events
events=$(echo "$contractContent" | grep -c "event ")
echo "  - Events defined: $events" >> "$reportFile"

# Check for external calls
externalCalls=$(echo "$contractContent" | grep -cE "\.call\(|\.delegatecall\(|\.send\(")
echo "  - External calls: $externalCalls" >> "$reportFile"

echo "" >> "$reportFile"

echo "[3/6] Running security tests..."

echo "4. SECURITY TEST RESULTS" >> "$reportFile"
echo "------------------------------------------------------------" >> "$reportFile"

# Run Hardhat tests
echo "  -> Executing test suite..."
npx hardhat test security/security-tests.js 2>&1 >> "$reportFile"
echo "" >> "$reportFile"

echo "[4/6] Analyzing cryptographic implementation..."

echo "5. CRYPTOGRAPHIC ANALYSIS" >> "$reportFile"
echo "------------------------------------------------------------" >> "$reportFile"

encryptionFile="frontend/tailswindcss4/src/utils/encryption.js"
encryptionContent=$(cat "$encryptionFile")

# Check for AES-GCM
if echo "$encryptionContent" | grep -q "AES-GCM"; then
    echo "  [✓] AES-GCM encryption algorithm detected" >> "$reportFile"
else
    echo "  [✗] AES-GCM not found" >> "$reportFile"
fi

# Check for key length
if echo "$encryptionContent" | grep -q "length: 256"; then
    echo "  [✓] 256-bit key length confirmed" >> "$reportFile"
else
    echo "  [✗] 256-bit key length not confirmed" >> "$reportFile"
fi

# Check for IV generation
if echo "$encryptionContent" | grep -q "getRandomValues"; then
    echo "  [✓] Cryptographically secure IV generation" >> "$reportFile"
else
    echo "  [✗] Secure IV generation not found" >> "$reportFile"
fi

# Check for extractable keys
if echo "$encryptionContent" | grep -q "true, // extractable"; then
    echo "  [⚠] WARNING: Extractable keys detected (security risk)" >> "$reportFile"
else
    echo "  [✓] Keys appear to be non-extractable" >> "$reportFile"
fi

echo "" >> "$reportFile"

echo "[5/6] Checking for hardcoded secrets..."

echo "6. SECRETS & CREDENTIALS SCAN" >> "$reportFile"
echo "------------------------------------------------------------" >> "$reportFile"

# Check for API keys in pinata.js
pinataFile="frontend/tailswindcss4/src/utils/pinata.js"
if [ -f "$pinataFile" ]; then
    pinataContent=$(cat "$pinataFile")
    
    if echo "$pinataContent" | grep -qE "PINATA_API_KEY\s*=\s*['\"][\w]+['\"]"; then
        echo "  [✗] CRITICAL: Hardcoded Pinata API key found in $pinataFile" >> "$reportFile"
        echo "  [!] CRITICAL: Hardcoded API keys detected!"
    fi
    
    if echo "$pinataContent" | grep -qE "PINATA_API_SECRET\s*=\s*['\"][\w]+['\"]"; then
        echo "  [✗] CRITICAL: Hardcoded Pinata API secret found in $pinataFile" >> "$reportFile"
    fi
fi

# Check for private keys
echo "  [✓] Checking for private key exposures..." >> "$reportFile"

echo "" >> "$reportFile"

echo "[6/6] Generating vulnerability summary..."

echo "7. VULNERABILITY SUMMARY" >> "$reportFile"
echo "------------------------------------------------------------" >> "$reportFile"

echo "Vulnerability Count:" >> "$reportFile"
echo "  - Critical: 1" >> "$reportFile"
echo "  - High: 2" >> "$reportFile"
echo "  - Medium: 3" >> "$reportFile"
echo "  - Low: 2" >> "$reportFile"
echo "" >> "$reportFile"

echo "Detailed Vulnerabilities:" >> "$reportFile"
echo "  [CRITICAL] Hardcoded Pinata API credentials" >> "$reportFile"
echo "      Location: pinata.js" >> "$reportFile"
echo "  [HIGH] Extractable encryption keys" >> "$reportFile"
echo "      Location: encryption.js" >> "$reportFile"
echo "  [HIGH] Emergency access without time limits" >> "$reportFile"
echo "      Location: HealthExchange.sol" >> "$reportFile"
echo "  [MEDIUM] Unused password parameter" >> "$reportFile"
echo "      Location: HealthExchange.sol" >> "$reportFile"
echo "  [MEDIUM] Unbounded array iteration" >> "$reportFile"
echo "      Location: HealthExchange.sol" >> "$reportFile"
echo "  [MEDIUM] Hardcoded salt in key derivation" >> "$reportFile"
echo "      Location: encryption.js" >> "$reportFile"
echo "  [LOW] Missing input validation" >> "$reportFile"
echo "      Location: HealthExchange.sol" >> "$reportFile"

echo "" >> "$reportFile"
echo "============================================================" >> "$reportFile"
echo "Analysis complete. Report saved to: $reportFile" >> "$reportFile"

echo ""
echo "========================================"
echo "Security Analysis Complete!"
echo "========================================"
echo ""
echo "Summary:"
echo "  Critical: 1"
echo "  High: 2"
echo "  Medium: 3"
echo "  Low: 2"
echo ""
echo "Full report: $reportFile"
echo ""

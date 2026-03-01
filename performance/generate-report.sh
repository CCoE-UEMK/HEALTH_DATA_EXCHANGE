#!/bin/bash
# Performance Test Report Generator
# Run this script to generate complete performance analysis data

echo "==================================="
echo "Performance Test Report Generator"
echo "==================================="
echo ""

# Create reports directory
mkdir -p performance/reports

# Get current timestamp
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

echo "Starting performance tests..."
echo "Timestamp: $TIMESTAMP"
echo ""

# Run frontend load test
echo "[1/3] Running frontend load test..."
npm run perf:frontend -- --output "performance/reports/frontend-${TIMESTAMP}.json"

# Run user flows test
echo "[2/3] Running user flows test..."
artillery run performance/user-flows.yml --output "performance/reports/flows-${TIMESTAMP}.json"

# Run blockchain simulation
echo "[3/3] Running blockchain simulation..."
artillery run performance/blockchain-simulation.yml --output "performance/reports/blockchain-${TIMESTAMP}.json"

# Generate HTML reports
echo ""
echo "Generating HTML reports..."
artillery report "performance/reports/frontend-${TIMESTAMP}.json" --output "performance/reports/frontend-${TIMESTAMP}.html"
artillery report "performance/reports/flows-${TIMESTAMP}.json" --output "performance/reports/flows-${TIMESTAMP}.html"
artillery report "performance/reports/blockchain-${TIMESTAMP}.json" --output "performance/reports/blockchain-${TIMESTAMP}.html"

echo ""
echo "==================================="
echo "Tests completed!"
echo "==================================="
echo ""
echo "Reports generated:"
echo "  - performance/reports/frontend-${TIMESTAMP}.html"
echo "  - performance/reports/flows-${TIMESTAMP}.html"
echo "  - performance/reports/blockchain-${TIMESTAMP}.html"
echo ""
echo "Open these files in your browser to view detailed results."

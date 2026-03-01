# Performance Testing Guide

## Setup

1. Install Artillery:
```bash
npm install
```

2. Start your frontend dev server:
```bash
cd frontend/tailswindcss4
npm run dev
```

## Running Tests

### Quick Tests
```bash
# Test frontend page loads
npm run perf:frontend

# Test user flows
npm run perf:flows

# Run all tests
npm run perf:all

# Generate HTML report
npm run perf:report
```

### Individual Test Files
```bash
# Frontend load testing
artillery run performance/frontend-load.yml

# User flow testing
artillery run performance/user-flows.yml

# Blockchain simulation
artillery run performance/blockchain-simulation.yml

# With HTML report
artillery run performance/frontend-load.yml --output performance/reports/report.json
artillery report performance/reports/report.json
```

## Test Coverage

### 1. Frontend Load Testing (`frontend-load.yml`)
- Landing page performance
- Login/Register page loads
- Dashboard access (Patient/Doctor/Hospital)
- Static asset loading
- Load phases: Warm up → Sustained → Spike

### 2. User Flows (`user-flows.yml`)
- Complete patient journey (register → login → upload → permissions)
- Doctor workflow (login → patients → prescriptions)
- Hospital workflow (login → patients → emergency access)
- Rapid navigation stress test

### 3. Blockchain Simulation (`blockchain-simulation.yml`)
- Patient registration with blockchain
- Permission granting
- Doctor accessing records
- Prescription creation
- IPFS file upload simulation
- Emergency data access

## Understanding Results

Key metrics to watch:
- **Response time (p95, p99)**: 95th/99th percentile response times
- **RPS**: Requests per second
- **Error rate**: Failed requests percentage
- **Latency**: Min/Max/Median response times

### Good Targets
- Page loads: < 2s (p95)
- API calls: < 500ms (p95)
- Blockchain ops: < 3s (simulated)
- Error rate: < 1%

## Customization

Edit `.yml` files to:
- Change load patterns (duration, arrivalRate)
- Add new scenarios
- Modify think times
- Adjust weights for scenario distribution

## Notes

- Tests run against `http://localhost:5173` (Vite dev server)
- Blockchain interactions are simulated (500-2500ms delay)
- IPFS uploads are simulated (200ms per MB)
- For production testing, update `target` in config files
- Reports are saved to `performance/reports/` (gitignored)

## Blockchain-Specific Testing

For actual blockchain performance:
1. Use Hardhat's gas reporting
2. Test on local network first
3. Monitor transaction times on testnet
4. Use `hardhat test --gas-reporter` for contract performance

## Next Steps

1. Run baseline tests before optimization
2. Make performance improvements
3. Run tests again to compare
4. Document improvements in reports

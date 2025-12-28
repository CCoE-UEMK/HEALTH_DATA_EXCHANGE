# 🦊 MetaMask Setup Guide for Health Data Exchange

## 📋 Step-by-Step MetaMask Configuration

### **Step 1: Add Hardhat Local Network**

1. **Open MetaMask** in your browser
2. **Click the network dropdown** (usually shows "Ethereum Mainnet")
3. **Click "Add Network"** or "Add a network manually"
4. **Enter the following details:**

```
Network Name: Hardhat Local
New RPC URL: http://localhost:8545
Chain ID: 31337
Currency Symbol: ETH
Block Explorer URL: (leave empty)
```

5. **Click "Save"** to add the network
6. **Switch to the Hardhat Local network**

### **Step 2: Import Test Accounts**

Import these 3 accounts for testing different roles:


### **How to Import Accounts:**

1. **Click the account icon** (circle) in MetaMask
2. **Select "Import Account"**
3. **Choose "Private Key"**
4. **Paste the private key** (without 0x prefix if required)
5. **Click "Import"**
6. **Rename the account** (e.g., "Patient Test", "Doctor Test", "Hospital Test")

### **Step 3: Test the Setup**

1. **Open your web app**: `http://localhost:5173`
2. **Connect MetaMask** when prompted
3. **Switch between accounts** to test different roles
4. **Register each account** with their respective roles

## 🔐 Security Notes

⚠️ **IMPORTANT**: These are test accounts for development only!
- Never use these private keys on mainnet
- These accounts are publicly known
- Only use for local testing

## 🧪 Testing Workflow

### **Patient Testing (Account #0)**
1. Switch to Patient account in MetaMask
2. Register as Patient with HH Number (e.g., 123456)
3. Upload medical reports
4. Grant access to Doctor/Hospital
5. View audit logs

### **Doctor Testing (Account #1)**
1. Switch to Doctor account in MetaMask
2. Register as Doctor with HH Number (e.g., 234567)
3. Request access to patient records
4. View authorized patient reports
5. Add prescriptions/medical notes

### **Hospital Testing (Account #2)**
1. Switch to Hospital account in MetaMask
2. Register as Hospital with HH Number (e.g., 345678)
3. Access patient records (with permission)
4. Test emergency access features
5. Add diagnostic reports

## 🚀 Quick Commands Reference

```bash
# Start Hardhat Network
npx hardhat node

# Deploy Contract
npx hardhat run scripts/deploy.js --network localhost

# Start Frontend
cd frontend/tailswindcss4 && npm run dev
```

## 🔧 Troubleshooting

### **Common Issues:**

1. **"Nonce too high" error**: Reset account in MetaMask
   - Settings → Advanced → Reset Account

2. **Network connection issues**: 
   - Ensure Hardhat node is running on port 8545
   - Check RPC URL is exactly `http://localhost:8545`

3. **Transaction failures**:
   - Check you have enough ETH (should have 10,000)
   - Ensure you're on the correct network

4. **Contract not found**:
   - Verify contract address matches deployment
   - Redeploy if necessary

## 📱 Mobile Testing (Optional)

For mobile testing, you can use:
- MetaMask Mobile app
- WalletConnect integration
- Use `--host` flag with Vite for network access
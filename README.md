# Health Data Exchange Platform

A comprehensive blockchain-based health data management system that enables secure sharing of medical records between patients, doctors, and hospitals while maintaining complete data privacy and access control.

## 🏥 Project Overview

The Health Data Exchange Platform is a decentralized application (DApp) built on Ethereum blockchain that revolutionizes how medical data is stored, shared, and accessed. The platform ensures patient data sovereignty while enabling seamless collaboration between healthcare providers.

### 🎯 Key Features

#### **Multi-Role Architecture**
- **Patients**: Complete control over their medical data with granular access permissions
- **Doctors**: Secure access to authorized patient records and ability to add medical reports
- **Hospitals**: Emergency access capabilities and comprehensive patient management

#### **Core Functionalities**

1. **Secure Registration System**
   - Blockchain-based user registration with unique Health Hash (HH) numbers
   - Role-based access control (Patient/Doctor/Hospital)
   - MetaMask wallet integration for identity verification

2. **Medical Report Management**
   - IPFS-based document storage for scalability and decentralization
   - Encrypted file uploads with metadata tracking
   - Version control and audit trails for all medical documents

3. **Granular Access Control**
   - Patient-controlled permission system
   - Time-based access grants and revocations
   - Emergency access protocols for hospitals

4. **Comprehensive Audit System**
   - Immutable audit logs for all data access and modifications
   - Real-time activity tracking
   - Compliance reporting for regulatory requirements

5. **Emergency Protocols**
   - Hospital emergency sharing capabilities
   - Critical care data access without patient consent in emergencies
   - Automated audit logging for emergency access

#### **Advanced Features**

- **Data Interoperability**: Standardized medical data formats
- **Privacy by Design**: Zero-knowledge proofs for sensitive data
- **Scalable Architecture**: IPFS integration for large file storage
- **Real-time Notifications**: Event-driven updates for all stakeholders
- **Mobile Responsive**: Cross-platform accessibility

## 🛠️ Technology Stack

### **Blockchain Layer**
- **Smart Contracts**: Solidity ^0.8.20
- **Development Framework**: Hardhat 2.25.0
- **Network**: Ethereum (Local/Testnet/Mainnet compatible)
- **Deployment**: Hardhat Ignition modules

### **Frontend Stack**
- **Framework**: React 19.1.0
- **Build Tool**: Vite 7.0.4
- **Styling**: Tailwind CSS 4.1.11
- **Routing**: React Router DOM 7.6.3
- **Blockchain Integration**: Ethers.js 6.15.0

### **Storage & Infrastructure**
- **Decentralized Storage**: IPFS (InterPlanetary File System)
- **File Management**: Pinata Cloud for IPFS pinning
- **Wallet Integration**: MetaMask
- **Development Server**: Local Hardhat network

### **Development Tools**
- **Linting**: ESLint 9.30.1
- **Testing**: Hardhat Toolbox
- **Package Management**: npm
- **Version Control**: Git

## 📋 Smart Contract Architecture

### **Core Contract: HealthExchange.sol**

#### **Data Structures**
```solidity
enum Role { None, Patient, Doctor, Hospital }

struct User {
    string name;
    string email;
    string phone;
    uint256 hhNumber;    // 6-digit Health Hash number
    string addr;
    Role role;
    address wallet;
    bool exists;
}

struct Report {
    string cid;          // IPFS hash from Pinata
    address uploader;
    uint256 timestamp;
    string description;
}

struct AuditLog {
    address actor;
    string action;
    uint256 timestamp;
    uint256 hhNumber;
    string details;
}
```

#### **Key Functions**

1. **User Management**
   - `register()`: Multi-role user registration
   - `getUserInfo()`: Retrieve user profile data

2. **Report Management**
   - `uploadReport()`: Patient report uploads
   - `addReportToPatient()`: Doctor/Hospital report additions
   - `getReports()`: Authorized report retrieval

3. **Access Control**
   - `grantAccess()`: Patient-controlled permission grants
   - `revokeAccess()`: Permission revocation
   - `emergencyShare()`: Hospital emergency access

4. **Audit & Compliance**
   - `getAuditLogs()`: Complete audit trail retrieval
   - Automatic logging for all sensitive operations

## 🎨 Frontend Architecture

### **Page Structure**
```
├── Landing Page (/)
├── Authentication
│   ├── Register (/register)
│   └── Login (/login)
├── Patient Portal
│   ├── Dashboard (/patient/dashboard)
│   ├── Reports (/patient/reports)
│   ├── Upload (/patient/upload)
│   └── Permissions (/patient/permissions)
├── Doctor Portal
│   ├── Dashboard (/doctor/dashboard)
│   ├── Patients (/doctor/patients)
│   ├── Patient Details (/doctor/patient-details)
│   └── Add Prescription (/doctor/add-prescription)
└── Hospital Portal
    ├── Dashboard (/hospital/dashboard)
    ├── Patients (/hospital/patients)
    ├── Emergency Share (/hospital/emergency-share)
    └── Patient Management
```

### **Component Architecture**
- **Reusable Components**: Header, Footer, Forms
- **Role-specific Components**: Dashboards, Navigation
- **Utility Components**: Loading states, Error handling

## 🔐 Security Features

### **Blockchain Security**
- **Access Modifiers**: Role-based function restrictions
- **Input Validation**: Comprehensive parameter checking
- **Reentrancy Protection**: Secure state management
- **Event Logging**: Transparent operation tracking

### **Frontend Security**
- **Wallet Verification**: MetaMask signature validation
- **HTTPS Enforcement**: Secure data transmission
- **Input Sanitization**: XSS prevention
- **Error Handling**: Secure error messages

### **Data Privacy**
- **IPFS Encryption**: Client-side file encryption
- **Minimal On-chain Data**: Only hashes stored on blockchain
- **Access Control Lists**: Granular permission management
- **Audit Trails**: Complete access logging

## 🚀 Getting Started

### **Prerequisites**
- Node.js (v16 or higher)
- npm or yarn
- MetaMask browser extension
- Git

### **Installation & Setup**

1. **Clone the repository**
```bash
git clone <repository-url>
cd health-data-exchange
```

2. **Install dependencies**
```bash
# Root dependencies (Hardhat)
npm install
or npm install --force

Terminal 1
npx hardhat node

terminal 2
npx hardhat run scripts/deploy.js --network localhost

terminal 3
cd frontend/tailswindcss4
npm run dev

# OPTIONAL XDC PAY


6. **Configure MetaMask**
   - Network: `http://localhost:8545`
   - Chain ID: `31337`
   - Import test accounts using provided private keys

### **Access the Application**
- Frontend: `http://localhost:5173`
- Blockchain: `http://localhost:8545`

## 📊 Use Cases & Workflows

### **Patient Workflow**
1. Register with personal details and HH number
2. Upload medical reports via IPFS
3. Grant access to specific doctors/hospitals
4. Monitor access logs and revoke permissions
5. View complete medical history

### **Doctor Workflow**
1. Register as healthcare provider
2. Request access to patient records
3. View authorized patient reports
4. Add prescriptions and medical notes
5. Manage patient list and treatment history

### **Hospital Workflow**
1. Register as healthcare institution
2. Access patient records (with permission)
3. Emergency access in critical situations
4. Add diagnostic reports and treatment records
5. Share data with other healthcare providers

## 🔄 Data Flow Architecture

### **Registration Flow**
```
User Input → Frontend Validation → MetaMask Signature → Smart Contract → Blockchain Storage
```

### **Report Upload Flow**
```
File Selection → IPFS Upload → Hash Generation → Smart Contract Storage → Event Emission
```

### **Access Control Flow**
```
Permission Request → Patient Approval → Smart Contract Update → Access Grant → Audit Log
```

## 📈 Scalability & Performance

### **Current Capabilities**
- **Users**: Unlimited registration capacity
- **Reports**: IPFS-based unlimited storage
- **Transactions**: Ethereum network throughput
- **Access Control**: O(1) permission checking

### **Optimization Features**
- **Gas Optimization**: Efficient smart contract design
- **IPFS Integration**: Off-chain large file storage
- **Event-driven Updates**: Real-time UI synchronization
- **Lazy Loading**: Optimized frontend performance

## 🧪 Testing & Quality Assurance

### **Smart Contract Testing**
```bash
npx hardhat test
```

### **Frontend Testing**
```bash
cd frontend/tailswindcss4
npm run lint
```

### **Test Coverage**
- Unit tests for all smart contract functions
- Integration tests for complete workflows
- Frontend component testing
- End-to-end user journey testing

## 🌐 Deployment Options

### **Local Development**
- Hardhat local network
- Development server on localhost

### **Testnet Deployment**
- Ethereum Sepolia testnet
- Polygon Mumbai testnet
- Optimism Goerli testnet

### **Production Deployment**
- Ethereum Mainnet
- Polygon Mainnet
- Optimism Mainnet
- IPFS production pinning services

## 📋 Future Enhancements

### **Planned Features**
- **AI Integration**: Medical data analysis and insights
- **Telemedicine**: Video consultation integration
- **IoT Integration**: Wearable device data collection
- **Multi-chain Support**: Cross-chain interoperability
- **Mobile App**: Native iOS/Android applications

### **Technical Improvements**
- **Layer 2 Integration**: Reduced transaction costs
- **Zero-Knowledge Proofs**: Enhanced privacy
- **Decentralized Identity**: Self-sovereign identity
- **Advanced Analytics**: Healthcare insights dashboard

## 🤝 Contributing

We welcome contributions from the healthcare and blockchain communities. Please read our contributing guidelines and submit pull requests for any improvements.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support & Contact

For technical support, feature requests, or collaboration opportunities, please reach out through our official channels.

---

**Note for AI/ML Model Integration**: This README provides comprehensive documentation for generating system architecture diagrams, database schemas, user flow diagrams, security models, and technical specifications. The detailed feature descriptions and technical stack information can be used to create visual representations of the system architecture, data flow diagrams, and user interaction models for presentations, documentation, or further development planning.

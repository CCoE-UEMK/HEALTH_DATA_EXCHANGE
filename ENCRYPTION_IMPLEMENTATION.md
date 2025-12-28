# 🔒 Health Exchange Encryption Implementation

## Overview

This document describes the comprehensive encryption system implemented for the Health Exchange platform to secure medical reports and files uploaded by patients, doctors, and hospitals. The system prioritizes patient privacy by implementing **view-only access** with no download capabilities for healthcare providers.

## 🎯 Key Features

### ✅ End-to-End Encryption
- **AES-GCM 256-bit encryption** for all uploaded files
- **Client-side encryption** before IPFS upload
- **Deterministic key generation** based on user address and file hash
- **Access control** through blockchain permissions

### ✅ Privacy-First Design
- **View-only access** for healthcare providers (no downloads)
- **Access verification** through HH number and wallet address
- Files are encrypted before leaving the user's device
- Only encrypted data is stored on IPFS
- Decryption keys are never stored or transmitted

### ✅ Multi-User Access with Privacy Controls
- **Patients**: Upload and view their own encrypted files
- **Doctors**: View patient files (with permission) - **VIEW ONLY**
- **Hospitals**: View patient files (with permission) - **VIEW ONLY**
- **Emergency sharing** capabilities for hospitals

## 🏗️ Architecture

### Smart Contract Updates

The `HealthExchange.sol` contract has been updated to support encrypted files:

```solidity
struct Report {
    string cid;           // IPFS hash (encrypted file)
    address uploader;     // Who uploaded the file
    uint256 timestamp;    // Upload timestamp
    string description;   // Report description
    string encryptionIV;  // Base64 encoded IV for decryption
    string fileHash;      // Original file hash for key generation
    bool isEncrypted;     // Encryption flag
}
```

### Encryption Flow

1. **File Upload Process:**
   ```
   Original File → Calculate Hash → Generate Key → Encrypt → Upload to IPFS → Store metadata on blockchain
   ```

2. **File Access Process:**
   ```
   Check Permissions → Retrieve metadata → Generate Key → Download from IPFS → Decrypt → Display/Download
   ```

## 🔧 Technical Implementation

### Core Encryption Utilities (`encryption.js`)

- **`generateUserKey(userAddress, fileHash, salt)`**: Creates deterministic encryption keys
- **`encryptFile(file, key)`**: Encrypts files using AES-GCM
- **`decryptFile(encryptedData, iv, key, metadata)`**: Decrypts files
- **`calculateFileHash(file)`**: Generates SHA-256 hash of original file

### Encryption Key Strategy

**Important**: All files are encrypted using the **patient's wallet address** as the encryption key base, regardless of who uploads the file:

- **Patient uploads**: Encrypted with patient's wallet address ✅
- **Doctor uploads**: Encrypted with patient's wallet address ✅  
- **Hospital uploads**: Encrypted with patient's wallet address ✅

This ensures that:
- Patients can always decrypt their own files
- Doctors/hospitals can decrypt files when they have the patient's wallet address
- All files in a patient's record use the same encryption key base

### File Handler (`encryptedFileHandler.js`)

- **`uploadEncryptedFile(file, userAddress, metadata)`**: Complete encrypted upload flow
- **`downloadAndDecryptFile(ipfsHash, encryptionIV, fileHash, userAddress)`**: Complete decryption flow (internal use only)
- **`openEncryptedFile(...)`**: Opens decrypted files in browser (view-only, no download)
- **`canUserDecryptFile(uploaderAddress, currentUserAddress, hasAccess)`**: Access control check
- **`verifyFileAccess(userAddress, userRole, patientHhNumber, uploaderAddress)`**: Blockchain-based access verification

### Updated Components

#### Patient Upload (`PatientUpload.jsx`)
- Encrypts files before IPFS upload
- Stores encryption metadata on blockchain
- Shows encryption status to users

#### Report Viewing Pages
- **Patient Reports**: Decrypt and view own files (full access)
- **Doctor Reports**: Decrypt and view patient files (with permission) - **VIEW ONLY**
- **Hospital Reports**: Decrypt and view patient files (with permission) - **VIEW ONLY**

#### Prescription Pages
- **Doctor Prescriptions**: Encrypt prescription files
- **Hospital Prescriptions**: Encrypt hospital reports

## 🔐 Security Features

### Key Generation
```javascript
// Deterministic key generation ensures same user can always decrypt their files
const key = await generateUserKey(userAddress, fileHash, salt)
```

### Access Control
```javascript
// Verify access through blockchain permissions and user role
const hasAccess = verifyFileAccess(userAddress, userRole, patientHhNumber, uploaderAddress)
```

### Privacy Protection
```javascript
// Files open in view-only mode (no download capability)
await openEncryptedFile(cid, encryptionIV, fileHash, userAddress, metadata)
// No download functions available for healthcare providers
```

### Encryption Process
```javascript
// All files are encrypted using the PATIENT's wallet address
// This ensures consistent decryption regardless of who uploaded the file
const key = await generateUserKey(patientWalletAddress, fileHash, salt)
const { encryptedData, iv, metadata } = await encryptFile(file, key)
```

## 🚀 Usage Examples

### For Patients
1. **Upload Report**: File is automatically encrypted before upload
2. **View Reports**: Files are automatically decrypted when viewing
3. **Grant Access**: Doctors/hospitals can decrypt files after permission is granted

### For Doctors
1. **View Patient Reports**: Decrypt and view files from patients who granted access (**VIEW ONLY**)
2. **Add Prescriptions**: Upload encrypted prescription files to patient records

### For Hospitals
1. **View Patient Reports**: Access encrypted files for authorized patients (**VIEW ONLY**)
2. **Add Reports**: Upload encrypted medical reports
3. **Emergency Sharing**: Share patient data in emergency situations

## 🛡️ Security Considerations

### What's Protected
- ✅ File contents are encrypted with AES-256
- ✅ Only authorized users can decrypt files
- ✅ Encryption keys are never stored or transmitted
- ✅ Access is controlled by blockchain permissions
- ✅ **Healthcare providers can only view files, not download them**
- ✅ **Patient privacy is maintained through view-only access**

### Key Security Features
- **Client-side encryption**: Files never leave device unencrypted
- **Deterministic keys**: Same user can always access their files
- **No key storage**: Keys are generated on-demand from user data
- **Access control**: Blockchain enforces who can decrypt files
- **View-only access**: Healthcare providers cannot download files
- **Privacy protection**: Patient data remains secure and private

### Limitations
- Users must have their wallet connected to decrypt files
- If a user loses their wallet, they cannot decrypt their files
- Emergency access requires hospital permissions on blockchain

## 🔄 Migration from Unencrypted Files

The system supports both encrypted and unencrypted files:

```javascript
if (!report.isEncrypted) {
    // Handle legacy unencrypted files
    const url = `https://gateway.pinata.cloud/ipfs/${report.cid}`
    window.open(url, '_blank')
    return
}
// Handle encrypted files...
```

## 📋 File Support

### Supported Formats
- PDF documents
- Word documents (DOC, DOCX)
- Images (JPG, JPEG, PNG)

### File Size Limits
- Determined by IPFS and browser capabilities
- Recommended: Under 50MB per file

## 🚨 Error Handling

The system includes comprehensive error handling:

- **Encryption failures**: Clear error messages for users
- **Decryption failures**: Handles corrupted or inaccessible files
- **Permission errors**: Informs users when access is denied
- **Network errors**: Graceful handling of IPFS connectivity issues

## 🔮 Future Enhancements

### Potential Improvements
1. **Key escrow system** for emergency access
2. **Multi-signature decryption** for sensitive files
3. **File versioning** with encryption
4. **Audit trails** for file access
5. **Batch operations** for multiple files

### Performance Optimizations
1. **Streaming encryption** for large files
2. **Caching** of decrypted files (with security considerations)
3. **Progressive loading** for file previews

## 📞 Support

For technical issues or questions about the encryption implementation:

1. Check browser console for detailed error messages
2. Ensure MetaMask is connected and on correct network
3. Verify user has proper permissions on blockchain
4. Check IPFS connectivity for file access issues

---

**Contract Address**: `0x59b670e9fA9D0A427751Af201D676719a970857b`

**Note**: This encryption system provides strong security for medical data while maintaining usability. Always ensure users understand the importance of wallet security for accessing their encrypted files.
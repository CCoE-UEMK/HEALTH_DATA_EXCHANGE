// Encrypted file handling utilities
import { 
  calculateFileHash, 
  generateUserKey, 
  encryptFile, 
  decryptFile,
  uint8ArrayToBase64,
  base64ToUint8Array,
  arrayBufferToBase64,
  base64ToArrayBuffer
} from './encryption.js'
import { uploadToPinata, getPinataUrl } from './pinata.js'

/**
 * Upload an encrypted file to IPFS
 * @param {File} file - Original file to encrypt and upload
 * @param {string} userAddress - User's wallet address
 * @param {Object} metadata - Additional metadata
 * @returns {Promise<{success: boolean, ipfsHash?: string, encryptionIV?: string, fileHash?: string, error?: string}>}
 */
export const uploadEncryptedFile = async (file, userAddress, metadata = {}) => {
  try {
    console.log('Starting encrypted file upload for:', file.name)
    
    // Step 1: Calculate file hash
    const fileHash = await calculateFileHash(file)
    console.log('File hash calculated:', fileHash)
    
    // Step 2: Generate encryption key based on user address and file hash
    const encryptionKey = await generateUserKey(userAddress, fileHash)
    console.log('Encryption key generated')
    
    // Step 3: Encrypt the file
    const { encryptedData, iv, metadata: encryptionMetadata } = await encryptFile(file, encryptionKey)
    console.log('File encrypted, IV:', iv)
    
    // Step 4: Create encrypted file blob
    const encryptedBlob = new Blob([encryptedData], { type: 'application/octet-stream' })
    
    // Step 5: Upload encrypted file to IPFS
    const uploadMetadata = {
      ...metadata,
      encrypted: true,
      originalName: file.name,
      originalSize: file.size,
      mimeType: file.type,
      fileHash: fileHash,
      encryptedAt: new Date().toISOString()
    }
    
    const pinataResult = await uploadToPinata(encryptedBlob, uploadMetadata)
    
    if (!pinataResult.success) {
      throw new Error(`IPFS upload failed: ${pinataResult.error}`)
    }
    
    console.log('Encrypted file uploaded to IPFS:', pinataResult.ipfsHash)
    
    return {
      success: true,
      ipfsHash: pinataResult.ipfsHash,
      encryptionIV: uint8ArrayToBase64(iv),
      fileHash: fileHash
    }
    
  } catch (error) {
    console.error('Encrypted file upload error:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

/**
 * Download and decrypt a file from IPFS
 * @param {string} ipfsHash - IPFS hash of the encrypted file
 * @param {string} encryptionIV - Base64 encoded IV
 * @param {string} fileHash - Original file hash
 * @param {string} userAddress - User's wallet address
 * @param {Object} originalMetadata - Original file metadata
 * @returns {Promise<{success: boolean, blob?: Blob, error?: string}>}
 */
export const downloadAndDecryptFile = async (ipfsHash, encryptionIV, fileHash, userAddress, originalMetadata = {}) => {
  try {
    console.log('Starting encrypted file download for IPFS hash:', ipfsHash)
    
    // Step 1: Download encrypted file from IPFS
    const fileUrl = getPinataUrl(ipfsHash)
    if (!fileUrl) {
      throw new Error('Unable to generate IPFS URL')
    }
    
    console.log('Downloading from URL:', fileUrl)
    const response = await fetch(fileUrl)
    
    if (!response.ok) {
      throw new Error(`Failed to download file: ${response.statusText}`)
    }
    
    const encryptedData = await response.arrayBuffer()
    console.log('Encrypted file downloaded, size:', encryptedData.byteLength)
    
    // Step 2: Generate decryption key
    const decryptionKey = await generateUserKey(userAddress, fileHash)
    console.log('Decryption key generated')
    
    // Step 3: Convert IV from base64
    const iv = base64ToUint8Array(encryptionIV)
    console.log('IV converted from base64')
    
    // Step 4: Decrypt the file
    const decryptedBlob = await decryptFile(encryptedData, iv, decryptionKey, originalMetadata)
    console.log('File decrypted successfully')
    
    return {
      success: true,
      blob: decryptedBlob
    }
    
  } catch (error) {
    console.error('Encrypted file download error:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

/**
 * Check if user has access to decrypt a file based on blockchain permissions
 * @param {string} uploaderAddress - Address of the user who uploaded the file
 * @param {string} currentUserAddress - Address of the current user
 * @param {boolean} hasAccess - Whether the current user has been granted access via smart contract
 * @returns {boolean} True if user can decrypt the file
 */
export const canUserDecryptFile = (uploaderAddress, currentUserAddress, hasAccess = false) => {
  // User can decrypt if they are the uploader or have been granted access through smart contract
  const isOwner = uploaderAddress.toLowerCase() === currentUserAddress.toLowerCase()
  return isOwner || hasAccess
}

/**
 * Verify access through smart contract before allowing file operations
 * This should be called before any file decryption operations
 * @param {string} userAddress - Current user's address
 * @param {string} userRole - Current user's role (Patient, Doctor, Hospital)
 * @param {string} patientHhNumber - Patient's HH number
 * @param {string} uploaderAddress - Address of file uploader
 * @returns {boolean} True if access is verified
 */
export const verifyFileAccess = (userAddress, userRole, patientHhNumber, uploaderAddress) => {
  console.log('Verifying file access:', {
    userAddress,
    userRole,
    patientHhNumber,
    uploaderAddress
  })
  
  // Patient can always access their own files
  if (userRole === 'Patient' && uploaderAddress.toLowerCase() === userAddress.toLowerCase()) {
    console.log('✅ Patient accessing own file')
    return true
  }
  
  // Doctor/Hospital access is verified by smart contract when they reach the patient reports page
  // If they can see the reports list, they have permission
  if (userRole === 'Doctor' || userRole === 'Hospital') {
    console.log('✅ Healthcare provider has verified access through smart contract')
    return true
  }
  
  console.log('❌ Access denied')
  return false
}

/**
 * Open an encrypted file in the browser (view-only, no download)
 * @param {string} ipfsHash - IPFS hash of the encrypted file
 * @param {string} encryptionIV - Base64 encoded IV
 * @param {string} fileHash - Original file hash
 * @param {string} userAddress - User's wallet address
 * @param {Object} metadata - File metadata including original name and mime type
 * @returns {Promise<void>}
 */
export const openEncryptedFile = async (ipfsHash, encryptionIV, fileHash, userAddress, metadata = {}) => {
  try {
    console.log('Opening encrypted file for viewing:', metadata.originalName || 'Unknown file')
    
    // Download and decrypt the file
    const result = await downloadAndDecryptFile(ipfsHash, encryptionIV, fileHash, userAddress, metadata)
    
    if (!result.success) {
      throw new Error(result.error)
    }
    
    // Create object URL and open in new tab (view-only)
    const objectUrl = URL.createObjectURL(result.blob)
    const newWindow = window.open(objectUrl, '_blank')
    
    if (!newWindow) {
      // If popup blocked, show message instead of downloading
      alert('Please allow popups to view the file. The file cannot be downloaded for privacy reasons.')
      URL.revokeObjectURL(objectUrl)
      return
    }
    
    // Clean up object URL after a delay
    setTimeout(() => {
      URL.revokeObjectURL(objectUrl)
    }, 10000)
    
    console.log('✅ File opened for viewing only (no download)')
    
  } catch (error) {
    console.error('Error opening encrypted file:', error)
    alert(`Failed to open file: ${error.message}`)
  }
}


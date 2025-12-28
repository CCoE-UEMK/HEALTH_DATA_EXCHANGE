// Encryption utility for health reports
// Uses Web Crypto API for AES-GCM encryption

/**
 * Generate a random encryption key
 * @returns {Promise<CryptoKey>} Generated AES-GCM key
 */
export const generateEncryptionKey = async () => {
  return await window.crypto.subtle.generateKey(
    {
      name: 'AES-GCM',
      length: 256
    },
    true, // extractable
    ['encrypt', 'decrypt']
  )
}

/**
 * Export a CryptoKey to raw format
 * @param {CryptoKey} key - The key to export
 * @returns {Promise<ArrayBuffer>} Raw key data
 */
export const exportKey = async (key) => {
  return await window.crypto.subtle.exportKey('raw', key)
}

/**
 * Import a raw key to CryptoKey format
 * @param {ArrayBuffer} rawKey - Raw key data
 * @returns {Promise<CryptoKey>} Imported CryptoKey
 */
export const importKey = async (rawKey) => {
  return await window.crypto.subtle.importKey(
    'raw',
    rawKey,
    {
      name: 'AES-GCM',
      length: 256
    },
    true,
    ['encrypt', 'decrypt']
  )
}

/**
 * Encrypt a file using AES-GCM
 * @param {File} file - File to encrypt
 * @param {CryptoKey} key - Encryption key
 * @returns {Promise<{encryptedData: ArrayBuffer, iv: Uint8Array, metadata: Object}>}
 */
export const encryptFile = async (file, key) => {
  try {
    // Generate random IV (Initialization Vector)
    const iv = window.crypto.getRandomValues(new Uint8Array(12))
    
    // Read file as ArrayBuffer
    const fileBuffer = await file.arrayBuffer()
    
    // Encrypt the file data
    const encryptedData = await window.crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: iv
      },
      key,
      fileBuffer
    )
    
    return {
      encryptedData,
      iv,
      metadata: {
        originalName: file.name,
        originalSize: file.size,
        mimeType: file.type,
        encryptedAt: new Date().toISOString()
      }
    }
  } catch (error) {
    console.error('Encryption error:', error)
    throw new Error(`File encryption failed: ${error.message}`)
  }
}

/**
 * Decrypt file data using AES-GCM
 * @param {ArrayBuffer} encryptedData - Encrypted file data
 * @param {Uint8Array} iv - Initialization vector used for encryption
 * @param {CryptoKey} key - Decryption key
 * @param {Object} metadata - File metadata
 * @returns {Promise<Blob>} Decrypted file as Blob
 */
export const decryptFile = async (encryptedData, iv, key, metadata) => {
  try {
    // Decrypt the data
    const decryptedBuffer = await window.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv
      },
      key,
      encryptedData
    )
    
    // Create blob with original mime type
    return new Blob([decryptedBuffer], { type: metadata.mimeType })
  } catch (error) {
    console.error('Decryption error:', error)
    throw new Error(`File decryption failed: ${error.message}`)
  }
}

/**
 * Generate a deterministic key from user address and file hash
 * This ensures the same user can always decrypt their files
 * @param {string} userAddress - User's wallet address
 * @param {string} fileHash - Hash of the original file
 * @param {string} salt - Additional salt for security
 * @returns {Promise<CryptoKey>} Generated key
 */
export const generateUserKey = async (userAddress, fileHash, salt = 'health-exchange-2024') => {
  // Create a deterministic seed from user address, file hash, and salt
  const seedString = `${userAddress.toLowerCase()}-${fileHash}-${salt}`
  const encoder = new TextEncoder()
  const seedData = encoder.encode(seedString)
  
  // Hash the seed to create key material
  const keyMaterial = await window.crypto.subtle.digest('SHA-256', seedData)
  
  // Import as AES-GCM key
  return await window.crypto.subtle.importKey(
    'raw',
    keyMaterial,
    {
      name: 'AES-GCM',
      length: 256
    },
    false, // not extractable for security
    ['encrypt', 'decrypt']
  )
}

/**
 * Calculate SHA-256 hash of a file
 * @param {File} file - File to hash
 * @returns {Promise<string>} Hex string of the hash
 */
export const calculateFileHash = async (file) => {
  const buffer = await file.arrayBuffer()
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Convert ArrayBuffer to Base64 string
 * @param {ArrayBuffer} buffer - Buffer to convert
 * @returns {string} Base64 string
 */
export const arrayBufferToBase64 = (buffer) => {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return window.btoa(binary)
}

/**
 * Convert Base64 string to ArrayBuffer
 * @param {string} base64 - Base64 string to convert
 * @returns {ArrayBuffer} Converted buffer
 */
export const base64ToArrayBuffer = (base64) => {
  const binary = window.atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes.buffer
}

/**
 * Convert Uint8Array to Base64 string
 * @param {Uint8Array} uint8Array - Array to convert
 * @returns {string} Base64 string
 */
export const uint8ArrayToBase64 = (uint8Array) => {
  let binary = ''
  for (let i = 0; i < uint8Array.byteLength; i++) {
    binary += String.fromCharCode(uint8Array[i])
  }
  return window.btoa(binary)
}

/**
 * Convert Base64 string to Uint8Array
 * @param {string} base64 - Base64 string to convert
 * @returns {Uint8Array} Converted array
 */
export const base64ToUint8Array = (base64) => {
  const binary = window.atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}
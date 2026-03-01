import { BrowserProvider, Contract } from 'ethers'
import healthExchangeAbi from '../../../../artifacts/contracts/HealthExchange.sol/HealthExchange.json'

const CONTRACT_ADDRESS = '0x5FbDB2315678afecb367f032d93F642f64180aa3'

export const getContract = async () => {
  if (!window.ethereum) {
    throw new Error('MetaMask not detected')
  }
  
  const provider = new BrowserProvider(window.ethereum)
  const signer = await provider.getSigner()
  return new Contract(CONTRACT_ADDRESS, healthExchangeAbi.abi, signer)
}

export const uploadReport = async (cid, description, encryptionIV, fileHash) => {
  try {
    const contract = await getContract()
    const tx = await contract.uploadReport(cid, description, encryptionIV, fileHash)
    await tx.wait()
    return { success: true, txHash: tx.hash }
  } catch (error) {
    console.error('Upload report error:', error)
    return { success: false, error: error.message }
  }
}

export const getPatientReports = async () => {
  try {
    const contract = await getContract()
    // Get current user's HH number first
    const provider = new BrowserProvider(window.ethereum)
    const signer = await provider.getSigner()
    const userAddress = await signer.getAddress()
    const user = await contract.users(userAddress)
    // New struct order: wallet, hhNumber, name, email, phone, addr, role, exists
    const hhNumber = user[1] // hhNumber is now at index 1
    
    // Use getReports instead of viewMyReports to get ALL reports (patient + doctor/hospital uploaded)
    const reports = await contract.getReports(hhNumber)
    console.log('Raw reports from contract:', reports)
    
    // Convert the reports to a more usable format
    const formattedReports = reports.map((report, index) => {
      console.log(`Report ${index}:`, {
        cid: report.cid || report[0],
        uploader: report.uploader || report[1], 
        timestamp: report.timestamp || report[2],
        description: report.description || report[3],
        encryptionIV: report.encryptionIV || report[4],
        fileHash: report.fileHash || report[5],
        isEncrypted: report.isEncrypted || report[6]
      })
      
      // Handle BigInt timestamp conversion
      let timestamp = report.timestamp || report[2]
      if (typeof timestamp === 'bigint') {
        timestamp = timestamp.toString()
      }
      
      return {
        cid: report.cid || report[0],
        uploader: report.uploader || report[1],
        timestamp: timestamp,
        description: report.description || report[3],
        encryptionIV: report.encryptionIV || report[4],
        fileHash: report.fileHash || report[5],
        isEncrypted: report.isEncrypted || report[6]
      }
    })
    
    return { success: true, reports: formattedReports }
  } catch (error) {
    console.error('Get reports error:', error)
    return { success: false, error: error.message }
  }
}

export const getPatientsWithAccess = async (doctorAddress) => {
  try {
    const contract = await getContract()
    // Call the contract function to get patient addresses
    const patientAddresses = await contract.getPatientsWithAccess(doctorAddress)
    // For each address, fetch user details
    const patients = []
    for (let i = 0; i < patientAddresses.length; i++) {
      const user = await contract.users(patientAddresses[i])
      // New struct order: wallet, hhNumber, name, email, phone, addr, role, exists
      if (user[7] && user[6].toString() === '1') { // exists and Role.Patient = 1
        patients.push({
          hhNumber: user[1].toString(),
          name: user[2],
          email: user[3],
          phone: user[4],
          wallet: user[0]
        })
      }
    }
    return { success: true, patients }
  } catch (error) {
    console.error('Get patients error:', error)
    return { success: false, error: error.message }
  }
}

export const getPatientReportsByDoctor = async (patientHhNumber) => {
  try {
    const contract = await getContract()
    const reports = await contract.getReports(parseInt(patientHhNumber))
    console.log('Raw reports from contract (doctor view):', reports)
    
    // Convert the reports to a more usable format
    const formattedReports = reports.map((report, index) => {
      console.log(`Doctor Report ${index}:`, {
        cid: report.cid || report[0],
        uploader: report.uploader || report[1], 
        timestamp: report.timestamp || report[2],
        description: report.description || report[3],
        encryptionIV: report.encryptionIV || report[4],
        fileHash: report.fileHash || report[5],
        isEncrypted: report.isEncrypted || report[6]
      })
      
      // Handle BigInt timestamp conversion
      let timestamp = report.timestamp || report[2]
      if (typeof timestamp === 'bigint') {
        timestamp = timestamp.toString()
      }
      
      return {
        cid: report.cid || report[0],
        uploader: report.uploader || report[1],
        timestamp: timestamp,
        description: report.description || report[3],
        encryptionIV: report.encryptionIV || report[4],
        fileHash: report.fileHash || report[5],
        isEncrypted: report.isEncrypted || report[6]
      }
    })
    
    return { success: true, reports: formattedReports }
  } catch (error) {
    console.error('Get patient reports error:', error)
    return { success: false, error: error.message }
  }
}

export const addReportToPatient = async (patientHhNumber, cid, description, encryptionIV, fileHash) => {
  try {
    const contract = await getContract()
    const tx = await contract.addReportToPatient(parseInt(patientHhNumber), cid, description, encryptionIV, fileHash)
    await tx.wait()
    return { success: true, txHash: tx.hash }
  } catch (error) {
    console.error('Add report to patient error:', error)
    return { success: false, error: error.message }
  }
}

export const grantAccess = async (patientHhNumber, granteeHhNumber) => {
  try {
    const contract = await getContract()
    const tx = await contract.grantAccess(parseInt(patientHhNumber), parseInt(granteeHhNumber))
    await tx.wait()
    return { success: true, txHash: tx.hash }
  } catch (error) {
    console.error('Grant access error:', error)
    return { success: false, error: error.message }
  }
}

export const revokeAccess = async (patientHhNumber, granteeHhNumber) => {
  try {
    const contract = await getContract()
    const tx = await contract.revokeAccess(parseInt(patientHhNumber), parseInt(granteeHhNumber))
    await tx.wait()
    return { success: true, txHash: tx.hash }
  } catch (error) {
    console.error('Revoke access error:', error)
    return { success: false, error: error.message }
  }
}

export const emergencyShare = async (patientHhNumber, recipientHhNumber) => {
  try {
    const contract = await getContract()
    const tx = await contract.emergencyShare(parseInt(patientHhNumber), parseInt(recipientHhNumber))
    await tx.wait()
    return { success: true, txHash: tx.hash }
  } catch (error) {
    console.error('Emergency share error:', error)
    return { success: false, error: error.message }
  }
}

export const getUserByHhNumber = async (hhNumber) => {
  try {
    const contract = await getContract()
    const userAddress = await contract.hhToAddress(parseInt(hhNumber))
    if (userAddress === '0x0000000000000000000000000000000000000000') {
      return { success: false, error: 'User not found' }
    }
    
    const user = await contract.users(userAddress)
    // New struct order: wallet, hhNumber, name, email, phone, addr, role, exists
    const userData = {
      wallet: user[0],
      hhNumber: user[1].toString(),
      name: user[2],
      email: user[3],
      phone: user[4],
      addr: user[5],
      role: user[6].toString(),
      exists: user[7]
    }
    
    return { success: true, user: userData }
  } catch (error) {
    console.error('Get user error:', error)
    return { success: false, error: error.message }
  }
}

export const getUserByAddress = async (address) => {
  try {
    const contract = await getContract()
    const user = await contract.users(address)
    
    // New struct order: wallet, hhNumber, name, email, phone, addr, role, exists
    if (!user[7]) { // exists is at index 7
      return { success: false, error: 'User not found' }
    }
    
    const userData = {
      wallet: user[0],
      hhNumber: user[1].toString(),
      name: user[2],
      email: user[3],
      phone: user[4],
      addr: user[5],
      role: user[6].toString(),
      exists: user[7]
    }
    
    return { success: true, user: userData }
  } catch (error) {
    console.error('Get user by address error:', error)
    return { success: false, error: error.message }
  }
} 
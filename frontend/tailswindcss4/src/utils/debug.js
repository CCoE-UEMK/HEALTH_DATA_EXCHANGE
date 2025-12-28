// Debug utility for development
export const debugReportData = (reports, label = 'Reports Debug') => {
  if (process.env.NODE_ENV === 'development') {
    console.group(`🐛 ${label}`)
    console.log('Total reports:', reports?.length || 0)
    
    if (reports && reports.length > 0) {
      reports.forEach((report, index) => {
        console.log(`Report ${index + 1}:`, {
          cid: report.cid,
          uploader: report.uploader,
          timestamp: report.timestamp,
          description: report.description,
          encryptionIV: report.encryptionIV || 'Not encrypted',
          fileHash: report.fileHash || 'Not encrypted',
          isEncrypted: report.isEncrypted || false
        })
      })
    } else {
      console.log('No reports found')
    }
    
    console.groupEnd()
  }
}

export const debugLog = (message, data = null) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`🐛 ${message}`, data || '')
  }
}

export const debugError = (message, error = null) => {
  if (process.env.NODE_ENV === 'development') {
    console.error(`🚨 ${message}`, error || '')
  }
}

export const debugEncryption = (step, data = null) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`🔒 Encryption ${step}:`, data || '')
  }
}
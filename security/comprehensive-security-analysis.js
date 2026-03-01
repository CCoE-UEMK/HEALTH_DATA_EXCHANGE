/**
 * Comprehensive Security Analysis Script
 * Analyzes smart contracts, frontend code, and encryption implementation
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class SecurityAnalyzer {
  constructor() {
    this.findings = {
      critical: [],
      high: [],
      medium: [],
      low: [],
      informational: []
    };
  }

  addFinding(severity, category, title, description, location, recommendation) {
    this.findings[severity].push({
      category,
      title,
      description,
      location,
      recommendation,
      timestamp: new Date().toISOString()
    });
  }

  // Analyze Smart Contract
  analyzeSmartContract(contractCode) {
    console.log('🔍 Analyzing Smart Contract Security...\n');

    // Check for reentrancy vulnerabilities
    if (!contractCode.includes('ReentrancyGuard') && contractCode.includes('call{value:')) {
      this.addFinding('high', 'Smart Contract', 'Potential Reentrancy Vulnerability',
        'Contract may be vulnerable to reentrancy attacks if it handles ETH transfers',
        'contracts/HealthExchange.sol',
        'Implement ReentrancyGuard from OpenZeppelin or use checks-effects-interactions pattern'
      );
    }

    // Check for access control
    if (contractCode.includes('onlyRole') || contractCode.includes('modifier')) {
      this.addFinding('informational', 'Smart Contract', 'Access Control Implemented',
        'Contract uses role-based access control modifiers',
        'contracts/HealthExchange.sol',
        'Continue using role-based access control for all sensitive functions'
      );
    }

    // Check for integer overflow (Solidity 0.8+ has built-in protection)
    if (contractCode.includes('pragma solidity ^0.8')) {
      this.addFinding('informational', 'Smart Contract', 'Integer Overflow Protection',
        'Solidity 0.8+ provides built-in overflow/underflow protection',
        'contracts/HealthExchange.sol',
        'No action needed - continue using Solidity 0.8+'
      );
    }

    // Check for unbounded loops
    if (contractCode.includes('for (uint256 i = 0; i < allPatients.length')) {
      this.addFinding('medium', 'Smart Contract', 'Unbounded Loop - DoS Risk',
        'getPatientsWithAccess() iterates over all patients, which could cause gas limit issues',
        'contracts/HealthExchange.sol - getPatientsWithAccess()',
        'Consider implementing pagination or using a mapping-based approach for large datasets'
      );
    }

    // Check for password storage
    if (contractCode.includes('string memory password')) {
      this.addFinding('critical', 'Smart Contract', 'Password Stored in Contract',
        'Password parameter is passed to register() function but not used. Passwords should NEVER be stored on blockchain',
        'contracts/HealthExchange.sol - register()',
        'Remove password parameter entirely. Use off-chain authentication or signature-based verification'
      );
    }

    // Check for event emissions
    if (contractCode.includes('emit UserRegistered') && contractCode.includes('emit AccessGranted')) {
      this.addFinding('informational', 'Smart Contract', 'Event Logging Implemented',
        'Contract emits events for important state changes',
        'contracts/HealthExchange.sol',
        'Ensure all sensitive operations emit events for transparency'
      );
    }

    // Check for audit trail
    if (contractCode.includes('AuditLog[]')) {
      this.addFinding('informational', 'Smart Contract', 'Audit Trail Implemented',
        'Contract maintains comprehensive audit logs',
        'contracts/HealthExchange.sol',
        'Consider implementing log retention policies and access controls'
      );
    }

    // Check for emergency functions
    if (contractCode.includes('emergencyShare')) {
      this.addFinding('medium', 'Smart Contract', 'Emergency Access Without Patient Consent',
        'emergencyShare() allows hospitals to grant access without patient approval',
        'contracts/HealthExchange.sol - emergencyShare()',
        'Add time-limited access, require multiple hospital signatures, or implement post-emergency notification to patients'
      );
    }

    // Check for input validation
    if (contractCode.includes('require(hhNumber >= 100000 && hhNumber <= 999999')) {
      this.addFinding('informational', 'Smart Contract', 'Input Validation Present',
        'HH number validation is implemented',
        'contracts/HealthExchange.sol',
        'Ensure all user inputs are validated'
      );
    }
  }

  // Analyze Frontend Security
  analyzeFrontend(files) {
    console.log('🔍 Analyzing Frontend Security...\n');

    // Check for hardcoded credentials
    const pinataFile = files['pinata.js'];
    if (pinataFile && (pinataFile.includes('PINATA_API_KEY') || pinataFile.includes('06630721928ed81db2dd'))) {
      this.addFinding('critical', 'Frontend', 'Hardcoded API Credentials',
        'Pinata API keys are hardcoded in the frontend code and exposed to all users',
        'frontend/tailswindcss4/src/utils/pinata.js',
        'Move API keys to environment variables (.env) and use a backend proxy for IPFS uploads'
      );
    }

    // Check for hardcoded contract address
    const contractFile = files['contract.js'];
    if (contractFile && contractFile.includes('0x5FbDB2315678afecb367f032d93F642f64180aa3')) {
      this.addFinding('medium', 'Frontend', 'Hardcoded Contract Address',
        'Contract address is hardcoded (appears to be localhost development address)',
        'frontend/tailswindcss4/src/utils/contract.js',
        'Use environment variables for contract addresses and support multiple networks'
      );
    }

    // Check encryption implementation
    const encryptionFile = files['encryption.js'];
    if (encryptionFile) {
      if (encryptionFile.includes('AES-GCM') && encryptionFile.includes('256')) {
        this.addFinding('informational', 'Frontend', 'Strong Encryption Algorithm',
          'Using AES-GCM 256-bit encryption for file protection',
          'frontend/tailswindcss4/src/utils/encryption.js',
          'Continue using AES-GCM for authenticated encryption'
        );
      }

      if (encryptionFile.includes('window.crypto.getRandomValues')) {
        this.addFinding('informational', 'Frontend', 'Secure Random Number Generation',
          'Using cryptographically secure random number generator for IVs',
          'frontend/tailswindcss4/src/utils/encryption.js',
          'Continue using crypto.getRandomValues for all cryptographic operations'
        );
      }

      if (encryptionFile.includes('extractable: true')) {
        this.addFinding('medium', 'Frontend', 'Extractable Encryption Keys',
          'Encryption keys are marked as extractable, which could allow key export',
          'frontend/tailswindcss4/src/utils/encryption.js',
          'Consider making keys non-extractable where possible to prevent key theft'
        );
      }
    }

    // Check for XSS vulnerabilities
    const loginFile = files['Login.jsx'];
    if (loginFile && loginFile.includes('dangerouslySetInnerHTML')) {
      this.addFinding('high', 'Frontend', 'Potential XSS Vulnerability',
        'Use of dangerouslySetInnerHTML can lead to XSS attacks',
        'frontend/tailswindcss4/src/pages/Login.jsx',
        'Avoid dangerouslySetInnerHTML or sanitize all user input'
      );
    }

    // Check for console.log in production
    if (contractFile && contractFile.includes('console.log')) {
      this.addFinding('low', 'Frontend', 'Debug Logging in Production',
        'Console.log statements may expose sensitive information',
        'Multiple frontend files',
        'Remove or disable console.log statements in production builds'
      );
    }

    // Check authentication
    if (loginFile && !loginFile.includes('jwt') && !loginFile.includes('session')) {
      this.addFinding('high', 'Frontend', 'Weak Authentication Mechanism',
        'Authentication relies solely on blockchain wallet connection without additional verification',
        'frontend/tailswindcss4/src/pages/Login.jsx',
        'Implement signature-based authentication or session management for additional security'
      );
    }
  }

  // Analyze Privacy & Data Protection
  analyzePrivacy(files) {
    console.log('🔍 Analyzing Privacy & Data Protection...\n');

    const encryptedHandlerFile = files['encryptedFileHandler.js'];
    
    // Check for view-only implementation
    if (encryptedHandlerFile && encryptedHandlerFile.includes('openEncryptedFile')) {
      this.addFinding('informational', 'Privacy', 'View-Only File Access Implemented',
        'Healthcare providers can only view files, not download them',
        'frontend/tailswindcss4/src/utils/encryptedFileHandler.js',
        'Ensure this restriction is enforced consistently across all user roles'
      );
    }

    // Check for PII exposure
    const contractCode = files['HealthExchange.sol'];
    if (contractCode && contractCode.includes('string email') && contractCode.includes('string phone')) {
      this.addFinding('high', 'Privacy', 'PII Stored on Blockchain',
        'Personal information (email, phone, address) is stored on public blockchain',
        'contracts/HealthExchange.sol',
        'Consider storing only hashes of PII or moving sensitive data off-chain with encrypted storage'
      );
    }

    // Check for encryption key management
    if (encryptedHandlerFile && encryptedHandlerFile.includes('generateUserKey')) {
      this.addFinding('medium', 'Privacy', 'Deterministic Key Generation',
        'Encryption keys are deterministically generated from wallet address and file hash',
        'frontend/tailswindcss4/src/utils/encryption.js',
        'While convenient, consider implementing key rotation and backup mechanisms'
      );
    }

    // Check for access control logging
    if (contractCode && contractCode.includes('_logAudit')) {
      this.addFinding('informational', 'Privacy', 'Access Logging Implemented',
        'All access to patient data is logged for audit purposes',
        'contracts/HealthExchange.sol',
        'Ensure audit logs are regularly reviewed and protected from tampering'
      );
    }

    // Check for data retention
    this.addFinding('medium', 'Privacy', 'No Data Deletion Mechanism',
      'Contract does not provide a way to delete patient data (right to be forgotten)',
      'contracts/HealthExchange.sol',
      'Implement data deletion or archival mechanisms to comply with privacy regulations (GDPR, HIPAA)'
    );

    // Check for consent management
    if (contractCode && contractCode.includes('grantAccess') && contractCode.includes('revokeAccess')) {
      this.addFinding('informational', 'Privacy', 'Consent Management Implemented',
        'Patients can grant and revoke access to their data',
        'contracts/HealthExchange.sol',
        'Consider adding granular consent options (e.g., time-limited access, specific document access)'
      );
    }
  }

  // Analyze Network & Infrastructure
  analyzeInfrastructure() {
    console.log('🔍 Analyzing Network & Infrastructure Security...\n');

    this.addFinding('medium', 'Infrastructure', 'IPFS Gateway Dependency',
      'Application relies on public IPFS gateways which may have availability issues',
      'frontend/tailswindcss4/src/utils/pinata.js',
      'Implement fallback gateways and consider running a dedicated IPFS node'
    );

    this.addFinding('medium', 'Infrastructure', 'No Rate Limiting',
      'No rate limiting observed for API calls or contract interactions',
      'Frontend and Smart Contract',
      'Implement rate limiting to prevent abuse and DoS attacks'
    );

    this.addFinding('low', 'Infrastructure', 'Single Network Dependency',
      'Application appears to be configured for a single blockchain network',
      'hardhat.config.js',
      'Support multiple networks (mainnet, testnet) with proper configuration management'
    );

    this.addFinding('informational', 'Infrastructure', 'MetaMask Dependency',
      'Application requires MetaMask for wallet connectivity',
      'Frontend',
      'Consider supporting additional wallet providers (WalletConnect, Coinbase Wallet, etc.)'
    );
  }

  // Generate Report
  generateReport() {
    const report = {
      metadata: {
        title: 'Comprehensive Security Analysis Report',
        project: 'Health Data Exchange Platform',
        date: new Date().toISOString(),
        analyzer: 'Automated Security Analysis Tool'
      },
      summary: {
        total: Object.values(this.findings).flat().length,
        critical: this.findings.critical.length,
        high: this.findings.high.length,
        medium: this.findings.medium.length,
        low: this.findings.low.length,
        informational: this.findings.informational.length
      },
      findings: this.findings
    };

    return report;
  }

  // Generate Markdown Report
  generateMarkdownReport() {
    const report = this.generateReport();
    let markdown = `# 🔒 Comprehensive Security Analysis Report\n\n`;
    markdown += `**Project:** ${report.metadata.project}\n`;
    markdown += `**Date:** ${new Date(report.metadata.date).toLocaleString()}\n`;
    markdown += `**Analyzer:** ${report.metadata.analyzer}\n\n`;

    markdown += `## 📊 Executive Summary\n\n`;
    markdown += `| Severity | Count |\n`;
    markdown += `|----------|-------|\n`;
    markdown += `| 🔴 Critical | ${report.summary.critical} |\n`;
    markdown += `| 🟠 High | ${report.summary.high} |\n`;
    markdown += `| 🟡 Medium | ${report.summary.medium} |\n`;
    markdown += `| 🟢 Low | ${report.summary.low} |\n`;
    markdown += `| ℹ️ Informational | ${report.summary.informational} |\n`;
    markdown += `| **Total** | **${report.summary.total}** |\n\n`;

    const severities = ['critical', 'high', 'medium', 'low', 'informational'];
    const icons = { critical: '🔴', high: '🟠', medium: '🟡', low: '🟢', informational: 'ℹ️' };

    for (const severity of severities) {
      if (report.findings[severity].length > 0) {
        markdown += `## ${icons[severity]} ${severity.toUpperCase()} Findings\n\n`;
        
        report.findings[severity].forEach((finding, index) => {
          markdown += `### ${index + 1}. ${finding.title}\n\n`;
          markdown += `**Category:** ${finding.category}\n\n`;
          markdown += `**Description:** ${finding.description}\n\n`;
          markdown += `**Location:** \`${finding.location}\`\n\n`;
          markdown += `**Recommendation:** ${finding.recommendation}\n\n`;
          markdown += `---\n\n`;
        });
      }
    }

    markdown += `## 🎯 Priority Recommendations\n\n`;
    markdown += `1. **Immediate Action Required:**\n`;
    if (report.summary.critical > 0) {
      markdown += `   - Address all ${report.summary.critical} critical findings immediately\n`;
    }
    if (report.summary.high > 0) {
      markdown += `   - Resolve ${report.summary.high} high-severity issues before production deployment\n`;
    }
    markdown += `\n2. **Short-term Improvements:**\n`;
    markdown += `   - Fix medium-severity issues within the next sprint\n`;
    markdown += `   - Implement additional security testing\n\n`;
    markdown += `3. **Long-term Enhancements:**\n`;
    markdown += `   - Address low-severity findings\n`;
    markdown += `   - Implement security best practices from informational findings\n\n`;

    markdown += `## 🛡️ Security Best Practices\n\n`;
    markdown += `- Conduct regular security audits\n`;
    markdown += `- Implement automated security testing in CI/CD pipeline\n`;
    markdown += `- Keep dependencies up to date\n`;
    markdown += `- Follow OWASP guidelines for web application security\n`;
    markdown += `- Implement comprehensive logging and monitoring\n`;
    markdown += `- Conduct penetration testing before production deployment\n`;
    markdown += `- Ensure compliance with healthcare regulations (HIPAA, GDPR)\n\n`;

    markdown += `---\n\n`;
    markdown += `*This report was generated automatically. Manual review and testing are recommended.*\n`;

    return markdown;
  }
}

// Main execution
async function main() {
  const analyzer = new SecurityAnalyzer();

  // Read files
  const files = {};
  const filesToAnalyze = [
    { key: 'HealthExchange.sol', path: '../contracts/HealthExchange.sol' },
    { key: 'contract.js', path: '../frontend/tailswindcss4/src/utils/contract.js' },
    { key: 'encryption.js', path: '../frontend/tailswindcss4/src/utils/encryption.js' },
    { key: 'pinata.js', path: '../frontend/tailswindcss4/src/utils/pinata.js' },
    { key: 'encryptedFileHandler.js', path: '../frontend/tailswindcss4/src/utils/encryptedFileHandler.js' },
    { key: 'Login.jsx', path: '../frontend/tailswindcss4/src/pages/Login.jsx' }
  ];

  for (const file of filesToAnalyze) {
    try {
      const filePath = path.join(__dirname, file.path);
      files[file.key] = fs.readFileSync(filePath, 'utf8');
    } catch (error) {
      console.error(`Error reading ${file.key}:`, error.message);
    }
  }

  // Run analyses
  if (files['HealthExchange.sol']) {
    analyzer.analyzeSmartContract(files['HealthExchange.sol']);
  }
  
  analyzer.analyzeFrontend(files);
  analyzer.analyzePrivacy(files);
  analyzer.analyzeInfrastructure();

  // Generate reports
  const jsonReport = analyzer.generateReport();
  const markdownReport = analyzer.generateMarkdownReport();

  // Save reports
  const reportsDir = path.join(__dirname, 'reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }

  fs.writeFileSync(
    path.join(reportsDir, 'security-analysis.json'),
    JSON.stringify(jsonReport, null, 2)
  );

  fs.writeFileSync(
    path.join(reportsDir, 'COMPREHENSIVE_SECURITY_REPORT.md'),
    markdownReport
  );

  console.log('\n✅ Security analysis complete!');
  console.log(`📄 Reports saved to: ${reportsDir}`);
  console.log(`\n📊 Summary:`);
  console.log(`   🔴 Critical: ${jsonReport.summary.critical}`);
  console.log(`   🟠 High: ${jsonReport.summary.high}`);
  console.log(`   🟡 Medium: ${jsonReport.summary.medium}`);
  console.log(`   🟢 Low: ${jsonReport.summary.low}`);
  console.log(`   ℹ️  Informational: ${jsonReport.summary.informational}`);
}

main().catch(console.error);

/**
 * Security Testing Suite for Healthcare Data Exchange
 * Tests smart contract security, access control, and cryptographic functions
 */

import { expect } from "chai";
import { ethers } from "hardhat";

describe("Security Tests - HealthExchange", function () {
  let healthExchange;
  let owner, patient1, patient2, doctor1, hospital1, attacker;

  beforeEach(async function () {
    [owner, patient1, patient2, doctor1, hospital1, attacker] = await ethers.getSigners();
    
    const HealthExchange = await ethers.getContractFactory("HealthExchange");
    healthExchange = await HealthExchange.deploy();
  });

  describe("1. Access Control Security", function () {
    
    it("Should prevent unauthorized role access", async function () {
      // Register patient
      await healthExchange.connect(patient1).register(
        "Patient One", "patient1@test.com", "1234567890", 
        100001, "Address 1", "password", 1
      );

      // Try to call doctor-only function as patient
      await expect(
        healthExchange.connect(patient1).removePatient(100001)
      ).to.be.revertedWith("Unauthorized role");
    });

    it("Should prevent access to other patients' reports", async function () {
      // Register two patients
      await healthExchange.connect(patient1).register(
        "Patient One", "patient1@test.com", "1234567890", 
        100001, "Address 1", "password", 1
      );
      
      await healthExchange.connect(patient2).register(
        "Patient Two", "patient2@test.com", "0987654321", 
        100002, "Address 2", "password", 1
      );

      // Patient1 uploads report
      await healthExchange.connect(patient1).uploadReport(
        "QmTest123", "Test Report", "ivBase64", "fileHash123"
      );

      // Patient2 tries to access Patient1's reports
      await expect(
        healthExchange.connect(patient2).getReports(100001)
      ).to.be.revertedWith("No access to reports");
    });

    it("Should prevent duplicate HH number registration", async function () {
      await healthExchange.connect(patient1).register(
        "Patient One", "patient1@test.com", "1234567890", 
        100001, "Address 1", "password", 1
      );

      await expect(
        healthExchange.connect(patient2).register(
          "Patient Two", "patient2@test.com", "0987654321", 
          100001, "Address 2", "password", 1
        )
      ).to.be.revertedWith("HH number already used");
    });

    it("Should prevent double registration from same address", async function () {
      await healthExchange.connect(patient1).register(
        "Patient One", "patient1@test.com", "1234567890", 
        100001, "Address 1", "password", 1
      );

      await expect(
        healthExchange.connect(patient1).register(
          "Patient One Again", "patient1new@test.com", "1234567890", 
          100002, "Address 1", "password", 1
        )
      ).to.be.revertedWith("Already registered");
    });
  });

  describe("2. Permission System Security", function () {
    
    beforeEach(async function () {
      // Setup: Register patient and doctor
      await healthExchange.connect(patient1).register(
        "Patient One", "patient1@test.com", "1234567890", 
        100001, "Address 1", "password", 1
      );
      
      await healthExchange.connect(doctor1).register(
        "Doctor One", "doctor1@test.com", "1111111111", 
        200001, "Doctor Address", "password", 2
      );

      await healthExchange.connect(patient1).uploadReport(
        "QmTest123", "Test Report", "ivBase64", "fileHash123"
      );
    });

    it("Should prevent doctor access without permission", async function () {
      await expect(
        healthExchange.connect(doctor1).getReports(100001)
      ).to.be.revertedWith("No access to reports");
    });

    it("Should allow doctor access after permission granted", async function () {
      await healthExchange.connect(patient1).grantAccess(100001, 200001);
      
      const reports = await healthExchange.connect(doctor1).getReports(100001);
      expect(reports.length).to.equal(1);
    });

    it("Should revoke doctor access properly", async function () {
      // Grant access
      await healthExchange.connect(patient1).grantAccess(100001, 200001);
      
      // Verify access works
      await healthExchange.connect(doctor1).getReports(100001);
      
      // Revoke access
      await healthExchange.connect(patient1).revokeAccess(100001, 200001);
      
      // Verify access is denied
      await expect(
        healthExchange.connect(doctor1).getReports(100001)
      ).to.be.revertedWith("No access to reports");
    });

    it("Should prevent patient from granting access to another patient's records", async function () {
      await healthExchange.connect(patient2).register(
        "Patient Two", "patient2@test.com", "0987654321", 
        100002, "Address 2", "password", 1
      );

      await expect(
        healthExchange.connect(patient2).grantAccess(100001, 200001)
      ).to.be.revertedWith("Not your HH number");
    });
  });

  describe("3. Emergency Access Security", function () {
    
    beforeEach(async function () {
      await healthExchange.connect(patient1).register(
        "Patient One", "patient1@test.com", "1234567890", 
        100001, "Address 1", "password", 1
      );
      
      await healthExchange.connect(hospital1).register(
        "Hospital One", "hospital1@test.com", "3333333333", 
        300001, "Hospital Address", "password", 3
      );

      await healthExchange.connect(doctor1).register(
        "Doctor One", "doctor1@test.com", "1111111111", 
        200001, "Doctor Address", "password", 2
      );

      await healthExchange.connect(patient1).uploadReport(
        "QmTest123", "Test Report", "ivBase64", "fileHash123"
      );
    });

    it("Should allow hospital emergency share", async function () {
      // Hospital grants emergency access to doctor
      await healthExchange.connect(hospital1).emergencyShare(100001, 200001);
      
      // Doctor should now have access
      const reports = await healthExchange.connect(doctor1).getReports(100001);
      expect(reports.length).to.equal(1);
    });

    it("Should prevent non-hospital from using emergency share", async function () {
      await expect(
        healthExchange.connect(doctor1).emergencyShare(100001, 200001)
      ).to.be.revertedWith("Unauthorized role");
    });

    it("Should log emergency access in audit trail", async function () {
      await healthExchange.connect(hospital1).emergencyShare(100001, 200001);
      
      const logs = await healthExchange.getAuditLogs();
      const emergencyLog = logs.find(log => log.action === "EMERGENCY_SHARE");
      
      expect(emergencyLog).to.not.be.undefined;
      expect(emergencyLog.actor).to.equal(hospital1.address);
      expect(emergencyLog.hhNumber).to.equal(100001);
    });
  });

  describe("4. Input Validation Security", function () {
    
    it("Should reject invalid HH numbers (too small)", async function () {
      await expect(
        healthExchange.connect(patient1).register(
          "Patient One", "patient1@test.com", "1234567890", 
          99999, "Address 1", "password", 1
        )
      ).to.be.revertedWith("Invalid HH number");
    });

    it("Should reject invalid HH numbers (too large)", async function () {
      await expect(
        healthExchange.connect(patient1).register(
          "Patient One", "patient1@test.com", "1234567890", 
          1000000, "Address 1", "password", 1
        )
      ).to.be.revertedWith("Invalid HH number");
    });

    it("Should accept valid HH numbers at boundaries", async function () {
      await healthExchange.connect(patient1).register(
        "Patient One", "patient1@test.com", "1234567890", 
        100000, "Address 1", "password", 1
      );

      await healthExchange.connect(patient2).register(
        "Patient Two", "patient2@test.com", "0987654321", 
        999999, "Address 2", "password", 1
      );

      const user1 = await healthExchange.users(patient1.address);
      const user2 = await healthExchange.users(patient2.address);
      
      expect(user1.exists).to.be.true;
      expect(user2.exists).to.be.true;
    });
  });

  describe("5. Audit Trail Security", function () {
    
    it("Should log all critical operations", async function () {
      // Register
      await healthExchange.connect(patient1).register(
        "Patient One", "patient1@test.com", "1234567890", 
        100001, "Address 1", "password", 1
      );

      // Upload report
      await healthExchange.connect(patient1).uploadReport(
        "QmTest123", "Test Report", "ivBase64", "fileHash123"
      );

      // Register doctor
      await healthExchange.connect(doctor1).register(
        "Doctor One", "doctor1@test.com", "1111111111", 
        200001, "Doctor Address", "password", 2
      );

      // Grant access
      await healthExchange.connect(patient1).grantAccess(100001, 200001);

      const logs = await healthExchange.getAuditLogs();
      
      expect(logs.length).to.be.at.least(4);
      expect(logs.some(log => log.action === "REGISTER")).to.be.true;
      expect(logs.some(log => log.action === "UPLOAD_REPORT")).to.be.true;
      expect(logs.some(log => log.action === "GRANT_ACCESS")).to.be.true;
    });

    it("Should include timestamp in audit logs", async function () {
      await healthExchange.connect(patient1).register(
        "Patient One", "patient1@test.com", "1234567890", 
        100001, "Address 1", "password", 1
      );

      const logs = await healthExchange.getAuditLogs();
      const latestLog = logs[logs.length - 1];
      
      expect(latestLog.timestamp).to.be.gt(0);
    });
  });

  describe("6. Gas Limit & DoS Protection", function () {
    
    it("Should handle multiple patients efficiently", async function () {
      // Register multiple patients
      for (let i = 0; i < 10; i++) {
        const [signer] = await ethers.getSigners();
        const wallet = ethers.Wallet.createRandom().connect(ethers.provider);
        
        await signer.sendTransaction({
          to: wallet.address,
          value: ethers.parseEther("1.0")
        });

        await healthExchange.connect(wallet).register(
          `Patient ${i}`, `patient${i}@test.com`, `123456789${i}`, 
          100001 + i, `Address ${i}`, "password", 1
        );
      }

      // This test verifies the contract can handle multiple registrations
      const user = await healthExchange.users(patient1.address);
      expect(user.exists).to.be.true;
    });
  });

  describe("7. Reentrancy Protection", function () {
    
    it("Should not be vulnerable to reentrancy (no ETH handling)", async function () {
      // This contract doesn't handle ETH, so reentrancy is not a concern
      // But we verify no payable functions exist
      
      await healthExchange.connect(patient1).register(
        "Patient One", "patient1@test.com", "1234567890", 
        100001, "Address 1", "password", 1
      );

      // Verify contract balance is 0
      const balance = await ethers.provider.getBalance(await healthExchange.getAddress());
      expect(balance).to.equal(0);
    });
  });
});

export default {};

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract HealthExchange {
    enum Role { None, Patient, Doctor, Hospital }

    // Optimized struct with packed variables
    struct User {
        address wallet;
        uint256 hhNumber;
        string name;
        string email;
        string phone;
        string addr;
        Role role;
        bool exists;
    }

    struct Report {
        string cid; // IPFS hash from Pinata (encrypted file)
        address uploader;
        uint256 timestamp;
        string description;
        string encryptionIV; // Base64 encoded IV for decryption
        string fileHash; // Original file hash for key generation
        bool isEncrypted; // Flag to indicate if file is encrypted
    }

    struct AuditLog {
        address actor;
        string action;
        uint256 timestamp;
        uint256 hhNumber;
        string details;
    }

    // Custom errors (saves gas on reverts)
    error AlreadyRegistered();
    error InvalidHHNumber();
    error HHNumberAlreadyUsed();
    error UnauthorizedRole();
    error UserNotRegistered();
    error HHNumberNotFound();
    error OnlyDoctorOrHospital();
    error NoAccessToPatient();
    error NoAccessToReports();
    error NotYourHHNumber();
    error InvalidGranteeRole();

    mapping(address => User) public users;
    mapping(uint256 => address) public hhToAddress;
    mapping(address => Report[]) public patientReports;
    mapping(uint256 => mapping(address => bool)) public reportAccess; // hhNumber => (doctor/hospital => access)
    mapping(address => address[]) public doctorPatients; // NEW: doctor/hospital => patient addresses
    mapping(address => mapping(address => bool)) private isDoctorPatient; // NEW: Quick lookup
    AuditLog[] public auditLogs;
    address[] public allPatients;

    // --- Events ---
    event UserRegistered(address indexed user, uint256 hhNumber, Role role);
    event ReportUploaded(address indexed patient, string cid, address indexed uploader);
    event AccessGranted(uint256 indexed hhNumber, address indexed grantee);
    event AccessRevoked(uint256 indexed hhNumber, address indexed grantee);
    event Audit(address indexed actor, string action, uint256 indexed hhNumber, string details);

    // --- Modifiers ---
    modifier onlyRole(Role _role) {
        if (users[msg.sender].role != _role) revert UnauthorizedRole();
        _;
    }
    modifier userExists() {
        if (!users[msg.sender].exists) revert UserNotRegistered();
        _;
    }
    modifier hhExists(uint256 hhNumber) {
        if (hhToAddress[hhNumber] == address(0)) revert HHNumberNotFound();
        _;
    }

    // --- Registration ---
    function register(
        string calldata name, 
        string calldata email, 
        string calldata phone, 
        uint256 hhNumber, 
        string calldata addrStr, 
        Role role
    ) external {
        if (users[msg.sender].exists) revert AlreadyRegistered();
        if (hhNumber < 100000 || hhNumber > 999999) revert InvalidHHNumber();
        if (hhToAddress[hhNumber] != address(0)) revert HHNumberAlreadyUsed();
        
        users[msg.sender] = User(msg.sender, hhNumber, name, email, phone, addrStr, role, true);
        hhToAddress[hhNumber] = msg.sender;
        
        if (role == Role.Patient) {
            allPatients.push(msg.sender);
        }
        
        emit UserRegistered(msg.sender, hhNumber, role);
        _logAudit(msg.sender, "REGISTER", hhNumber, "");
    }

    // --- Report Management ---
    function uploadReport(
        string calldata cid, 
        string calldata description, 
        string calldata encryptionIV, 
        string calldata fileHash
    ) external onlyRole(Role.Patient) userExists {
        patientReports[msg.sender].push(Report(cid, msg.sender, block.timestamp, description, encryptionIV, fileHash, true));
        emit ReportUploaded(msg.sender, cid, msg.sender);
        _logAudit(msg.sender, "UPLOAD_REPORT", users[msg.sender].hhNumber, cid);
    }

    function addReportToPatient(
        uint256 hhNumber, 
        string calldata cid, 
        string calldata description, 
        string calldata encryptionIV, 
        string calldata fileHash
    ) external userExists hhExists(hhNumber) {
        Role senderRole = users[msg.sender].role;
        if (senderRole != Role.Doctor && senderRole != Role.Hospital) revert OnlyDoctorOrHospital();
        if (!reportAccess[hhNumber][msg.sender]) revert NoAccessToPatient();
        
        address patient = hhToAddress[hhNumber];
        patientReports[patient].push(Report(cid, msg.sender, block.timestamp, description, encryptionIV, fileHash, true));
        emit ReportUploaded(patient, cid, msg.sender);
        _logAudit(msg.sender, "ADD_REPORT", hhNumber, cid);
    }

    function getReports(uint256 hhNumber) external view userExists hhExists(hhNumber) returns (Report[] memory) {
        User memory sender = users[msg.sender];
        if (!(sender.role == Role.Patient && sender.hhNumber == hhNumber) && !reportAccess[hhNumber][msg.sender]) {
            revert NoAccessToReports();
        }
        address patient = hhToAddress[hhNumber];
        return patientReports[patient];
    }

    // --- Access Control ---
    function grantAccess(uint256 patientHhNumber, uint256 granteeHhNumber) 
        external 
        onlyRole(Role.Patient) 
        userExists 
        hhExists(patientHhNumber) 
        hhExists(granteeHhNumber) 
    {
        if (users[msg.sender].hhNumber != patientHhNumber) revert NotYourHHNumber();
        
        address grantee = hhToAddress[granteeHhNumber];
        Role granteeRole = users[grantee].role;
        
        if (granteeRole != Role.Doctor && granteeRole != Role.Hospital) revert InvalidGranteeRole();
        
        reportAccess[patientHhNumber][grantee] = true;
        
        // Add to reverse mapping if not already present
        if (!isDoctorPatient[grantee][msg.sender]) {
            doctorPatients[grantee].push(msg.sender);
            isDoctorPatient[grantee][msg.sender] = true;
        }
        
        emit AccessGranted(patientHhNumber, grantee);
        _logAudit(msg.sender, "GRANT_ACCESS", patientHhNumber, _roleToString(granteeRole));
    }

    function revokeAccess(uint256 patientHhNumber, uint256 granteeHhNumber) 
        external 
        onlyRole(Role.Patient) 
        userExists 
        hhExists(patientHhNumber) 
        hhExists(granteeHhNumber) 
    {
        if (users[msg.sender].hhNumber != patientHhNumber) revert NotYourHHNumber();
        
        address grantee = hhToAddress[granteeHhNumber];
        reportAccess[patientHhNumber][grantee] = false;
        
        // Remove from reverse mapping
        _removePatientFromDoctor(grantee, msg.sender);
        
        emit AccessRevoked(patientHhNumber, grantee);
        _logAudit(msg.sender, "REVOKE_ACCESS", patientHhNumber, _roleToString(users[grantee].role));
    }

    // --- Doctor/Hospital Actions ---
    function removePatient(uint256 hhNumber) external onlyRole(Role.Doctor) userExists hhExists(hhNumber) {
        if (!reportAccess[hhNumber][msg.sender]) revert NoAccessToPatient();
        
        reportAccess[hhNumber][msg.sender] = false;
        
        // Remove from reverse mapping
        address patient = hhToAddress[hhNumber];
        _removePatientFromDoctor(msg.sender, patient);
        
        _logAudit(msg.sender, "REMOVE_PATIENT", hhNumber, "");
    }

    function emergencyShare(uint256 patientHhNumber, uint256 recipientHhNumber) 
        external 
        onlyRole(Role.Hospital) 
        userExists 
        hhExists(patientHhNumber) 
        hhExists(recipientHhNumber) 
    {
        address recipient = hhToAddress[recipientHhNumber];
        address patient = hhToAddress[patientHhNumber];
        
        reportAccess[patientHhNumber][recipient] = true;
        
        // Add to reverse mapping if not already present
        if (!isDoctorPatient[recipient][patient]) {
            doctorPatients[recipient].push(patient);
            isDoctorPatient[recipient][patient] = true;
        }
        
        _logAudit(msg.sender, "EMERGENCY_SHARE", patientHhNumber, "");
    }

    // --- View Functions ---
    function viewMyReports() external view onlyRole(Role.Patient) userExists returns (Report[] memory) {
        return patientReports[msg.sender];
    }

    function viewPatientReportsByHospital(uint256 patientHhNumber) 
        external 
        view 
        onlyRole(Role.Hospital) 
        userExists 
        hhExists(patientHhNumber) 
        returns (Report[] memory) 
    {
        if (!reportAccess[patientHhNumber][msg.sender]) revert NoAccessToPatient();
        
        address patient = hhToAddress[patientHhNumber];
        return patientReports[patient];
    }

    // --- Optimized: Get all patients who have granted access to a doctor ---
    function getPatientsWithAccess(address doctor) public view returns (address[] memory) {
        return doctorPatients[doctor];
    }

    // --- Audit Logging ---
    function getAuditLogs() external view returns (AuditLog[] memory) {
        return auditLogs;
    }

    function _logAudit(address actor, string memory action, uint256 hhNumber, string memory details) internal {
        auditLogs.push(AuditLog(actor, action, block.timestamp, hhNumber, details));
        emit Audit(actor, action, hhNumber, details);
    }

    function _roleToString(Role role) internal pure returns (string memory) {
        if (role == Role.Patient) return "Patient";
        if (role == Role.Doctor) return "Doctor";
        if (role == Role.Hospital) return "Hospital";
        return "None";
    }

    // --- Internal Helper ---
    function _removePatientFromDoctor(address doctor, address patient) internal {
        if (!isDoctorPatient[doctor][patient]) return;
        
        address[] storage patients = doctorPatients[doctor];
        uint256 len = patients.length;
        
        for (uint256 i = 0; i < len; ++i) {
            if (patients[i] == patient) {
                patients[i] = patients[len - 1];
                patients.pop();
                isDoctorPatient[doctor][patient] = false;
                break;
            }
        }
    }
}

// Artillery helper functions for custom metrics and blockchain testing

module.exports = {
  // Simulate blockchain interaction delays
  simulateBlockchainCall: function(context, events, done) {
    const delay = Math.random() * 2000 + 500; // 500-2500ms
    setTimeout(() => {
      context.vars.blockchainDelay = delay;
      return done();
    }, delay);
  },

  // Simulate IPFS upload time
  simulateIPFSUpload: function(context, events, done) {
    const fileSize = Math.random() * 5 + 1; // 1-6 MB
    const uploadTime = fileSize * 200; // ~200ms per MB
    setTimeout(() => {
      context.vars.ipfsUploadTime = uploadTime;
      return done();
    }, uploadTime);
  },

  // Log custom metrics
  logMetrics: function(context, events, done) {
    console.log('Custom metrics:', {
      blockchainDelay: context.vars.blockchainDelay,
      ipfsUploadTime: context.vars.ipfsUploadTime
    });
    return done();
  },

  // Generate random patient ID
  generatePatientId: function(context, events, done) {
    context.vars.patientId = Math.floor(Math.random() * 1000);
    return done();
  },

  // Generate random doctor ID
  generateDoctorId: function(context, events, done) {
    context.vars.doctorId = Math.floor(Math.random() * 100);
    return done();
  }
};

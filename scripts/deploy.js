import hre from "hardhat";
import fs from 'fs';

const { ethers } = hre;

async function main() {
  console.log("🚀 Deploying HealthExchange contract...");
  
  // Get the ContractFactory and Signers here.
  const [deployer] = await ethers.getSigners();
  console.log("📝 Deploying contracts with the account:", deployer.address);
  
  // Get account balance
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(balance), "ETH");

  // Deploy the contract
  const HealthExchange = await ethers.getContractFactory("HealthExchange");
  const healthExchange = await HealthExchange.deploy();
  
  // Wait for deployment to complete
  await healthExchange.waitForDeployment();
  
  const contractAddress = await healthExchange.getAddress();
  
  console.log("✅ HealthExchange deployed to:", contractAddress);
  console.log("🔗 Transaction hash:", healthExchange.deploymentTransaction().hash);
  
  // Save the address to a file for easy access
  const deploymentInfo = {
    contractAddress: contractAddress,
    deploymentTime: new Date().toISOString(),
    network: "localhost",
    deployer: deployer.address
  };
  
  fs.writeFileSync('deployment-info.json', JSON.stringify(deploymentInfo, null, 2));
  console.log("📄 Deployment info saved to deployment-info.json");
  
  return contractAddress;
}

main()
  .then((address) => {
    console.log("\n🎉 Deployment completed successfully!");
    console.log("📋 Contract Address:", address);
    console.log("🔄 Use this address to update your frontend files");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
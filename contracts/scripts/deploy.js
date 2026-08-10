const hre = require("hardhat");

async function main() {
  const executorAddress = process.env.EXECUTOR_ADDRESS;
  const dexRouterAddress = process.env.DEX_ROUTER_ADDRESS;

  if (!executorAddress || !dexRouterAddress) {
    console.error("Please set EXECUTOR_ADDRESS and DEX_ROUTER_ADDRESS in your .env file");
    process.exit(1);
  }

  console.log("Deploying IntentVault...");
  console.log("Executor:", executorAddress);
  console.log("DEX Router:", dexRouterAddress);

  const IntentVault = await hre.ethers.getContractFactory("IntentVault");
  const vault = await IntentVault.deploy(executorAddress, dexRouterAddress);

  await vault.waitForDeployment();

  console.log("IntentVault deployed to:", await vault.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

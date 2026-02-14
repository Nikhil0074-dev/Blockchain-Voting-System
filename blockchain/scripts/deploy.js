const hre = require("hardhat");

async function main() {
  console.log("Deploying Voting contract...");

  const Voting = await hre.ethers.getContractFactory("Voting");
  const voting = await Voting.deploy();

  await voting.waitForDeployment();
  const address = await voting.getAddress();

  console.log(`Voting contract deployed to: ${address}`);

  // Save the contract address to a file for frontend use
  const fs = require("fs");
  const config = `export const CONTRACT_ADDRESS = "${address}";\n`;
  fs.writeFileSync("../frontend/src/contracts/contractAddress.js", config);

  console.log("Contract address saved to frontend!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

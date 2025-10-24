const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);

  const MyToken = await ethers.getContractFactory("MyToken");
  const contract = await MyToken.deploy(deployer.address);
  await contract.waitForDeployment();

  console.log("MyToken deployed to:", contract.target);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });



const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const envLocalPath = path.resolve(__dirname, ".env.local");
if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath });
} else {
  dotenv.config();
}
require("@nomicfoundation/hardhat-ethers");

const {
  PRIVATE_KEY,
  NEXT_PUBLIC_ALCHEMY_BASE_URL,
} = process.env;


/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.27",
    settings: {
      optimizer: { enabled: true, runs: 200 },
    },
  },
  networks: {
    baseSepolia: {
      url: NEXT_PUBLIC_ALCHEMY_BASE_URL,
      accounts: [`0x${PRIVATE_KEY}`],
      
    }
  },
  // Add etherscan config later if you want verification
};



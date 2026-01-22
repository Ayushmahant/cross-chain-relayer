import "@nomicfoundation/hardhat-ethers";
import { HardhatUserConfig } from "hardhat/config";
const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.28",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    source: {
      type: "http",
      url: "http://127.0.0.1:8545",
    },
    destination: {
      type: "http",
      url: "http://127.0.0.1:9545",
    },
  },
};

export default config;

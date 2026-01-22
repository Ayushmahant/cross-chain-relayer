import { ethers } from "ethers";

// Explicit RPC URL (same as hardhat.config.ts)
const RPC_URL = "http://127.0.0.1:8545";

async function main() {
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const signer = await provider.getSigner(0);

  const artifact = await import(
    "../artifacts/contracts/SourceMessenger.sol/SourceMessenger.json",
    { assert: { type: "json" } }
  );

  const factory = new ethers.ContractFactory(
    artifact.abi,
    artifact.bytecode,
    signer
  );

  const contract = await factory.deploy();
  await contract.waitForDeployment();

  console.log("SourceMessenger deployed to:", await contract.getAddress());
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

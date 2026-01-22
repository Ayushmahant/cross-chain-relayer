import { ethers } from "ethers";

const SOURCE_RPC = "http://127.0.0.1:8545";
const SOURCE_CONTRACT = "0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9";

async function main() {
  const provider = new ethers.JsonRpcProvider(SOURCE_RPC);
  const signer = await provider.getSigner(0);

  const abi = [
    "function dispatchMessage(uint32,address,bytes)",
  ];

  const source = new ethers.Contract(
    SOURCE_CONTRACT,
    abi,
    signer
  );

  await source.dispatchMessage(
    31338,
    "0x0000000000000000000000000000000000000000",
    ethers.encodeBytes32String("Hello DeepStack")
  );

  console.log("✅ Message dispatched on source chain");
}

main().catch(console.error);

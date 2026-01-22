import { ethers } from "ethers";

const DEST_RPC = "http://127.0.0.1:9545";
const DEST_CONTRACT = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

const ABI = [
  "function receivedMessages(uint256) view returns (uint256 nonce, uint32 sourceChainId, address sourceAddress, bytes message)"
];

async function main() {
  const provider = new ethers.JsonRpcProvider(DEST_RPC);
  const contract = new ethers.Contract(DEST_CONTRACT, ABI, provider);

  console.log("📥 Reading delivered messages...\n");

  // Try reading first few messages safely
  for (let i = 0; i < 5; i++) {
    try {
      const msg = await contract.receivedMessages(i);

      console.log(`📦 Message at index ${i}:`);
      console.log(msg);

      const decoded = ethers.decodeBytes32String(msg.message);
      console.log("🧾 Decoded:", decoded, "\n");
    } catch {
      console.log(`ℹ️ No message at index ${i} (end of list)\n`);
      break;
    }
  }
}

main().catch(console.error);

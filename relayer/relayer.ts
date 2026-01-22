import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { ethers } from "ethers";

// ---------- helpers ----------
function readJsonSafe(filePath: string) {
  try {
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch (err) {
    console.error(`❌ Failed to load JSON: ${filePath}`);
    throw err;
  }
}

// ---------- ESM-safe paths ----------
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ---------- Load config ----------
const configPath = path.join(__dirname, "config.json");
const config = readJsonSafe(configPath);

// ---------- Load artifacts ----------
const sourceArtifact = readJsonSafe(
  path.join(
    __dirname,
    "..",
    "artifacts/contracts/SourceMessenger.sol/SourceMessenger.json"
  )
);

const destArtifact = readJsonSafe(
  path.join(
    __dirname,
    "..",
    "artifacts/contracts/DestinationMessenger.sol/DestinationMessenger.json"
  )
);

// ---------- State ----------
const statePath = path.join(__dirname, "state.json");

function loadState(): { lastProcessedNonce: number } {
  return readJsonSafe(statePath);
}

function saveState(state: { lastProcessedNonce: number }) {
  fs.writeFileSync(statePath, JSON.stringify(state, null, 2));
}

// ---------- Relayer ----------
async function main() {
  console.log("🚀 Starting relayer...");

  const sourceProvider = new ethers.JsonRpcProvider(config.SOURCE_RPC);
  const destProvider = new ethers.JsonRpcProvider(config.DEST_RPC);

  const signer = await destProvider.getSigner(0);

  const source = new ethers.Contract(
    config.SOURCE_CONTRACT,
    sourceArtifact.abi,
    sourceProvider
  );

  const destination = new ethers.Contract(
    config.DEST_CONTRACT,
    destArtifact.abi,
    signer
  );

  console.log("🔍 Relayer started. Polling for MessageDispatched events...");

  let lastCheckedBlock = await sourceProvider.getBlockNumber();

  setInterval(async () => {
    try {
      const currentBlock = await sourceProvider.getBlockNumber();
      if (currentBlock <= lastCheckedBlock) return;

      const events = await source.queryFilter(
        source.filters.MessageDispatched(),
        lastCheckedBlock + 1,
        currentBlock
      );

      for (const event of events) {
        // 🔑 Type narrowing for ethers v6
        if (!("args" in event)) continue;

        const { nonce, message } = event.args as unknown as {
          nonce: bigint;
          message: string;
        };

        const state = loadState();

        if (Number(nonce) <= state.lastProcessedNonce) continue;

        console.log(`➡️ Relaying nonce ${nonce.toString()}`);

        const tx = await destination.handleMessage(
          nonce,
          config.SOURCE_CHAIN_ID,
          config.SOURCE_CONTRACT,
          message
        );

        await tx.wait();

        state.lastProcessedNonce = Number(nonce);
        saveState(state);

        console.log(`✅ Message ${nonce.toString()} delivered`);
      }

      lastCheckedBlock = currentBlock;
    } catch (err) {
      console.error("❌ Polling error:", err);
    }
  }, 3000);
}

// ---------- top-level guard ----------
main().catch((err) => {
  console.error("❌ Fatal startup error:", err);
  process.exit(1);
});

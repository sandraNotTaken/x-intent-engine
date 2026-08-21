const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { evaluateIntentCondition } = require("./geminiService");
const { triggerOnchainSwap } = require("./executor");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const fs = require("fs");
const path = require("path");

const DB_FILE = path.join(__dirname, "db_intents.json");

let activeIntents = [];
let intentsStore = [];

function loadDatabase() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf8");
      const parsed = JSON.parse(raw);
      activeIntents = parsed.activeIntents || [];
      intentsStore = parsed.intentsStore || [];
      console.log(`[DB] Database loaded. Active: ${activeIntents.length}, Total: ${intentsStore.length}`);
    } else {
      saveDatabase();
    }
  } catch (err) {
    console.error("Error loading database:", err);
  }
}

function saveDatabase() {
  try {
    const data = { activeIntents, intentsStore };
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Error saving database:", err);
  }
}

loadDatabase();

const sseClients = [];

// Simulated real-time X Layer Gas station statistics
let currentGasMetrics = {
  instant: 4.8,
  fast: 4.2,
  standard: 3.5,
  rsi: 38,
  okbPrice: 47.20,
  status: "Optimal"
};

// Periodic gas and price updater
const gasInterval = setInterval(() => {
  const base = parseFloat((3.0 + Math.random() * 2.5).toFixed(1));
  const price = parseFloat((46.8 + Math.random() * 0.8).toFixed(2));
  currentGasMetrics = {
    instant: parseFloat((base + 0.8).toFixed(1)),
    fast: parseFloat((base + 0.3).toFixed(1)),
    standard: base,
    rsi: Math.floor(33 + Math.random() * 12),
    okbPrice: price,
    status: base > 5 ? "High" : base > 4 ? "Normal" : "Optimal"
  };
}, 5000);

function addLog(message, type = "info") {
  const logEntry = {
    timestamp: new Date().toLocaleTimeString("en-GB", { hour12: false }),
    message,
    type
  };
  console.log(`[${logEntry.timestamp}] [${type.toUpperCase()}] ${message}`);
  
  // Broadcast to all connected SSE clients
  sseClients.forEach(client => {
    client.res.write(`data: ${JSON.stringify(logEntry)}\n\n`);
  });
}

app.get("/", (req, res) => {
  res.json({
    name: "IntentX Protocol API Backend",
    version: "1.0.0",
    description: "Autonomous Intent Execution Protocol on X Layer",
    status: "active",
    endpoints: {
      health: "/health",
      logsStream: "/api/stream-logs",
      registerIntent: "/api/intents [POST]",
      fetchIntents: "/api/intents [GET]",
      gasMetrics: "/api/gas-metrics [GET]"
    },
    activeIntentsCount: activeIntents.length
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// SSE Log Stream Route
app.get("/api/stream-logs", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const client = { id: Date.now(), res };
  sseClients.push(client);
  
  addLog("Client connected to log stream", "system");

  // Keep connection alive
  const keepAliveInterval = setInterval(() => {
    res.write(":\n\n");
  }, 15000);

  req.on("close", () => {
    clearInterval(keepAliveInterval);
    const idx = sseClients.findIndex(c => c.id === client.id);
    if (idx !== -1) {
      sseClients.splice(idx, 1);
    }
  });
});

// Fetch all registered intents
app.get("/api/intents", (req, res) => {
  res.json(intentsStore);
});

// Fetch current Gas Metrics
app.get("/api/gas-metrics", (req, res) => {
  res.json(currentGasMetrics);
});

// Demo override route to simulate favorable conditions and trigger immediately
app.post("/api/gas-metrics/override", async (req, res) => {
  const { gas, rsi, price } = req.body;
  
  currentGasMetrics = {
    instant: parseFloat((gas + 0.8).toFixed(1)),
    fast: parseFloat((gas + 0.3).toFixed(1)),
    standard: parseFloat(gas.toFixed(1)),
    rsi: parseInt(rsi),
    okbPrice: price ? parseFloat(price) : 48.50,
    status: "Optimal"
  };
  
  addLog(`[Demo Mode] Override metrics set: Gas = ${gas} gwei, RSI = ${rsi}, Price = ${currentGasMetrics.okbPrice}`, "warn");
  
  // Trigger polling loop execution immediately
  await pollAndExecute();
  
  res.json({ success: true, metrics: currentGasMetrics });
});

// Register New Intent Route
app.post("/api/intents", (req, res) => {
  const { userPolicy, vaultAddress, tokenIn, tokenOut, amountIn } = req.body;
  if (!userPolicy || !vaultAddress || !tokenIn || !tokenOut || !amountIn) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const newIntent = {
    id: Date.now().toString(),
    userPolicy,
    vaultAddress,
    tokenIn,
    tokenOut,
    amountIn,
    status: "monitoring",
    txHash: null,
    timestamp: new Date().toLocaleTimeString("en-GB", { hour12: false })
  };

  activeIntents.push(newIntent);
  intentsStore.push(newIntent);
  saveDatabase();
  
  addLog(`New strategy deployed: "${userPolicy}"`, "system");
  addLog(`Vault Address: ${vaultAddress}, Deposited Amount: ${amountIn} OKB`, "info");

  res.status(201).json({ success: true, intent: newIntent });
});

// Delete/Cancel an active strategy
app.delete("/api/intents/:id", (req, res) => {
  const { id } = req.params;
  
  const activeIndex = activeIntents.findIndex(intent => intent.id === id);
  if (activeIndex !== -1) {
    activeIntents.splice(activeIndex, 1);
  }
  
  const storeIndex = intentsStore.findIndex(intent => intent.id === id);
  if (storeIndex !== -1) {
    intentsStore.splice(storeIndex, 1);
  }
  saveDatabase();
  
  addLog(`Strategy ${id} has been cancelled and deleted.`, "info");
  res.json({ success: true });
});

const server = app.listen(PORT, () => {
  console.log(`Backend server listening on port ${PORT}`);
});

// AI Execution Worker Polling Loop
const POLL_INTERVAL = 30000; // 30 seconds

async function pollAndExecute() {
  addLog("Polling X Layer gas metrics...", "info");
  
  // Use current metrics from gas station
  const currentMetrics = {
    gasPriceGwei: currentGasMetrics.standard,
    rsi: currentGasMetrics.rsi,
    okbPrice: currentGasMetrics.okbPrice
  };

  addLog(`Fetched metrics: Gas = ${currentMetrics.gasPriceGwei} gwei, RSI = ${currentMetrics.rsi}, OKB Price = $${currentMetrics.okbPrice}`, "info");

  if (activeIntents.length === 0) {
    addLog("No active intents in queue.", "info");
    return;
  }

  // Iterate over active intents
  for (let i = activeIntents.length - 1; i >= 0; i--) {
    const intent = activeIntents[i];
    if (intent.status !== "monitoring") continue;

    addLog("Evaluating user strategy conditions...", "system");
    addLog(`Strategy policy: "${intent.userPolicy}"`, "system");

    try {
      const result = await evaluateIntentCondition(intent.userPolicy, currentMetrics);
      addLog(`Evaluation Result: should_execute = ${result.should_execute} (${result.reasoning})`, "system");

      if (result.should_execute) {
        addLog("Condition met! Submitting executeSwap to X Layer Testnet...", "warn");
        
        const amountInBig = BigInt(Math.floor(parseFloat(intent.amountIn) * 1e18)); // Mock decimals for swap
        const receipt = await triggerOnchainSwap(
          intent.vaultAddress,
          intent.tokenIn,
          intent.tokenOut,
          amountInBig,
          0n
        );

        addLog(`Tx Confirmed! Hash: ${receipt.hash.substring(0, 10)}...${receipt.hash.substring(58)}`, "success");
        intent.status = "executed";
        intent.txHash = receipt.hash;
        
        activeIntents.splice(i, 1); // remove from active monitoring queue
        saveDatabase();
      } else {
        addLog("Strategy condition not satisfied. Keeping in monitoring list.", "info");
      }
    } catch (error) {
      console.error(`[Error] Evaluation failed for strategy "${intent.userPolicy}":`, error);
      let userFriendlyMessage = "Strategy evaluation failed. Retrying...";
      if (error.message && (error.message.includes("not found") || error.message.includes("no longer available"))) {
        userFriendlyMessage = "Execution Engine configuration update required. Please verify server settings.";
      } else if (error.message && error.message.includes("API_KEY")) {
        userFriendlyMessage = "Execution Engine authentication error. Retrying with backup engines...";
      }
      addLog(userFriendlyMessage, "warn");
    }
  }
}

// Run immediately on startup, then poll
pollAndExecute().then(() => {
  if (process.env.TEST_MODE === "true") {
    console.log("TEST_MODE is true. Exiting cleanly after first run.");
    clearInterval(gasInterval);
    server.close();
    process.exit(0);
  }
});
const intervalId = setInterval(pollAndExecute, POLL_INTERVAL);

// Graceful shutdown helper
process.on("SIGINT", () => {
  console.log("Shutting down polling loop...");
  clearInterval(gasInterval);
  clearInterval(intervalId);
  server.close();
  process.exit(0);
});

process.on("SIGTERM", () => {
  console.log("Shutting down polling loop...");
  clearInterval(gasInterval);
  clearInterval(intervalId);
  server.close();
  process.exit(0);
});

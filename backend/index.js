const express = require("express");
require("dotenv").config();
const { evaluateIntentCondition } = require("./geminiService");
const { triggerOnchainSwap } = require("./executor");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

const server = app.listen(PORT, () => {
  console.log(`Backend server listening on port ${PORT}`);
});

// AI Execution Worker Polling Loop
const POLL_INTERVAL = 30000; // 30 seconds

async function pollAndExecute() {
  console.log(`\n[${new Date().toISOString()}] Polling market metrics...`);
  
  // Simulate fetching market metrics
  const currentMetrics = {
    gasPriceGwei: 4, // Simulated gas price
    rsi: 38          // Simulated RSI
  };

  const userPolicy = "Swap USDT to OKB when gas is under 5 gwei and RSI < 40";
  console.log(`Evaluating policy: "${userPolicy}"`);
  console.log(`Metrics: Gas = ${currentMetrics.gasPriceGwei} Gwei, RSI = ${currentMetrics.rsi}`);

  try {
    const result = await evaluateIntentCondition(userPolicy, currentMetrics);
    console.log("Evaluation Result:", result);

    if (result.should_execute) {
      console.log("Condition MET. Triggering on-chain swap...");
      
      const vaultAddress = process.env.VAULT_CONTRACT_ADDRESS || "0x0000000000000000000000000000000000000000";
      const tokenIn = "0x1111111111111111111111111111111111111111"; // Mock USDT
      const tokenOut = "0x2222222222222222222222222222222222222222"; // Mock OKB
      const amountIn = 10000000n; // Mock 10 USDT (6 decimals)
      const minAmountOut = 0n;     // Mock min amount out

      await triggerOnchainSwap(vaultAddress, tokenIn, tokenOut, amountIn, minAmountOut);
    } else {
      console.log("Condition NOT met. Skipping swap execution.");
    }
  } catch (error) {
    console.error("Error in polling cycle:", error);
  }
}

// Run immediately on startup, then poll
pollAndExecute().then(() => {
  if (process.env.TEST_MODE === "true") {
    console.log("TEST_MODE is true. Exiting cleanly after first run.");
    server.close();
    process.exit(0);
  }
});
const intervalId = setInterval(pollAndExecute, POLL_INTERVAL);

// Graceful shutdown helper for tests/syntax checks
process.on("SIGINT", () => {
  console.log("Shutting down polling loop...");
  clearInterval(intervalId);
  server.close();
  process.exit(0);
});

process.on("SIGTERM", () => {
  console.log("Shutting down polling loop...");
  clearInterval(intervalId);
  server.close();
  process.exit(0);
});

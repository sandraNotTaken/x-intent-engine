const { evaluateIntentCondition } = require("../backend/geminiService");
const { triggerOnchainSwap } = require("../backend/executor");

async function runE2ETest() {
  console.log("====================================================");
  console.log("   X-INTENT ENGINE: END-TO-END INTEGRATION TEST   ");
  console.log("====================================================");

  // 1. Simulating an Intent Submission
  const userPolicy = "Swap USDT to OKB when gas is under 5 gwei and RSI < 40";
  const vaultAddress = "0x8a3fd762e847c1b52b822d99d14ea1769b12f671";
  const tokenIn = "0x1111111111111111111111111111111111111111"; // Mock USDT
  const tokenOut = "0x2222222222222222222222222222222222222222"; // Mock OKB
  const amountIn = 10000000n; // 10 USDT (6 decimals)
  const minAmountOut = 0n;

  console.log("\n[Step 1] Simulated Intent Submission:");
  console.log(`  Policy:      "${userPolicy}"`);
  console.log(`  Vault:       ${vaultAddress}`);
  console.log(`  Token In:    ${tokenIn}`);
  console.log(`  Token Out:   ${tokenOut}`);
  console.log(`  Amount In:   ${amountIn.toString()}`);

  // 2. Mocking a metric trigger
  const mockMetrics = {
    gasPriceGwei: 4.2, // Under 5 Gwei
    rsi: 35            // Under 40 RSI
  };
  console.log("\n[Step 2] Simulated Metric Event Triggered:");
  console.log(`  Simulated Gas: ${mockMetrics.gasPriceGwei} Gwei`);
  console.log(`  Simulated RSI: ${mockMetrics.rsi}`);

  // 3. Asserting Gemini evaluation
  console.log("\n[Step 3] Dispatching to Gemini AI Engine...");
  const evaluation = await evaluateIntentCondition(userPolicy, mockMetrics);
  console.log("  AI Output Received:");
  console.log(`    - should_execute:   ${evaluation.should_execute}`);
  console.log(`    - reasoning:        "${evaluation.reasoning}"`);
  console.log(`    - confidence_score: ${evaluation.confidence_score}`);

  // Assertions
  if (typeof evaluation.should_execute !== "boolean") {
    throw new Error("FAIL: should_execute is not a boolean");
  }
  if (!evaluation.reasoning) {
    throw new Error("FAIL: reasoning is empty or undefined");
  }
  if (evaluation.should_execute !== true) {
    throw new Error("FAIL: expected should_execute to be true for simulated metrics");
  }
  console.log("  ✓ AI Evaluation assertions passed successfully.");

  // 4. Asserting on-chain transaction dispatch
  console.log("\n[Step 4] Triggering On-Chain Swap Execution...");
  const receipt = await triggerOnchainSwap(vaultAddress, tokenIn, tokenOut, amountIn, minAmountOut);
  console.log("  Transaction Dispatched:");
  console.log(`    - Tx Hash:      ${receipt.hash}`);
  console.log(`    - Block Number: ${receipt.blockNumber}`);

  if (!receipt.hash) {
    throw new Error("FAIL: Missing transaction hash in execution receipt");
  }
  console.log("  ✓ On-chain transaction assertions passed successfully.");

  console.log("\n====================================================");
  console.log("   ✓ ALL END-TO-END INTEGRATION TESTS PASSED!   ");
  console.log("====================================================");
}

runE2ETest().catch((error) => {
  console.error("\n❌ E2E Integration Test Failed:", error);
  process.exit(1);
});

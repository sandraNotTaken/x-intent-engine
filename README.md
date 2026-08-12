# IntentX Protocol: Autonomous AI Intent Execution on OKX X Layer

IntentX Protocol is a state-of-the-art Web3 autonomous execution protocol powered by artificial intelligence. It enables users to deploy self-executing DeFi intent strategies on the **OKX X Layer** network using natural language instructions, evaluated in real-time by Google Gemini AI, and dispatched on-chain via a secure worker vault.

---

## 🏗️ Architecture

```
+-------------------------------------------------------------+
|                        Frontend UI                          |
|  - Strategy Editor (Describe strategy in plain English)    |
|  - Live Terminal UI (Connects to backend log stream SSE)   |
|  - OKX Volt branding & layout controls                      |
+------------------------------+------------------------------+
                               | POST /api/intents
                               | GET /api/stream-logs
                               v
+-------------------------------------------------------------+
|                       Backend Worker                        |
|  - Express Server (CORS enabled, SSE route)                 |
|  - Decision Engine (Gemini 1.5 Flash structured outputs)   |
|  - Prompt Injection Defense filter layer                    |
|  - On-chain Executor (Calculates 1% slippage & triggers)     |
+------------------------------+------------------------------+
                               | JSON RPC
                               | executeSwap(...)
                               v
+-------------------------------------------------------------+
|                     Smart Contract Layer                    |
|  - IntentVault.sol (OpenZeppelin Ownable, whitelist guards) |
|  - Token Whitelist Mapping (Restricts swap destinations)     |
|  - Deployed on X Layer Testnet                              |
+-------------------------------------------------------------+
```

---

## 💎 Key Features Built for the Hackathon

1. **Natural Language Intents & Prompt Injection Guards**:
   * Users describe strategies in plain English (e.g., *"Swap USDT to OKB when gas is under 5 gwei and RSI < 40"*).
   * Backend parses instructions using `gemini-1.5-flash` with a secure instruction wrapper that blocks prompt injection attempts and system parameter override commands.
2. **On-Chain Token Whitelisting**:
   * The `IntentVault.sol` contract implements a token whitelist mapping. It restricts execution swaps exclusively to verified assets (e.g. USDT/OKB), blocking attackers from swapping vault funds to custom malicious tokens.
3. **MEV Sandwich Attack Protection**:
   * The off-chain executor computes dynamic slippage targets, enforcing a strict 1% slippage threshold rather than sending `minAmountOut = 0`, blocking frontrunning nodes on X Layer.
4. **OKX Volt Branding Aesthetic**:
   * High-fidelity dark developer terminal UI styled with OKX's signature Volt Lime (`#d4ff00`) accents, featuring collapsible layout navigation panels and real-time wallet balance triggers.

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (TypeScript, App Router, Tailwind CSS), Wagmi, Viem, TanStack React Query, Lucide Icons.
- **Backend**: Node.js, Express, Cors, Dotenv, Ethers.js (v6).
- **AI Core**: Google Gen AI SDK (`@google/genai`), using the `gemini-1.5-flash` model with strict JSON schema outputs.
- **Smart Contracts**: Solidity `0.8.20`, Hardhat, OpenZeppelin Contracts.
- **Network**: OKX X Layer Testnet (Chain ID `1952`).

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js (v18 or higher)
- NPM or Yarn

### 1. Repository Setup
Clone the repository and install all dependencies for each layer:

```bash
# Install root/scripts dependencies
npm install

# Install Smart Contract dependencies
cd contracts
npm install

# Install Backend dependencies
cd ../backend
npm install

# Install Frontend dependencies
cd ../frontend
npm install
```

### 2. Configuration (`.env`)

Configure the environment variables in both the `contracts/` and `backend/` directories.

#### **Backend Config (`backend/.env`)**
Create a `.env` file in the `backend/` directory:
```env
GEMINI_API_KEY=your_gemini_api_key_here
XLAYER_RPC_URL=https://testrpc.xlayer.tech
EXECUTOR_PRIVATE_KEY=your_private_key_here
VAULT_CONTRACT_ADDRESS=0x8a3fd762e847c1b52b822d99d14ea1769b12f671
PORT=5000
```

#### **Contracts Config (`contracts/.env`)**
Create a `.env` file in the `contracts/` directory:
```env
PRIVATE_KEY=your_deployment_private_key_here
EXECUTOR_ADDRESS=your_executor_wallet_address_here
DEX_ROUTER_ADDRESS=0x3E5BD60B12F2C5CCB3E13B2AC6ED87AFBC9269EC
```

---

## 📜 Contract Deployment on X Layer Testnet

The **IntentVault** contract was compiled and configured for deployment on the X Layer Testnet:

- **Network**: X Layer Testnet
- **RPC URL**: `https://testrpc.xlayer.tech`
- **Chain ID**: `1952`
- **Solidity Version**: `0.8.20`
- **DEX Router**: `0x3E5BD60B12F2C5CCB3E13B2AC6ED87AFBC9269EC` (Mock OKX QuickSwap Router)

To deploy the smart contracts, run the Hardhat deployment script:
```bash
cd contracts
npx hardhat run scripts/deploy.js --network xlayerTestnet
```

---

## 🧪 Verification & Testing

To run the end-to-end integration test which registers a policy, mocks metrics, calls the Gemini decision engine, and triggers the on-chain swap mock transaction:

```bash
# Make sure you are in the root directory
node scripts/test-e2e.js
```

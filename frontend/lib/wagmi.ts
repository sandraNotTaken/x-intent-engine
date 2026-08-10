import { http, createConfig } from "wagmi";
import { defineChain } from "viem";

export const xLayerTestnet = defineChain({
  id: 1952,
  name: "X Layer Testnet",
  nativeCurrency: { name: "OKB", symbol: "OKB", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://testrpc.xlayer.tech"] },
  },
  blockExplorers: {
    default: { name: "OKX Explorer", url: "https://www.okx.com/explorer/xlayer-test" },
  },
});

export const config = createConfig({
  chains: [xLayerTestnet],
  transports: {
    [1952]: http(),
  },
});

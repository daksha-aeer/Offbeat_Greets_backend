// src/app/providers/WalletProvider.js
"use client";

import { WagmiProvider, createConfig } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ConnectKitProvider, getDefaultConfig } from "connectkit";
import { baseSepolia, polygonAmoy } from "@/config/chains"; // Import your custom chains

// Define the chains you want to support
const chains = [baseSepolia];

// Create the wagmi config
const config = createConfig(
  getDefaultConfig({
    // Required
    appName: "Offbeat Greets",
    walletConnectProjectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID,

    // Required
    chains,
  })
);

const queryClient = new QueryClient();

export function WalletProvider({ children }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <ConnectKitProvider>
          {children}
        </ConnectKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
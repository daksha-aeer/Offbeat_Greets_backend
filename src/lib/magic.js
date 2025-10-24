// src/lib/magic.js
import { Magic } from 'magic-sdk';

const createMagic = () => {
  return typeof window !== 'undefined' && new Magic(process.env.NEXT_PUBLIC_MAGIC_API_KEY, {
    network: {
      chainId: 84532, // baseSepolia testnet
      rpcUrl: process.env.NEXT_PUBLIC_ALCHEMY_BASE_URL
    }
  });
};

export const magic = createMagic();

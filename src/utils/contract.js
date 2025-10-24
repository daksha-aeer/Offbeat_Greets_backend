// src/utils/contract.js
import { ethers } from 'ethers';

const GIFT_ABI = [
  "function release(string calldata purchaseId, address payable to) external"
];

const GIFT_CONTRACT_ADDRESS = process.env.GIFT_CONTRACT_ADDRESS;

// ABI for the mint function
const CONTRACT_ABI = [
  "function safeMint(address to, string memory uri) public returns (uint256)",
  "function ownerOf(uint256 tokenId) public view returns (address)",
  "function tokenURI(uint256 tokenId) public view returns (string)"
];

//this is the contract address deployed on BASE SEPOLIA
const CONTRACT_ADDRESS = "0x403B06EE5A33ea8D01695D3be92cF7486b76D1A2";

// Metadata URIs for each NFT ID
const NFT_METADATA = {
  1: "https://lavender-rare-trout-340.mypinata.cloud/ipfs/bafkreic5et7sxg7s5qw5qlq3mfnctph4i6jp26i3ujo3th64e2sjnitw54", // Pepe Card
  2: "https://lavender-rare-trout-340.mypinata.cloud/ipfs/bafkreifk2fywmpiak7xm7qbmjngocioof3vm6xsnrsgteumi7jwjum3h2u", // Cheers Card
  3: "https://lavender-rare-trout-340.mypinata.cloud/ipfs/bafkreigrxie7oi7vi5lvpd3k6jz2ankjmfsaambisaxbau237ielql6jvi"  // Hodldays Card
};

export async function mintNFT(recipientAddress, nftId) {
  try {
    console.log(`Starting NFT mint process for ID ${nftId} to ${recipientAddress}`);

    // Get the metadata URI for the specified NFT ID
    const metadataUri = NFT_METADATA[nftId];
    if (!metadataUri) {
      throw new Error(`No metadata URI found for NFT ID ${nftId}`);
    }

    // Initialize provider and signer
    const rpcUrl = process.env.NEXT_PUBLIC_ALCHEMY_BASE_URL
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const privateKey = process.env.PRIVATE_KEY;
    const signer = new ethers.Wallet(privateKey, provider);

    // Initialize contract
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

    console.log('Initiating mint transaction...');
    const tx = await contract.safeMint(recipientAddress, metadataUri);
    console.log('Waiting for transaction confirmation...');
    const receipt = await tx.wait();

    console.log('NFT minted successfully');
    return {
      success: true,
      transactionHash: receipt.hash,
      tokenId: receipt.logs[0].topics[3], // The token ID is typically in the Transfer event
      nftId: nftId
    };

  } catch (error) {
    console.error('Error minting NFT:', error);
    throw new Error(`Failed to mint NFT: ${error.message}`);
  }
}

export async function releaseGiftETH(purchaseId, recipientAddress) {
  try {
    console.log(`Releasing gift for ${purchaseId} to ${recipientAddress}`);

    const rpcUrl = process.env.NEXT_PUBLIC_ALCHEMY_BASE_URL;
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const privateKey = process.env.PRIVATE_KEY;
    const signer = new ethers.Wallet(privateKey, provider);

    const contract = new ethers.Contract(GIFT_CONTRACT_ADDRESS, GIFT_ABI, signer);

    const tx = await contract.release(purchaseId, recipientAddress);
    const receipt = await tx.wait();

    console.log('Gift released successfully');
    return {
      success: true,
      transactionHash: receipt.hash
    };
  } catch (error) {
    console.error('Error releasing gift:', error);
    throw new Error(`Failed to release gift: ${error.message}`);
  }
}

// Optional: Function to verify NFT ownership
export async function verifyNFTOwnership(address, tokenId) {
  try {
    const rpcUrl = process.env.NEXT_PUBLIC_ALCHEMY_BASE_URL;
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
    
    const owner = await contract.ownerOf(tokenId);
    return owner.toLowerCase() === address.toLowerCase();
  } catch (error) {
    console.error('Error verifying NFT ownership:', error);
    return false;
  }
}
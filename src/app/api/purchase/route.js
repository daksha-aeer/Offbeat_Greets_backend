// src/app/api/purchase/route.js
import clientPromise from '@/utils/mongodb';
import { customAlphabet } from 'nanoid';
import { headers } from 'next/headers';
import { ethers } from 'ethers';
import { Interface } from 'ethers'; 

const generateToken = customAlphabet('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', 10);

export async function POST(req) {
  try {
    // Log the incoming request
    console.log('Received purchase request');
    
    const data = await req.json();
    console.log('Request data:', data);

    const { senderAddress, receiverEmail, note, sender, nftId, txHash, uniqueToken, giftTxHash, giftAmount } = data;


    // Validate the input with detailed errors
    if (!senderAddress) {
      return new Response(
        JSON.stringify({ message: "Sender address is required" }), 
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
    
    if (!receiverEmail) {
      return new Response(
        JSON.stringify({ message: "Receiver email is required" }), 
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
    
    if (!nftId) {
      return new Response(
        JSON.stringify({ message: "NFT ID is required" }), 
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    if (!uniqueToken) {
      return new Response(
        JSON.stringify({ message: "Unique token is required" }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Require on-chain payment proof
    if (!txHash) {
      return new Response(
        JSON.stringify({ message: "Payment transaction hash (txHash) is required" }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    if (parseFloat(giftAmount) > 0 && !giftTxHash) {
      return new Response(
        JSON.stringify({ message: "Gift transaction hash required when giftAmount > 0" }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Determine expected price per NFT ID (in MATIC)
    const priceMap = {
      1: '0.00012',
      2: '0.00012',
      3: '0.00012',
    };
    const expectedPriceEth = priceMap[nftId];
    if (!expectedPriceEth) {
      return new Response(
        JSON.stringify({ message: "Unknown NFT ID price" }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const rpcUrl = process.env.NEXT_PUBLIC_ALCHEMY_BASE_URL;
    const provider = new ethers.JsonRpcProvider(rpcUrl);

    try {
      const tx = await provider.getTransaction(txHash);
      if (!tx) {
        return new Response(
          JSON.stringify({ message: "Transaction not found on-chain" }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }

      // Wait for confirmation if not yet mined
      const receipt = await provider.waitForTransaction(txHash, 1, 60_000);
      if (!receipt || receipt.status !== 1) {
        return new Response(
          JSON.stringify({ message: "Transaction failed or not confirmed" }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }

      // Validate sender, receiver, and value
      const expectedReceiver = (process.env.PAYMENT_RECEIVER_ADDRESS || process.env.NEXT_PUBLIC_PAYMENT_RECEIVER_ADDRESS || '').toLowerCase();
      if (!expectedReceiver) {
        return new Response(
          JSON.stringify({ message: "Server payment receiver address not configured" }),
          { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const txFrom = (tx.from || '').toLowerCase();
      const txTo = (tx.to || '').toLowerCase();
      const expectedFrom = (senderAddress || '').toLowerCase();
      const expectedValueWei = ethers.parseEther(expectedPriceEth);

      if (txFrom !== expectedFrom) {
        return new Response(
          JSON.stringify({ message: "Transaction sender does not match connected wallet" }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (txTo !== expectedReceiver) {
        return new Response(
          JSON.stringify({ message: "Transaction was sent to an unexpected address" }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }

      if (tx.value < expectedValueWei) {
        return new Response(
          JSON.stringify({ message: "Insufficient payment amount" }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }

      if (giftTxHash) {
        const giftTx = await provider.getTransaction(giftTxHash);
        if (!giftTx) {
          return new Response(
            JSON.stringify({ message: "Gift transaction not found on-chain" }),
            { status: 400, headers: { 'Content-Type': 'application/json' } }
          );
        }

        const giftReceipt = await provider.waitForTransaction(giftTxHash, 1, 60_000);
        if (!giftReceipt || giftReceipt.status !== 1) {
          return new Response(
            JSON.stringify({ message: "Gift transaction failed or not confirmed" }),
            { status: 400, headers: { 'Content-Type': 'application/json' } }
          );
        }

        const giftContractAddr = (process.env.GIFT_CONTRACT_ADDRESS || '').toLowerCase();
        if (!giftContractAddr) {
          return new Response(
            JSON.stringify({ message: "Gift contract address not configured" }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
          );
        }

        if (giftTx.to.toLowerCase() !== giftContractAddr) {
          return new Response(
            JSON.stringify({ message: "Gift transaction sent to wrong address" }),
            { status: 400, headers: { 'Content-Type': 'application/json' } }
          );
        }

        const expectedGiftValue = ethers.parseEther(giftAmount);
        if (giftTx.value !== expectedGiftValue) {
          return new Response(
            JSON.stringify({ message: "Gift amount mismatch" }),
            { status: 400, headers: { 'Content-Type': 'application/json' } }
          );
        }

        // Verify calldata
        const iface = new Interface(["function deposit(string calldata purchaseId) external payable"]);
        const expectedData = iface.encodeFunctionData("deposit", [uniqueToken]);
        if (giftTx.data !== expectedData) {
          return new Response(
            JSON.stringify({ message: "Invalid gift transaction data" }),
            { status: 400, headers: { 'Content-Type': 'application/json' } }
          );
        }
      }
    } catch (verifyErr) {
      console.error('Payment verification error:', verifyErr);
      return new Response(
        JSON.stringify({ message: "Failed to verify payment transaction" }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Connect to MongoDB with error handling
    let client;
    try {
      client = await clientPromise;
      console.log('MongoDB connected successfully');
    } catch (dbError) {
      console.error('MongoDB connection error:', dbError);
      return new Response(
        JSON.stringify({ message: "Database connection failed" }), 
        { 
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    const db = client.db("offbeat-test");
    const collection = db.collection("purchases");

    const existing = await collection.findOne({ uniqueToken });
    if (existing) {
      return new Response(
        JSON.stringify({ message: "Unique token already in use" }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const claimUrl = `${process.env.NEXT_PUBLIC_APP_URL}/claim/${uniqueToken}`;

    // Insert purchase data with error handling
    try {
      const result = await collection.insertOne({
        senderAddress,
        receiverEmail,
        note,
        sender,
        nftId,
        uniqueToken,
        claimUrl,
        isNFTSent: false,
        createdAt: new Date(),
        claimedAt: null,
        recipientAddress: null,
        paymentTxHash: txHash,
        giftTxHash, // New
        giftAmount: giftAmount || "0", // New
        isGiftReleased: false // New
      });

      console.log('Purchase data saved:', result);

      return new Response(
        JSON.stringify({ 
          message: "Purchase data saved successfully", 
          result: result,
          claimUrl: claimUrl 
        }), 
        { 
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    } catch (dbError) {
      console.error('Database insert error:', dbError);
      return new Response(
        JSON.stringify({ message: "Failed to save purchase data" }), 
        { 
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

  } catch (error) {
    console.error("Error processing purchase:", error);
    return new Response(
      JSON.stringify({ message: error.message || "Failed to process purchase" }), 
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}
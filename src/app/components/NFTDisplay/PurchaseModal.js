"use client";
import { useAccount, useWalletClient } from "wagmi";
import { useState, useMemo } from "react";
import { parseEther } from "viem";
import { customAlphabet } from "nanoid";
import { ethers } from "ethers";

const generateToken = customAlphabet(
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
  10
);

export default function PurchaseModal({ nft, onClose }) {
  const { address: senderAddress } = useAccount();
  const { data: walletClient } = useWalletClient();
  const [receiverEmail, setReceiverEmail] = useState("");
  const [note, setNote] = useState("");
  const [sender, setSender] = useState("");
  const [giftAmount, setGiftAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const priceMap = useMemo(() => ({
    1: "0.00012",
    2: "0.00012",
    3: "0.00012",
  }), []);

  const paymentReceiver = process.env.NEXT_PUBLIC_PAYMENT_RECEIVER_ADDRESS;
  const giftContractAddress = process.env.NEXT_PUBLIC_GIFT_CONTRACT_ADDRESS;

  const handleConfirmPurchase = async () => {
    try {
      setLoading(true);
      setError("");
      console.log("Processing purchase for NFT:", nft.id);

      if (!paymentReceiver) {
        throw new Error("Payment receiver not configured on client");
      }
      if (!walletClient) {
        throw new Error("Wallet client not available");
      }

      const valueStr = priceMap[nft.id];
      if (!valueStr) {
        throw new Error("Unknown NFT price");
      }

      const uniqueToken = generateToken();
      let giftTxHash = null;

      if (giftAmount && parseFloat(giftAmount) > 0) {
        if (!giftContractAddress) {
          throw new Error("Gift contract address not configured");
        }

        const iface = new ethers.Interface([
          "function deposit(string calldata purchaseId) external payable",
        ]);
        const data = iface.encodeFunctionData("deposit", [uniqueToken]);

        giftTxHash = await walletClient.sendTransaction({
          to: giftContractAddress,
          value: parseEther(giftAmount),
          data,
          account: senderAddress,
        });
      }

      const txHash = await walletClient.sendTransaction({
        to: paymentReceiver,
        value: parseEther(valueStr),
        account: senderAddress,
      });

      const purchaseResponse = await fetch("/api/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderAddress,
          receiverEmail,
          note,
          sender,
          nftId: nft.id,
          txHash,
          uniqueToken,
          giftTxHash,
          giftAmount: giftAmount || "0",
        }),
      });

      if (!purchaseResponse.ok) {
        const errorData = await purchaseResponse.json();
        throw new Error(errorData.message || "Failed to save purchase data");
      }

      const purchaseData = await purchaseResponse.json();
      const { claimUrl } = purchaseData;

      const emailResponse = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          receiverEmail,
          claimUrl,
        }),
      });

      if (!emailResponse.ok) {
        const emailErrorData = await emailResponse.json();
        throw new Error(emailErrorData.message || "Failed to send confirmation email");
      }

      onClose();
    } catch (error) {
      console.error("Purchase failed:", error);
      setError(error.message || "Failed to complete purchase");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Confirm Purchase</h2>
        <div className="modal-nft-details">
          <h3>{nft.title}</h3>
          <p>{nft.description}</p>
          <p className="modal-price">Price: {nft.price}</p>
        </div>

        {error && (
          <div className="error-message text-red-500 mb-4">{error}</div>
        )}

        <div className="modal-actions space-y-2">
          <input
            type="email"
            placeholder="Receiver's Email"
            value={receiverEmail}
            onChange={(e) => setReceiverEmail(e.target.value)}
            className="email-input w-full p-2 border border-gray-300 rounded-md"
          />
          <input
            type="text"
            placeholder="From"
            value={sender}
            onChange={(e) => setSender(e.target.value)}
            className="sender-input w-full p-2 border border-gray-300 rounded-md"
          />
          <input
            type="text"
            placeholder="Note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="note-input w-full p-2 border border-gray-300 rounded-md"
          />
          <input
            type="number"
            step="0.0001"
            min="0"
            placeholder="Optional Gift ETH (e.g., 0.001)"
            value={giftAmount}
            onChange={(e) => setGiftAmount(e.target.value)}
            className="gift-input w-full p-2 border border-gray-300 rounded-md bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#08514A] focus:border-transparent"
          />
          <button
            className="cancel-button w-full p-2 border border-gray-300 rounded-md"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            className="confirm-button w-full p-2 bg-[#3b82f6] text-white rounded-md disabled:bg-gray-400"
            onClick={handleConfirmPurchase}
            disabled={loading || !receiverEmail}
          >
            {loading ? "Processing..." : "Confirm Purchase"}
          </button>
        </div>
      </div>
    </div>
  );
}
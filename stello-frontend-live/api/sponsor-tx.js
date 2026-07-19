// Vercel serverless function: /api/sponsor-tx
//
// Accepts a USER-SIGNED transaction XDR (built + signed on the frontend),
// wraps it in a Stellar fee-bump transaction paid for by the sponsor account,
// signs the fee-bump with the sponsor's secret key (kept server-side only),
// and submits it to the network. The user never pays a network fee.
//
// Required environment variable (set in Vercel dashboard, NOT in code):
//   SPONSOR_SECRET_KEY = S... (the sponsor/deployer account's secret key)

import * as StellarSdk from "@stellar/stellar-sdk";

const RPC_URL = "https://mainnet.sorobanrpc.com";
const NETWORK_PASSPHRASE = "Public Global Stellar Network ; September 2015";
const FEE_BUMP_MAX_FEE = "3000000"; // 0.3 XLM safety cap, paid entirely by the sponsor

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    const { TransactionBuilder, Keypair } = StellarSdk;
    const RpcModule = StellarSdk.rpc || StellarSdk.SorobanRpc;
    if (!TransactionBuilder || !Keypair || !RpcModule) {
      res.status(500).json({
        error: "SDK failed to load correctly",
        debug: { keys: Object.keys(StellarSdk || {}) }
      });
      return;
    }

    const { signedTxXdr } = req.body || {};
    if (!signedTxXdr) {
      res.status(400).json({ error: "Missing signedTxXdr in request body" });
      return;
    }

    const sponsorSecret = process.env.SPONSOR_SECRET_KEY;
    if (!sponsorSecret) {
      res.status(500).json({ error: "Sponsor account not configured on server" });
      return;
    }
    const sponsorKeypair = Keypair.fromSecret(sponsorSecret);

    const innerTx = TransactionBuilder.fromXDR(signedTxXdr, NETWORK_PASSPHRASE);

    const feeBumpTx = TransactionBuilder.buildFeeBumpTransaction(
      sponsorKeypair,
      FEE_BUMP_MAX_FEE,
      innerTx,
      NETWORK_PASSPHRASE
    );
    feeBumpTx.sign(sponsorKeypair);

    const server = new RpcModule.Server(RPC_URL);
    const sendResult = await server.sendTransaction(feeBumpTx);

    if (sendResult.status === "ERROR") {
      res.status(400).json({ error: "Submission failed", detail: sendResult });
      return;
    }

    let getResult = await server.getTransaction(sendResult.hash);
    let attempts = 0;
    while (getResult.status === "NOT_FOUND" && attempts < 15) {
      await new Promise((r) => setTimeout(r, 2000));
      getResult = await server.getTransaction(sendResult.hash);
      attempts++;
    }

    if (getResult.status === "SUCCESS") {
      res.status(200).json({ success: true, hash: sendResult.hash });
    } else {
      res.status(400).json({ error: "Transaction did not succeed", detail: getResult.status });
    }
  } catch (err) {
    console.error("sponsor-tx error:", err);
    res.status(500).json({ error: err.message || "Unknown server error" });
  }
}

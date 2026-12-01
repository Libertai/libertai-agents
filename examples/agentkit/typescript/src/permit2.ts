import type { AgentWallet } from "@libertai/agentkit-plugin";
import { BASE_USDC, DEFAULT_MAX_AMOUNT } from "@libertai/x402";
import { erc20Abi, maxUint256, type Address } from "viem";

// Canonical Permit2 deployment, same address on every chain
const PERMIT2: Address = "0x000000000022D473030F116dDEE9F6B43aC78BA3";

/**
 * LibertAI chat endpoints are paid with the x402 `upto` scheme, which settles through Permit2:
 * the wallet's USDC allowance to Permit2 must cover each payment, or every LLM call fails.
 */
export async function ensurePermit2Approval(wallet: AgentWallet): Promise<void> {
  const allowance = await wallet.publicClient.readContract({
    address: BASE_USDC,
    abi: erc20Abi,
    functionName: "allowance",
    args: [wallet.account.address, PERMIT2],
  });
  if (allowance >= DEFAULT_MAX_AMOUNT) return;

  console.log("Approving Permit2 to spend USDC, needed to pay for LLM calls...");
  const hash = await wallet.walletClient.writeContract({
    address: BASE_USDC,
    abi: erc20Abi,
    functionName: "approve",
    args: [PERMIT2, maxUint256],
  });
  const receipt = await wallet.publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== "success") throw new Error(`Permit2 approval reverted: ${hash}`);
  console.log(`Permit2 approved: ${hash}`);
}

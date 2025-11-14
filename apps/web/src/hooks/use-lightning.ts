"use client";

import { useLightning } from "@/components/lightning-provider";
import { useCallback, useState } from "react";
import { breezeSDK, LightningTransaction, LightningInvoice } from "@/lib/breeze-sdk";

export function useLightningWallet() {
  const lightning = useLightning();
  return {
    walletExists: lightning.walletExists,
    initialized: lightning.initialized,
    initializing: lightning.initializing,
    createWallet: lightning.createWallet,
    restoreWallet: lightning.restoreWallet,
    initializeSDK: lightning.initializeSDK,
    removeWallet: lightning.removeWallet,
    error: lightning.error,
  };
}

export function useLightningBalance() {
  const lightning = useLightning();
  return {
    balance: lightning.balance,
    loading: lightning.loading,
    refreshBalance: lightning.refreshBalance,
  };
}

export function useLightningTransactions() {
  const lightning = useLightning();
  return {
    transactions: lightning.transactions,
    loading: lightning.loading,
    refreshTransactions: lightning.refreshTransactions,
  };
}

export function useSendLightningPayment() {
  const lightning = useLightning();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendPayment = useCallback(async (invoice: string, amount?: number) => {
    if (!lightning.initialized) {
      throw new Error("Lightning wallet not initialized");
    }

    setSending(true);
    setError(null);
    try {
      const transaction = await breezeSDK.sendPayment(invoice, amount);
      await lightning.refreshBalance();
      await lightning.refreshTransactions();
      return transaction;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to send payment";
      setError(errorMsg);
      throw err;
    } finally {
      setSending(false);
    }
  }, [lightning]);

  return {
    sendPayment,
    sending,
    error,
  };
}

export function useReceiveLightningPayment() {
  const lightning = useLightning();
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createInvoice = useCallback(async (amount: number, description?: string, expiry?: number) => {
    if (!lightning.initialized) {
      throw new Error("Lightning wallet not initialized");
    }

    setGenerating(true);
    setError(null);
    try {
      const invoice = await breezeSDK.createInvoice(amount, description, expiry);
      // Poll for payment status
      setTimeout(() => {
        lightning.refreshBalance();
        lightning.refreshTransactions();
      }, 5000);
      return invoice;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to create invoice";
      setError(errorMsg);
      throw err;
    } finally {
      setGenerating(false);
    }
  }, [lightning]);

  return {
    createInvoice,
    generating,
    error,
  };
}
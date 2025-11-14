"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { breezeSDK, LightningBalance, LightningTransaction } from "@/lib/breeze-sdk";

// Ensure this only runs on client
const isClient = typeof window !== "undefined";

interface LightningContextType {
  walletExists: boolean;
  initialized: boolean;
  initializing: boolean;
  balance: LightningBalance | null;
  transactions: LightningTransaction[];
  loading: boolean;
  error: string | null;
  createWallet: (mnemonic: string) => Promise<void>;
  restoreWallet: (mnemonic: string) => Promise<void>;
  initializeSDK: () => Promise<void>;
  refreshBalance: () => Promise<void>;
  refreshTransactions: () => Promise<void>;
  removeWallet: () => void;
}

const LightningContext = createContext<LightningContextType | undefined>(undefined);

export function LightningProvider({ children }: { children: React.ReactNode }) {
  const [walletExists, setWalletExists] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [balance, setBalance] = useState<LightningBalance | null>(null);
  const [transactions, setTransactions] = useState<LightningTransaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  // Ensure we're mounted (client-side only)
  useEffect(() => {
    setMounted(true);
  }, []);

  // Refresh balance
  const refreshBalance = useCallback(async () => {
    if (!initialized || typeof window === "undefined") return;
    try {
      const bal = await breezeSDK.getBalance();
      setBalance(bal);
    } catch (err) {
      console.error("Failed to refresh balance:", err);
    }
  }, [initialized]);

  // Refresh transactions
  const refreshTransactions = useCallback(async () => {
    if (!initialized || typeof window === "undefined") return;
    try {
      const txs = await breezeSDK.getTransactions(50);
      setTransactions(txs);
    } catch (err) {
      console.error("Failed to refresh transactions:", err);
    }
  }, [initialized]);

  // Initialize SDK
  const initializeSDK = useCallback(async () => {
    // Only run on client
    if (typeof window === "undefined") return;
    
    setInitializing(true);
    setError(null);
    try {
      const mnemonic = breezeSDK.getWallet();
      if (!mnemonic) {
        throw new Error("No wallet mnemonic found");
      }
      await breezeSDK.initialize(mnemonic);
      setInitialized(true);
      setWalletExists(true);
      // Refresh after initialization - use setTimeout to ensure state is updated
      setTimeout(() => {
        refreshBalance();
        refreshTransactions();
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to initialize");
      console.error("SDK initialization error:", err);
    } finally {
      setInitializing(false);
    }
  }, [refreshBalance, refreshTransactions]);

  // Check if wallet exists on mount (only in browser)
  useEffect(() => {
    // Skip during SSR/build - only run after mount
    if (!mounted || typeof window === "undefined") return;
    
    const exists = breezeSDK.walletExists();
    setWalletExists(exists);
    if (exists) {
      const initStatus = localStorage.getItem("lightning_wallet_initialized") === "true";
      setInitialized(initStatus);
      if (initStatus) {
        initializeSDK();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, initializeSDK]);

  // Create new wallet
  const createWallet = useCallback(async (mnemonic: string) => {
    setLoading(true);
    setError(null);
    try {
      await breezeSDK.initialize(mnemonic);
      setInitialized(true);
      setWalletExists(true);
      // Refresh balance after wallet creation
      setTimeout(() => {
        refreshBalance();
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create wallet");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [refreshBalance]);

  // Restore wallet
  const restoreWallet = useCallback(async (mnemonic: string) => {
    setLoading(true);
    setError(null);
    try {
      if (!breezeSDK.validateMnemonic(mnemonic)) {
        throw new Error("Invalid mnemonic phrase");
      }
      await breezeSDK.initialize(mnemonic);
      setInitialized(true);
      setWalletExists(true);
      // Refresh after wallet restoration
      setTimeout(() => {
        refreshBalance();
        refreshTransactions();
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to restore wallet");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [refreshBalance, refreshTransactions]);

  // Remove wallet
  const removeWallet = useCallback(async () => {
    await breezeSDK.disconnect();
    breezeSDK.removeWallet();
    setWalletExists(false);
    setInitialized(false);
    setBalance(null);
    setTransactions([]);
  }, []);

  // Poll for balance and transactions updates
  useEffect(() => {
    if (!initialized) return;

    const interval = setInterval(() => {
      refreshBalance();
      refreshTransactions();
    }, 30000); // Poll every 30 seconds

    return () => clearInterval(interval);
  }, [initialized, refreshBalance, refreshTransactions]);

  return (
    <LightningContext.Provider
      value={{
        walletExists,
        initialized,
        initializing,
        balance,
        transactions,
        loading,
        error,
        createWallet,
        restoreWallet,
        initializeSDK,
        refreshBalance,
        refreshTransactions,
        removeWallet,
      }}
    >
      {children}
    </LightningContext.Provider>
  );
}

export function useLightning() {
  const context = useContext(LightningContext);
  if (context === undefined) {
    throw new Error("useLightning must be used within a LightningProvider");
  }
  return context;
}
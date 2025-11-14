"use client";

import * as bip39 from "bip39";
import initBreezSDK, {
  BreezSdk,
  Config,
  defaultConfig,
  connect,
  Network,
  GetInfoRequest,
  GetInfoResponse,
  ListPaymentsRequest,
  ListPaymentsResponse,
  Payment,
  SendPaymentRequest,
  SendPaymentResponse,
  ReceivePaymentRequest,
  ReceivePaymentResponse,
  initLogging,
  LogEntry,
  PaymentType,
} from "@breeztech/breez-sdk-spark";

// Web Logger implementation
class WebLogger {
  log = (logEntry: LogEntry) => {
    console.log(`[${logEntry.level}]: ${logEntry.line}`);
  };
}

// Initialize SDK and logging (call once on app startup)
let sdkInitialized = false;
async function initializeSDK() {
  // Only initialize in browser environment (WASM can't run during SSR/build)
  if (typeof window === "undefined") {
    throw new Error("SDK can only be initialized in browser environment");
  }
  if (sdkInitialized) return;
  await initBreezSDK();
  const logger = new WebLogger();
  await initLogging(logger, null);
  sdkInitialized = true;
}

// Types
export interface LightningBalance {
  total: number; // sats
  available: number; // sats
  reserve?: number; // sats
}

export interface LightningTransaction {
  id: string;
  type: "sent" | "received";
  amount: number; // sats
  fee?: number; // sats
  status: "pending" | "completed" | "failed";
  timestamp: number;
  description?: string;
  invoice?: string;
  paymentHash?: string;
}

export interface LightningInvoice {
  bolt11: string;
  amount: number; // sats
  description?: string;
  expiresAt: number;
  paymentHash: string;
}

// Breeze SDK Service
class BreezeSDK {
  private apiKey: string;
  private sdk: BreezSdk | null = null;
  private config: Config | null = null;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_BREEZ_API_KEY || "";
  }

  // Generate mnemonic for new wallet
  generateMnemonic(): string {
    return bip39.generateMnemonic();
  }

  // Validate mnemonic
  validateMnemonic(mnemonic: string): boolean {
    return bip39.validateMnemonic(mnemonic);
  }

  // Check if wallet exists in localStorage
  walletExists(): boolean {
    if (typeof window === "undefined") return false;
    return !!localStorage.getItem("lightning_wallet_mnemonic");
  }

  // Save wallet mnemonic (encrypted in production)
  saveWallet(mnemonic: string): void {
    if (typeof window === "undefined") return;
    // In production, encrypt this before storing
    localStorage.setItem("lightning_wallet_mnemonic", mnemonic);
    localStorage.setItem("lightning_wallet_initialized", "true");
  }

  // Get wallet mnemonic
  getWallet(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("lightning_wallet_mnemonic");
  }

  // Remove wallet
  removeWallet(): void {
    if (typeof window === "undefined") return;
    if (this.sdk) {
      this.disconnect();
    }
    localStorage.removeItem("lightning_wallet_mnemonic");
    localStorage.removeItem("lightning_wallet_initialized");
    localStorage.removeItem("lightning_node_id");
  }

  // Initialize SDK (connect)
  async initialize(mnemonic: string): Promise<void> {
    // Only initialize in browser environment
    if (typeof window === "undefined") {
      throw new Error("SDK can only be initialized in browser environment");
    }
    
    try {
      // Initialize SDK if not done
      await initializeSDK();

      // Disconnect existing SDK if any
      if (this.sdk) {
        await this.disconnect();
      }

      // Validate mnemonic
      if (!this.validateMnemonic(mnemonic)) {
        throw new Error("Invalid mnemonic phrase");
      }

      // Create config - Network is "mainnet" | "regtest"
      const networkEnv = (process.env.NEXT_PUBLIC_BREEZ_NETWORK || "mainnet").toLowerCase();
      const network: Network = networkEnv === "regtest" ? "regtest" : "mainnet";
      this.config = defaultConfig(network);
      
      // Set API key if provided
      if (this.apiKey) {
        this.config.apiKey = this.apiKey;
      }

      // Connect - Spark SDK uses seed format
      this.sdk = await connect({
        config: this.config,
        seed: { type: "mnemonic", mnemonic },
        storageDir: "spark-wallet-example",
      });

      // Save wallet
      this.saveWallet(mnemonic);

      // Store node info if available
      try {
        const walletInfo = await this.getWalletInfo();
        if (walletInfo && typeof window !== "undefined") {
          // GetInfoResponse doesn't have id field - store something else if needed
          const nodeId = (walletInfo as any).id || (walletInfo as any).nodeId || "";
          if (nodeId) {
            localStorage.setItem("lightning_node_id", nodeId);
          }
        }
      } catch (err) {
        console.warn("Could not get wallet info:", err);
      }
    } catch (error) {
      console.error("Failed to initialize Breeze SDK:", error);
      throw error;
    }
  }

  // Disconnect SDK
  async disconnect(): Promise<void> {
    if (this.sdk) {
      try {
        await this.sdk.disconnect();
      } catch (err) {
        console.error("Error disconnecting SDK:", err);
      }
      this.sdk = null;
    }
  }

  // Check if SDK is connected
  isConnected(): boolean {
    return this.sdk !== null;
  }

  // Get SDK instance (for direct access if needed)
  getSDK(): BreezSdk | null {
    return this.sdk;
  }

  // Get wallet info (equivalent to nodeInfo in Liquid SDK)
  async getWalletInfo(): Promise<GetInfoResponse | null> {
    if (!this.sdk) {
      throw new Error("SDK not initialized");
    }

    try {
      const request: GetInfoRequest = {};
      return await this.sdk.getInfo(request);
    } catch (error) {
      console.error("Failed to get wallet info:", error);
      throw error;
    }
  }

  // Get balance
  async getBalance(): Promise<LightningBalance> {
    if (!this.sdk) {
      throw new Error("SDK not initialized");
    }

    try {
      const walletInfo = await this.getWalletInfo();
      
      if (!walletInfo) {
        throw new Error("Could not retrieve wallet info");
      }

      // GetInfoResponse has balanceSats and tokenBalances
      const balanceSats = walletInfo.balanceSats || 0;

      return {
        total: balanceSats,
        available: balanceSats, // For now, same as total
        reserve: 0,
      };
    } catch (error) {
      console.error("Failed to get balance:", error);
      throw error;
    }
  }

  // Send payment
  async sendPayment(invoice: string, amount?: number): Promise<LightningTransaction> {
    if (!this.sdk) {
      throw new Error("SDK not initialized");
    }

    try {
      // Spark SDK requires prepareSendPayment first, then sendPayment
      const prepareRequest = {
        paymentRequest: invoice,
        amount: amount ? BigInt(amount) : undefined,
        tokenIdentifier: undefined,
      };

      const prepareResponse = await this.sdk.prepareSendPayment(prepareRequest);

      // Now send the payment
      const sendRequest: SendPaymentRequest = {
        prepareResponse,
        options: undefined,
      };

      const sendResponse: SendPaymentResponse = await this.sdk.sendPayment(sendRequest);

      // Get the payment from the response
      const payment = sendResponse.payment;

      // Convert PaymentStatus to our status format
      // PaymentStatus in Spark SDK is an enum/union type
      let status: "pending" | "completed" | "failed" = "pending";
      if (payment.status) {
        const statusStr = String(payment.status).toLowerCase();
        if (statusStr === "completed" || statusStr === "complete") {
          status = "completed";
        } else if (statusStr === "failed" || statusStr === "fail") {
          status = "failed";
        } else {
          status = "pending";
        }
      }

      // Extract invoice from payment details
      const invoiceFromDetails = payment.details?.type === "lightning" 
        ? payment.details.invoice 
        : payment.details?.type === "spark"
        ? (payment.details as any).invoiceDetails?.invoice
        : invoice;

      const transaction: LightningTransaction = {
        id: payment.id || `tx_${Date.now()}`,
        type: "sent",
        amount: Number(payment.amount),
        fee: Number(payment.fees),
        status,
        timestamp: payment.timestamp || Date.now(),
        invoice: invoiceFromDetails,
        paymentHash: payment.details?.type === "lightning" ? payment.details.paymentHash : undefined,
      };

      return transaction;
    } catch (error) {
      console.error("Failed to send payment:", error);
      throw error;
    }
  }

  // Create invoice
  async createInvoice(amount: number, description?: string, expiry?: number): Promise<LightningInvoice> {
    if (!this.sdk) {
      throw new Error("SDK not initialized");
    }

    try {
      // Spark SDK uses ReceivePaymentRequest with paymentMethod
      const request: ReceivePaymentRequest = {
        paymentMethod: {
          type: "bolt11Invoice",
          description: description || "",
          amountSats: amount,
        },
      };

      const response: ReceivePaymentResponse = await this.sdk.receivePayment(request);

      // ReceivePaymentResponse has paymentRequest (the invoice) and fee
      const bolt11 = response.paymentRequest || "";

      return {
        bolt11,
        amount,
        description,
        expiresAt: expiry || Date.now() + 3600000, // 1 hour default
        paymentHash: "", // Will be available after payment is received
      };
    } catch (error) {
      console.error("Failed to create invoice:", error);
      throw error;
    }
  }

  // Get transactions/payments
  async getTransactions(limit: number = 50): Promise<LightningTransaction[]> {
    if (!this.sdk) {
      throw new Error("SDK not initialized");
    }

    try {
      const request: ListPaymentsRequest = {
        offset: 0,
        limit,
      };

      const response: ListPaymentsResponse = await this.sdk.listPayments(request);
      const payments: Payment[] = response.payments || [];

      // Convert to our transaction format
      return payments.map((payment, index) => {
        // Convert PaymentStatus to our status format
        let status: "pending" | "completed" | "failed" = "pending";
        if (payment.status) {
          const statusStr = String(payment.status).toLowerCase();
          if (statusStr === "completed" || statusStr === "complete") {
            status = "completed";
          } else if (statusStr === "failed" || statusStr === "fail") {
            status = "failed";
          } else {
            status = "pending";
          }
        }

        // PaymentType is "send" | "receive"
        const type = payment.paymentType === "send" ? "sent" : "received";

        // Payment uses bigint for amount and fees
        const amountSat = Number(payment.amount);
        const feeSat = Number(payment.fees);

        // Extract invoice from details if available
        const invoice = payment.details?.type === "lightning" 
          ? payment.details.invoice 
          : payment.details?.type === "spark" 
          ? (payment.details as any).invoiceDetails?.invoice
          : undefined;

        const paymentHash = payment.details?.type === "lightning"
          ? payment.details.paymentHash
          : undefined;

        return {
          id: payment.id || `tx_${Date.now()}_${index}`,
          type,
          amount: amountSat,
          fee: feeSat,
          status,
          timestamp: payment.timestamp || Date.now(),
          description: payment.details?.type === "lightning" ? payment.details.description : undefined,
          invoice,
          paymentHash,
        };
      });
    } catch (error) {
      console.error("Failed to get transactions:", error);
      throw error;
    }
  }

  // Decode invoice
  async decodeInvoice(invoice: string): Promise<{ amount: number; description?: string; expiry?: number }> {
    if (!this.sdk) {
      throw new Error("SDK not initialized");
    }

    try {
      // Parse the invoice using parse method
      const parsed = await this.sdk.parse(invoice);
      
      // Extract decoded info from parsed input
      let decoded: any = {};
      if (parsed.type === "bolt11Invoice") {
        decoded = {
          amountMsat: parsed.amountMsat || 0,
          description: parsed.description || undefined,
          expiry: parsed.expiry || undefined,
        };
      } else if (parsed.type === "sparkInvoice") {
        decoded = {
          amountMsat: parsed.amount ? Number(parsed.amount) * 1000 : 0,
          description: parsed.description || undefined,
          expiry: parsed.expiryTime || undefined,
        };
      }
      
      return {
        amount: decoded.amountMsat ? Number(decoded.amountMsat) / 1000 : (decoded.amountSat || 0),
        description: decoded.description || undefined,
        expiry: decoded.expiry || undefined,
      };
    } catch (error) {
      console.error("Failed to decode invoice:", error);
      throw error;
    }
  }
}

// Export singleton instance
export const breezeSDK = new BreezeSDK();

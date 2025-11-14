"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useReceiveLightningPayment } from "@/hooks/use-lightning";
import { Download, Copy, Check, QrCode, RefreshCw } from "lucide-react";
import QRCode from "react-qr-code";
import { LightningInvoice } from "@/lib/breeze-sdk";
import { useLightning } from "@/components/lightning-provider";

export function LightningReceive() {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [invoice, setInvoice] = useState<LightningInvoice | null>(null);
  const [copied, setCopied] = useState(false);
  const { createInvoice, generating, error } = useReceiveLightningPayment();
  const { refreshTransactions, refreshBalance } = useLightning();

  const handleGenerate = async () => {
    const amountNum = parseInt(amount);
    if (!amountNum || amountNum <= 0) {
      return;
    }

    try {
      const inv = await createInvoice(amountNum, description || undefined);
      setInvoice(inv);
    } catch (err) {
      console.error("Failed to generate invoice:", err);
    }
  };

  const handleCopy = () => {
    if (invoice) {
      navigator.clipboard.writeText(invoice.bolt11);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadQR = () => {
    if (!invoice) return;
    // Create a canvas and draw the QR code
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    // Create an img element from the SVG
    const svgElement = document.querySelector('[data-qr-code]')?.closest('svg');
    if (!svgElement) {
      // Fallback: create QR code as image
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        canvas.width = 256;
        canvas.height = 256;
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        const pngFile = canvas.toDataURL("image/png");
        const downloadLink = document.createElement("a");
        downloadLink.download = `lightning-invoice-${invoice.paymentHash}.png`;
        downloadLink.href = pngFile;
        downloadLink.click();
      };
      navigator.clipboard.writeText(invoice.bolt11);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Poll for payment status
  useEffect(() => {
    if (!invoice) return;
    const interval = setInterval(() => {
      refreshBalance();
      refreshTransactions();
    }, 5000);
    return () => clearInterval(interval);
  }, [invoice, refreshBalance, refreshTransactions]);

  return (
    <div className="container max-w-2xl mx-auto p-4 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            Receive Lightning Payment
          </CardTitle>
          <CardDescription>
            Generate a Lightning invoice to receive payments
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!invoice ? (
            <>
              <div className="space-y-2">
                <label htmlFor="amount" className="text-sm font-medium">
                  Amount (sats)
                </label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="1000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="description" className="text-sm font-medium">
                  Description (optional)
                </label>
                <Input
                  id="description"
                  placeholder="Payment for services"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              {error && (
                <div className="text-sm text-destructive">{error}</div>
              )}
              <Button
                onClick={handleGenerate}
                disabled={!amount || generating}
                className="w-full"
                size="lg"
              >
                {generating ? "Generating..." : "Generate Invoice"}
              </Button>
            </>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-center p-4 bg-white rounded-lg">
                <QRCode
                  id="qr-code"
                  value={invoice.bolt11}
                  size={256}
                  level="M"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Input
                    value={invoice.bolt11}
                    readOnly
                    className="font-mono text-xs"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleCopy}
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={handleDownloadQR}
                    className="flex-1"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download QR
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setInvoice(null);
                      setAmount("");
                      setDescription("");
                    }}
                    className="flex-1"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    New Invoice
                  </Button>
                </div>
              </div>
              <div className="p-4 bg-muted/50 rounded-lg space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount:</span>
                  <span className="font-medium">{invoice.amount.toLocaleString()} sats</span>
                </div>
                {invoice.description && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Description:</span>
                    <span className="font-medium">{invoice.description}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Expires:</span>
                  <span className="font-medium">
                    {new Date(invoice.expiresAt).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
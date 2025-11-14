"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useSendLightningPayment } from "@/hooks/use-lightning";
import { breezeSDK } from "@/lib/breeze-sdk";
import { Send, AlertCircle, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { QrScannerDialog } from "@/components/qr-scanner-dialog";
import { QrCode } from "lucide-react";

export function LightningSend() {
  const [invoice, setInvoice] = useState("");
  const [decodedInfo, setDecodedInfo] = useState<{ amount: number; description?: string } | null>(null);
  const [decoding, setDecoding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { sendPayment, sending } = useSendLightningPayment();
  const [showScanner, setShowScanner] = useState(false);

  const handleScan = (data: string) => {
    handleInvoiceChange(data);
    setShowScanner(false);
  };
  const router = useRouter();

  const handleInvoiceChange = async (value: string) => {
    setInvoice(value);
    setError(null);
    setDecodedInfo(null);

    if (value.startsWith("lnbc") || value.startsWith("lntb") || value.startsWith("lnbcrt")) {
      setDecoding(true);
      try {
        const decoded = await breezeSDK.decodeInvoice(value);
        setDecodedInfo(decoded);
      } catch (err) {
        console.error("Failed to decode invoice:", err);
        setError("Invalid invoice format");
      } finally {
        setDecoding(false);
      }
    }
  };

  const handleSend = async () => {
    if (!invoice.trim()) {
      setError("Please enter a valid invoice");
      return;
    }

    try {
      setError(null);
      await sendPayment(invoice, decodedInfo?.amount);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send payment");
    }
  };

  return (
    <div className="container max-w-2xl mx-auto p-4 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Send className="h-5 w-5" />
            Send Lightning Payment
          </CardTitle>
          <CardDescription>
            Paste a Lightning invoice (BOLT11) to send a payment
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="invoice" className="text-sm font-medium">
              Invoice (BOLT11)
            </label>
            <div className="flex gap-2">
              <Input
                id="invoice"
                placeholder="lnbc..."
                value={invoice}
                onChange={(e) => handleInvoiceChange(e.target.value)}
                className="font-mono text-sm flex-1"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setShowScanner(true)}
                title="Scan QR Code"
              >
                <QrCode className="h-4 w-4" />
              </Button>
            </div>
            {decoding && (
              <p className="text-xs text-muted-foreground">Decoding invoice...</p>
            )}
          </div>

          {decodedInfo && (
            <Card className="bg-muted/50">
              <CardContent className="pt-4 space-y-2">
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="text-sm font-medium">Invoice Valid</span>
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount:</span>
                    <span className="font-medium">{decodedInfo.amount.toLocaleString()} sats</span>
                  </div>
                  {decodedInfo.description && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Description:</span>
                      <span className="font-medium">{decodedInfo.description}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {error && (
            <div className="flex items-center gap-2 text-destructive text-sm">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          )}

          <Button
            onClick={handleSend}
            disabled={!invoice.trim() || sending || !decodedInfo}
            className="w-full"
            size="lg"
          >
            {sending ? "Sending..." : "Send Payment"}
          </Button>
          <QrScannerDialog
            isOpen={showScanner}
            onClose={() => setShowScanner(false)}
            onScan={handleScan}
          />
        </CardContent>
      </Card>
    </div>
  );
}
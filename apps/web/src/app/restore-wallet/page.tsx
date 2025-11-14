"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLightningWallet } from "@/hooks/use-lightning";
import { RotateCcw, ArrowLeft, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function RestoreWalletPage() {
  const [mnemonic, setMnemonic] = useState("");
  const [restoring, setRestoring] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { restoreWallet } = useLightningWallet();
  const router = useRouter();

  const handleRestore = async () => {
    setError(null);
    const mnemonicTrimmed = mnemonic.trim().toLowerCase();
    
    if (!mnemonicTrimmed) {
      setError("Please enter your recovery phrase");
      return;
    }

    // Validate mnemonic format (12 or 24 words)
    const words = mnemonicTrimmed.split(/\s+/);
    if (words.length !== 12 && words.length !== 24) {
      setError("Recovery phrase must be 12 or 24 words");
      return;
    }

    setRestoring(true);
    try {
      await restoreWallet(words.join(" "));
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to restore wallet");
      setRestoring(false);
    }
  };

  return (
    <div className="container max-w-2xl mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RotateCcw className="h-5 w-5" />
            Restore Existing Wallet
          </CardTitle>
          <CardDescription>
            Enter your 12 or 24 word recovery phrase to restore your wallet
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="mnemonic" className="text-sm font-medium">
              Recovery Phrase
            </label>
            <textarea
              id="mnemonic"
              value={mnemonic}
              onChange={(e) => setMnemonic(e.target.value)}
              placeholder="Enter your 12 or 24 word recovery phrase..."
              className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
            <p className="text-xs text-muted-foreground">
              Enter all words separated by spaces
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          )}

          <Button
            onClick={handleRestore}
            disabled={!mnemonic.trim() || restoring}
            className="w-full"
            size="lg"
          >
            {restoring ? "Restoring Wallet..." : "Restore Wallet"}
          </Button>

          <Button asChild variant="ghost" className="w-full">
            <Link href="/welcome" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
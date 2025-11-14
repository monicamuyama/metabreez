"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLightningWallet } from "@/hooks/use-lightning";
import { breezeSDK } from "@/lib/breeze-sdk";
import { Wallet, Check, Copy, AlertTriangle, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function CreateWalletPage() {
  const [step, setStep] = useState<"generate" | "confirm">("generate");
  const [mnemonic, setMnemonic] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { createWallet } = useLightningWallet();
  const router = useRouter();

  const handleGenerate = () => {
    const generated = breezeSDK.generateMnemonic();
    setMnemonic(generated);
    setStep("confirm");
  };

  const handleCopy = () => {
    if (mnemonic) {
      navigator.clipboard.writeText(mnemonic);
    }
  };

  const handleCreate = async () => {
    if (!confirmed || !mnemonic) return;

    setCreating(true);
    setError(null);
    try {
      await createWallet(mnemonic);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create wallet");
      setCreating(false);
    }
  };

  if (step === "generate") {
    return (
      <div className="container max-w-2xl mx-auto p-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              Create New Wallet
            </CardTitle>
            <CardDescription>
              Generate a new recovery phrase for your Lightning wallet
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <p className="text-sm text-blue-700">
                Your recovery phrase is the key to your wallet. Write it down and keep it safe. Never share it with anyone.
              </p>
            </div>
            <Button onClick={handleGenerate} className="w-full" size="lg">
              Generate Recovery Phrase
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

  return (
    <div className="container max-w-2xl mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>Backup Your Recovery Phrase</CardTitle>
          <CardDescription>
            Write down these 12 words in the exact order shown. Keep them safe!
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {mnemonic && (
            <div className="p-4 bg-muted rounded-lg">
              <div className="grid grid-cols-3 gap-2 font-mono text-sm">
                {mnemonic.split(" ").map((word, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span className="text-muted-foreground text-xs w-6">{index + 1}.</span>
                    <span>{word}</span>
                  </div>
                ))}
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full mt-4"
                onClick={handleCopy}
              >
                <Copy className="h-4 w-4 mr-2" />
                Copy to Clipboard
              </Button>
            </div>
          )}

          <div className="flex items-start gap-2 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
            <div className="text-xs text-yellow-700 space-y-1">
              <p className="font-medium">Important Security Reminder:</p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Never share your recovery phrase with anyone</li>
                <li>Store it in a secure location</li>
                <li>If you lose it, you will lose access to your wallet</li>
              </ul>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="confirmed"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300"
            />
            <label htmlFor="confirmed" className="text-sm">
              I have written down my recovery phrase and stored it securely
            </label>
          </div>

          {error && (
            <div className="text-sm text-destructive">{error}</div>
          )}

          <Button
            onClick={handleCreate}
            disabled={!confirmed || creating}
            className="w-full"
            size="lg"
          >
            {creating ? "Creating Wallet..." : "Create Wallet"}
          </Button>

          <Button
            asChild
            variant="ghost"
            className="w-full"
            onClick={() => setStep("generate")}
          >
            <div className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back
            </div>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
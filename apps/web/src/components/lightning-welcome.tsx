"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap, Wallet, RotateCcw } from "lucide-react";

export function LightningWelcome() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="border-2">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Zap className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-3xl">Welcome to MetaBreeze, lightning payments for Minipay</CardTitle>
            <CardDescription className="text-base">
              Get started by creating a new Lightning wallet or restoring an existing one
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button asChild size="lg" className="w-full">
              <Link href="/create-wallet" className="flex items-center gap-2">
                <Wallet className="h-5 w-5" />
                Create New Wallet
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="w-full">
              <Link href="/restore-wallet" className="flex items-center gap-2">
                <RotateCcw className="h-5 w-5" />
                Restore Existing Wallet
              </Link>
            </Button>
            <p className="text-xs text-center text-muted-foreground mt-4">
              Your wallet keys are stored locally and encrypted. Keep your recovery phrase safe!
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
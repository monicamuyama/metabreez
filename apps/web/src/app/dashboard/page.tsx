"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LightningWalletInfo } from "@/components/lightning-wallet-info";
import { LightningTransactions } from "@/components/lightning-transactions";
import { Send, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { useLightning } from "@/components/lightning-provider";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const { walletExists, initialized, initializing } = useLightning();
  const router = useRouter();

  useEffect(() => {
    if (!initializing && !walletExists) {
      router.push("/welcome");
    }
  }, [walletExists, initializing, router]);

  if (initializing || !initialized) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-sm text-muted-foreground">Initializing wallet...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl mx-auto p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Dashboard</h1>
      </div>

      <LightningWalletInfo />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Button asChild size="lg" className="h-24 flex-col gap-2">
          <Link href="/send">
            <ArrowUpRight className="h-6 w-6" />
            <span>Send Payment</span>
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="h-24 flex-col gap-2">
          <Link href="/receive">
            <ArrowDownLeft className="h-6 w-6" />
            <span>Receive Payment</span>
          </Link>
        </Button>
      </div>

      <LightningTransactions />
    </div>
  );
}
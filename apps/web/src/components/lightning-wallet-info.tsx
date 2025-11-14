"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLightningBalance } from "@/hooks/use-lightning";
import { RefreshCw, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

function formatSats(sats: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(sats);
}

function formatBTC(sats: number): string {
  const btc = sats / 100000000;
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 8,
    maximumFractionDigits: 8,
  }).format(btc);
}

export function LightningWalletInfo() {
  const { balance, loading, refreshBalance } = useLightningBalance();

  if (loading || !balance) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Lightning Wallet</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
            <p className="text-sm text-muted-foreground mt-2">Loading balance...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-medium">Lightning Wallet</CardTitle>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => refreshBalance()}
          disabled={loading}
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between items-baseline">
            <span className="text-sm text-muted-foreground">Available Balance</span>
            <div className="text-right">
              <div className="text-2xl font-bold">{formatSats(balance.available)} sats</div>
              <div className="text-xs text-muted-foreground">
                {formatBTC(balance.available)} BTC
              </div>
            </div>
          </div>
          {balance.total !== balance.available && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total Balance</span>
              <span className="font-medium">{formatSats(balance.total)} sats</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 pt-2 border-t">
          <CheckCircle2 className="h-4 w-4 text-green-500" />
          <span className="text-sm text-muted-foreground">Connected</span>
        </div>
      </CardContent>
    </Card>
  );
}
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLightningTransactions } from "@/hooks/use-lightning";
import { ArrowUpRight, ArrowDownLeft, Clock, CheckCircle2, XCircle, RefreshCw } from "lucide-react";
import { LightningTransaction } from "@/lib/breeze-sdk";
import { Button } from "@/components/ui/button";

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleString();
}

function formatSats(sats: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(sats);
}

function getStatusIcon(status: LightningTransaction["status"]) {
  switch (status) {
    case "completed":
      return <CheckCircle2 className="h-4 w-4 text-green-500" />;
    case "failed":
      return <XCircle className="h-4 w-4 text-destructive" />;
    default:
      return <Clock className="h-4 w-4 text-yellow-500" />;
  }
}

export function LightningTransactions() {
  const { transactions, loading, refreshTransactions } = useLightningTransactions();

  if (loading && transactions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
            <p className="text-sm text-muted-foreground mt-2">Loading transactions...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (transactions.length === 0) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle>Transactions</CardTitle>
          <Button variant="ghost" size="icon" onClick={() => refreshTransactions()}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-sm">No transactions yet</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle>Transactions</CardTitle>
        <Button variant="ghost" size="icon" onClick={() => refreshTransactions()} disabled={loading}>
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div
                  className={`p-2 rounded-full ${
                    tx.type === "sent" ? "bg-destructive/10" : "bg-green-500/10"
                  }`}
                >
                  {tx.type === "sent" ? (
                    <ArrowUpRight className={`h-4 w-4 ${tx.type === "sent" ? "text-destructive" : ""}`} />
                  ) : (
                    <ArrowDownLeft className="h-4 w-4 text-green-500" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium capitalize">{tx.type}</span>
                    {getStatusIcon(tx.status)}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    {tx.description || "Lightning payment"}
                  </div>
                  <div className="text-xs text-muted-foreground">{formatDate(tx.timestamp)}</div>
                </div>
              </div>
              <div className="text-right">
                <div
                  className={`text-sm font-medium ${
                    tx.type === "sent" ? "text-destructive" : "text-green-500"
                  }`}
                >
                  {tx.type === "sent" ? "-" : "+"}
                  {formatSats(tx.amount)} sats
                </div>
                {tx.fee && tx.fee > 0 && (
                  <div className="text-xs text-muted-foreground">Fee: {formatSats(tx.fee)}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
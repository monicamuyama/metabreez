"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLightningWallet } from "@/hooks/use-lightning";
import { Settings, Trash2, Eye, AlertTriangle, Save, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { breezeSDK } from "@/lib/breeze-sdk";
import { getSettings, saveSettings, UserSettings } from "@/lib/settings";
import { Fee } from "@breeztech/breez-sdk-spark";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function LightningSettings() {
  const { removeWallet } = useLightningWallet();
  const [showMnemonic, setShowMnemonic] = useState(false);
  const [mnemonic, setMnemonic] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [feeType, setFeeType] = useState<"rate" | "fixed">("rate");
  const [feeRate, setFeeRate] = useState<string>("1");
  const [feeFixed, setFeeFixed] = useState<string>("0");
  const [syncInterval, setSyncInterval] = useState<string>("");
  const [lnurlDomain, setLnurlDomain] = useState<string>("");
  const [preferSpark, setPreferSpark] = useState<boolean>(false);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  // Load settings on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const loaded = getSettings();
    setSettings(loaded);
    setFeeType(loaded.depositMaxFee.type === "fixed" ? "fixed" : "rate");
    setFeeRate(loaded.depositMaxFee.type === "rate" ? String(loaded.depositMaxFee.satPerVbyte) : "1");
    setFeeFixed(loaded.depositMaxFee.type === "fixed" ? String(loaded.depositMaxFee.amount) : "0");
    setSyncInterval(loaded.syncIntervalSecs ? String(loaded.syncIntervalSecs) : "");
    setLnurlDomain(loaded.lnurlDomain || "");
    setPreferSpark(loaded.preferSparkOverLightning || false);
  }, []);

  const handleShowMnemonic = () => {
    const saved = breezeSDK.getWallet();
    if (saved) {
      setMnemonic(saved);
      setShowMnemonic(true);
    }
  };

  const handleDeleteWallet = async () => {
    if (!confirmingDelete) {
      setConfirmingDelete(true);
      return;
    }

    try {
      await removeWallet();
      router.push("/welcome");
    } catch (err) {
      console.error("Failed to remove wallet:", err);
      setConfirmingDelete(false);
    }
  };

  const handleSaveSettings = () => {
    if (typeof window === "undefined") return;
    
    setSaving(true);
    try {
      const depositMaxFee: Fee = feeType === "rate"
        ? { type: "rate", satPerVbyte: Number(feeRate) || 1 }
        : { type: "fixed", amount: Number(feeFixed) || 0 };

      const newSettings: UserSettings = {
        depositMaxFee,
        syncIntervalSecs: syncInterval ? Number(syncInterval) : undefined,
        lnurlDomain: lnurlDomain || undefined,
        preferSparkOverLightning: preferSpark || undefined,
      };

      saveSettings(newSettings);
      setSettings(newSettings);
      
      // Show success message briefly
      setTimeout(() => setSaving(false), 1000);
    } catch (err) {
      console.error("Failed to save settings:", err);
      setSaving(false);
    }
  };

  return (
    <div className="container max-w-2xl mx-auto p-4 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Settings
          </CardTitle>
          <CardDescription>Manage your Lightning wallet settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-6">
            {/* Wallet Settings */}
            <div>
              <h3 className="text-sm font-medium mb-3">Wallet</h3>
              <div className="space-y-2">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="w-full justify-start" onClick={handleShowMnemonic}>
                      <Eye className="h-4 w-4 mr-2" />
                      View Recovery Phrase
                    </Button>
                  </SheetTrigger>
                  <SheetContent>
                    <SheetHeader>
                      <SheetTitle>Recovery Phrase</SheetTitle>
                      <SheetDescription>
                        This is your wallet recovery phrase. Keep it safe and never share it with anyone.
                      </SheetDescription>
                    </SheetHeader>
                    <div className="mt-6 space-y-4">
                      {mnemonic && (
                        <div className="p-4 bg-muted rounded-lg">
                          <div className="grid grid-cols-3 gap-2 font-mono text-sm">
                            {mnemonic.split(" ").map((word, index) => (
                              <div key={index} className="flex items-center gap-2">
                                <span className="text-muted-foreground text-xs">{index + 1}.</span>
                                <span>{word}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="flex items-start gap-2 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                        <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                        <p className="text-xs text-yellow-700">
                          Anyone with access to this phrase can control your wallet. Store it securely and never share it online.
                        </p>
                      </div>
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
            </div>

            {/* App Settings */}
            <div className="pt-4 border-t">
              <h3 className="text-sm font-medium mb-3">App Settings</h3>
              <div className="space-y-4">
                {/* Deposit Max Fee */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Deposit Max Fee</label>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant={feeType === "rate" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFeeType("rate")}
                    >
                      Rate
                    </Button>
                    <Button
                      type="button"
                      variant={feeType === "fixed" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFeeType("fixed")}
                    >
                      Fixed
                    </Button>
                  </div>
                  {feeType === "rate" ? (
                    <div className="space-y-1">
                      <Input
                        type="number"
                        placeholder="1"
                        value={feeRate}
                        onChange={(e) => setFeeRate(e.target.value)}
                        min="1"
                      />
                      <p className="text-xs text-muted-foreground">sat/vbyte</p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <Input
                        type="number"
                        placeholder="0"
                        value={feeFixed}
                        onChange={(e) => setFeeFixed(e.target.value)}
                        min="0"
                      />
                      <p className="text-xs text-muted-foreground">sats</p>
                    </div>
                  )}
                </div>

                {/* Sync Interval */}
                <div className="space-y-2">
                  <label htmlFor="syncInterval" className="text-sm font-medium">
                    Sync Interval (seconds)
                  </label>
                  <Input
                    id="syncInterval"
                    type="number"
                    placeholder="30"
                    value={syncInterval}
                    onChange={(e) => setSyncInterval(e.target.value)}
                    min="5"
                  />
                  <p className="text-xs text-muted-foreground">
                    How often to refresh balance and transactions (leave empty for default)
                  </p>
                </div>

                {/* LNURL Domain */}
                <div className="space-y-2">
                  <label htmlFor="lnurlDomain" className="text-sm font-medium">
                    LNURL Domain
                  </label>
                  <Input
                    id="lnurlDomain"
                    type="text"
                    placeholder="example.com"
                    value={lnurlDomain}
                    onChange={(e) => setLnurlDomain(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Custom domain for LNURL addresses (optional)
                  </p>
                </div>

                {/* Preference */}
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="preferSpark"
                    checked={preferSpark}
                    onChange={(e) => setPreferSpark(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  <label htmlFor="preferSpark" className="text-sm font-medium cursor-pointer">
                    Prefer Spark over Lightning
                  </label>
                </div>

                {/* Save Button */}
                <Button
                  onClick={handleSaveSettings}
                  disabled={saving}
                  className="w-full"
                  size="lg"
                >
                  {saving ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Save Settings
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="pt-4 border-t">
              <h3 className="text-sm font-medium mb-2 text-destructive">Danger Zone</h3>
              <div className="space-y-2">
                <Button
                  variant="destructive"
                  className="w-full justify-start"
                  onClick={handleDeleteWallet}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  {confirmingDelete ? "Confirm Delete Wallet" : "Delete Wallet"}
                </Button>
                {confirmingDelete && (
                  <p className="text-xs text-muted-foreground">
                    This will permanently delete your wallet. Make sure you have your recovery phrase backed up.
                  </p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
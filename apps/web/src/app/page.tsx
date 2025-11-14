"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLightning } from "@/components/lightning-provider";

export default function Home() {
  const router = useRouter();
  const { walletExists, initialized, initializing } = useLightning();

  useEffect(() => {
    if (initializing) return;

    if (!walletExists) {
      router.push("/welcome");
    } else if (walletExists && initialized) {
      router.push("/dashboard");
    }
  }, [walletExists, initialized, initializing, router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        <p className="mt-4 text-sm text-muted-foreground">Loading...</p>
      </div>
    </div>
  );
}
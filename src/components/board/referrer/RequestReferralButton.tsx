"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, ArrowRight } from "lucide-react";

interface RequestReferralButtonProps {
  referrerId: string;
  hasSlots: boolean;
}

export function RequestReferralButton({
  referrerId,
  hasSlots,
}: RequestReferralButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleRequest = async () => {
    setIsLoading(true);

    try {
      const response = await fetch("/api/board/referrals/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referrerId }),
      });

      if (response.ok) {
        router.refresh();
      } else if (response.status === 401) {
        router.push(`/login?redirect=/board/referrals/${referrerId}`);
      }
    } catch (error) {
      console.error("Failed to request referral:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!hasSlots) {
    return (
      <div className="text-center">
        <p className="text-graphite/60 text-sm">
          This referrer is currently not accepting new requests.
        </p>
        <p className="text-graphite/40 text-xs mt-1">
          Check back next month when their quota resets.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <button
        onClick={handleRequest}
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-ink text-white text-sm font-semibold hover:bg-graphite transition-colors disabled:opacity-50"
      >
        <MessageSquare size={16} />
        {isLoading ? "Processing..." : "Request Referral"}
        <ArrowRight size={16} />
      </button>
      <p className="text-[10px] text-graphite/50 text-center font-mono uppercase tracking-widest">
        You'll be connected after the referrer accepts
      </p>
    </div>
  );
}

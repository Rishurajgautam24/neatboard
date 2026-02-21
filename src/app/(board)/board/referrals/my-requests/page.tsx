"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Send,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { SkeletonList } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/empty-state";

interface Request {
  id: string;
  status: string;
  paymentStatus: string;
  candidateMessage: string | null;
  createdAt: string;
  referrerProfile: {
    jobTitle: string;
    department: string | null;
    company: {
      name: string;
    };
    user: {
      name: string | null;
    };
  };
}

export default function MyRequestsPage() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const paymentStatus = searchParams.get("payment");

  useEffect(() => {
    fetch("/api/board/referrals/my-requests")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch requests");
        }
        return res.json();
      })
      .then((data) => {
        if (data.requests) {
          setRequests(data.requests);
        }
      })
      .catch(() => {
        setError("Failed to load your requests. Please try again.");
      })
      .finally(() => setLoading(false));
  }, []);

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "PENDING":
        return {
          icon: Clock,
          color: "text-yellow-600",
          bg: "bg-yellow-50",
          label: "Pending",
        };
      case "ACCEPTED":
        return {
          icon: CheckCircle,
          color: "text-green-600",
          bg: "bg-green-50",
          label: "Accepted",
        };
      case "DECLINED":
        return {
          icon: XCircle,
          color: "text-red-600",
          bg: "bg-red-50",
          label: "Declined",
        };
      case "REFERRED":
        return {
          icon: CheckCircle,
          color: "text-blue-600",
          bg: "bg-blue-50",
          label: "Referral Submitted",
        };
      case "COMPLETED":
        return {
          icon: CheckCircle,
          color: "text-green-600",
          bg: "bg-green-50",
          label: "Completed",
        };
      case "CANCELLED":
        return {
          icon: XCircle,
          color: "text-gray-600",
          bg: "bg-gray-50",
          label: "Cancelled",
        };
      default:
        return {
          icon: AlertCircle,
          color: "text-gray-600",
          bg: "bg-gray-50",
          label: status,
        };
    }
  };

  const getPaymentConfig = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return { color: "text-green-600", label: "Paid" };
      case "PENDING":
        return { color: "text-yellow-600", label: "Payment Pending" };
      case "FAILED":
        return { color: "text-red-600", label: "Payment Failed" };
      default:
        return { color: "text-gray-600", label: status };
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <div className="flex items-center gap-4 mb-2">
            <span className="label-mono">MY REFERRAL REQUESTS</span>
            <div className="flex-1 h-px bg-ash" />
          </div>
        </div>
        <SkeletonList count={2} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <div className="flex items-center gap-4 mb-2">
            <span className="label-mono">MY REFERRAL REQUESTS</span>
            <div className="flex-1 h-px bg-ash" />
          </div>
        </div>
        <ErrorState
          message={error}
          action={{
            label: "Try Again",
            onClick: () => window.location.reload(),
          }}
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-4 mb-2">
          <span className="label-mono">MY REFERRAL REQUESTS</span>
          <div className="flex-1 h-px bg-ash" />
        </div>
        <p className="text-graphite">
          Track the status of your referral requests.
        </p>
      </div>

      {paymentStatus === "success" && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-700 text-sm">
          Payment successful! Your request is now pending review.
        </div>
      )}

      {paymentStatus === "cancelled" && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 text-yellow-700 text-sm">
          Payment was cancelled. You can try again from the referrer page.
        </div>
      )}

      {requests.length === 0 ? (
        <EmptyState
          icon={Send}
          title="No Referral Requests"
          description="You haven't made any referral requests yet. Browse referrers to get started."
          action={{ label: "Browse Referrers", href: "/board/referrals" }}
        />
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const status = getStatusConfig(req.status);
            const payment = getPaymentConfig(req.paymentStatus);
            const StatusIcon = status.icon;

            return (
              <div key={req.id} className={`border p-4 ${status.bg}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Building2 size={16} className="text-graphite" />
                      <span className="font-display font-bold text-ink">
                        {req.referrerProfile.company.name}
                      </span>
                    </div>
                    <p className="text-sm text-graphite">
                      {req.referrerProfile.jobTitle}
                      {req.referrerProfile.department && (
                        <> &middot; {req.referrerProfile.department}</>
                      )}
                    </p>
                    {req.candidateMessage && (
                      <p className="text-sm text-graphite mt-2 italic">
                        &quot;{req.candidateMessage}&quot;
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <div className={`flex items-center gap-1 ${status.color}`}>
                      <StatusIcon size={16} />
                      <span className="text-sm font-semibold">
                        {status.label}
                      </span>
                    </div>
                    <div className={`text-xs ${payment.color} mt-1`}>
                      {payment.label}
                    </div>
                  </div>
                </div>
                <div className="text-xs text-graphite mt-3">
                  Requested {new Date(req.createdAt).toLocaleDateString()}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

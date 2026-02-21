"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  Clock,
  CheckCircle,
  XCircle,
  Mail,
  Check,
  Ban,
  Phone,
  Send,
  AlertCircle,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { SkeletonList } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/empty-state";

interface Request {
  id: string;
  status: string;
  candidateMessage: string | null;
  createdAt: string;
  candidate: {
    id: string;
    name: string | null;
    email: string;
  };
}

export default function ReferrerDashboardPage() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const errorParam = searchParams.get("error");
    if (errorParam === "profile_required") {
      setError("You need to create a referrer profile first.");
    }
  }, [searchParams]);

  useEffect(() => {
    if (error) return;

    fetch("/api/board/referrer/requests")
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
        setError("Failed to load requests. Please try again.");
      })
      .finally(() => setLoading(false));
  }, [error]);

  const handleAction = async (
    requestId: string,
    action: "accept" | "decline",
  ) => {
    try {
      const res = await fetch(`/api/board/referrer/requests/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, action }),
      });

      if (res.ok) {
        setRequests((prev) =>
          prev.map((req) =>
            req.id === requestId
              ? {
                  ...req,
                  status: action === "accept" ? "ACCEPTED" : "DECLINED",
                }
              : req,
          ),
        );
      }
    } catch (error) {
      console.error("Error updating request:", error);
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "PENDING":
        return {
          color: "text-yellow-600",
          bg: "bg-yellow-50",
          label: "Pending",
        };
      case "ACCEPTED":
        return {
          color: "text-green-600",
          bg: "bg-green-50",
          label: "Accepted",
        };
      case "DECLINED":
        return { color: "text-red-600", bg: "bg-red-50", label: "Declined" };
      default:
        return { color: "text-gray-600", bg: "bg-gray-50", label: status };
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <div className="flex items-center gap-4 mb-2">
            <span className="label-mono">REFERRER DASHBOARD</span>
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
            <span className="label-mono">REFERRER DASHBOARD</span>
            <div className="flex-1 h-px bg-ash" />
          </div>
        </div>
        <ErrorState
          message={error}
          action={{
            label: error.includes("profile") ? "Create Profile" : "Try Again",
            onClick: () =>
              error.includes("profile")
                ? router.push("/board/referrer")
                : window.location.reload(),
          }}
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-4 mb-2">
          <span className="label-mono">REFERRER DASHBOARD</span>
          <div className="flex-1 h-px bg-ash" />
        </div>
        <p className="text-graphite">
          Manage incoming referral requests from candidates.
        </p>
      </div>

      <div className="bg-white border border-ash p-4">
        <h3 className="font-display font-bold text-ink mb-3">
          Incoming Requests (
          {requests.filter((r) => r.status === "PENDING").length})
        </h3>

        {requests.length === 0 ? (
          <EmptyState
            icon={Mail}
            title="No Requests Yet"
            description="When candidates request referrals from you, they'll appear here."
          />
        ) : (
          <div className="space-y-4">
            {requests.map((req) => {
              const status = getStatusConfig(req.status);
              const isPending = req.status === "PENDING";
              const isAccepted = req.status === "ACCEPTED";

              return (
                <div key={req.id} className={`border p-4 ${status.bg}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-ink">
                          {req.candidate.name || "Anonymous Candidate"}
                        </span>
                        <span className={`text-xs ${status.color}`}>
                          {status.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-graphite mt-1">
                        <Mail size={14} />
                        <span>{req.candidate.email}</span>
                      </div>
                      {req.candidateMessage && (
                        <p className="text-sm text-graphite mt-2 italic">
                          &quot;{req.candidateMessage}&quot;
                        </p>
                      )}
                    </div>
                  </div>

                  {isPending && (
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => handleAction(req.id, "accept")}
                        className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white text-sm hover:bg-green-700 transition-colors"
                      >
                        <Check size={14} />
                        Accept
                      </button>
                      <button
                        onClick={() => handleAction(req.id, "decline")}
                        className="flex items-center gap-1 px-3 py-1.5 border border-ash text-graphite text-sm hover:bg-ash transition-colors"
                      >
                        <Ban size={14} />
                        Decline
                      </button>
                    </div>
                  )}

                  {isAccepted && (
                    <div className="mt-3 p-3 bg-white border border-ash/50">
                      <p className="text-xs label-mono text-graphite mb-2">
                        CANDIDATE CONTACT
                      </p>
                      <div className="flex items-center gap-4 text-sm">
                        <a
                          href={`mailto:${req.candidate.email}`}
                          className="flex items-center gap-1 text-ink hover:underline"
                        >
                          <Mail size={14} />
                          {req.candidate.email}
                        </a>
                      </div>
                      <p className="text-xs text-graphite mt-2">
                        Reach out to the candidate to guide them through the
                        application process.
                      </p>
                    </div>
                  )}

                  <div className="text-xs text-graphite mt-3">
                    Received {new Date(req.createdAt).toLocaleDateString()}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

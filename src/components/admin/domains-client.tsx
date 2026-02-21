"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  Plus,
  Trash2,
  Globe,
  CheckCircle,
  XCircle,
} from "lucide-react";

interface Domain {
  id: string;
  domain: string;
  label: string | null;
  isActive: boolean;
  createdAt: Date;
}

interface DomainsClientProps {
  initialDomains: Domain[];
}

export function DomainsClient({ initialDomains }: DomainsClientProps) {
  const router = useRouter();
  const [domains, setDomains] = useState<Domain[]>(initialDomains);
  const [newDomain, setNewDomain] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [loading, setLoading] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDomain.trim()) return;

    const domainRegex =
      /^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?\.[a-zA-Z]{2,}$/;
    if (!domainRegex.test(newDomain.trim())) {
      alert("Please enter a valid domain (e.g., example.com)");
      return;
    }

    setAdding(true);
    try {
      const res = await fetch("/api/admin/domains", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          domain: newDomain.trim(),
          label: newLabel.trim() || null,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Failed to add domain");
        return;
      }

      const added = await res.json();
      setDomains([added.domain, ...domains]);
      setNewDomain("");
      setNewLabel("");
    } catch (error) {
      alert("Failed to add domain");
    } finally {
      setAdding(false);
    }
  };

  const handleToggle = async (domain: Domain) => {
    setLoading(domain.id);
    try {
      const res = await fetch(`/api/admin/domains/${domain.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !domain.isActive }),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Failed to update domain");
        return;
      }

      setDomains(
        domains.map((d) =>
          d.id === domain.id ? { ...d, isActive: !d.isActive } : d,
        ),
      );
    } catch (error) {
      alert("Failed to update domain");
    } finally {
      setLoading(null);
    }
  };

  const handleDelete = async (domain: Domain) => {
    if (!confirm(`Are you sure you want to delete "${domain.domain}"?`)) {
      return;
    }

    setLoading(domain.id);
    try {
      const res = await fetch(`/api/admin/domains/${domain.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Failed to delete domain");
        return;
      }

      setDomains(domains.filter((d) => d.id !== domain.id));
    } catch (error) {
      alert("Failed to delete domain");
    } finally {
      setLoading(null);
    }
  };

  const activeDomains = domains.filter((d) => d.isActive);
  const inactiveDomains = domains.filter((d) => !d.isActive);

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-lg border border-slate-200 p-4"
      >
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Domain
            </label>
            <input
              type="text"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              placeholder="example.com"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Label (optional)
            </label>
            <input
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Company name"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
            />
          </div>
          <button
            type="submit"
            disabled={adding || !newDomain.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
          >
            {adding ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            Add Domain
          </button>
        </div>
      </form>

      {activeDomains.length > 0 && (
        <div className="bg-white rounded-lg border border-slate-200">
          <div className="px-4 py-3 border-b border-slate-200">
            <h2 className="font-semibold text-slate-900">
              Active Domains ({activeDomains.length})
            </h2>
          </div>
          <div className="divide-y divide-slate-200">
            {activeDomains.map((domain) => (
              <div
                key={domain.id}
                className="px-4 py-3 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <Globe className="w-4 h-4 text-slate-400" />
                  <div>
                    <div className="text-sm font-medium text-slate-900">
                      {domain.domain}
                    </div>
                    {domain.label && (
                      <div className="text-xs text-slate-500">
                        {domain.label}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggle(domain)}
                    disabled={loading === domain.id}
                    className="p-2 text-slate-400 hover:text-yellow-600 disabled:opacity-50"
                    title="Disable domain"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(domain)}
                    disabled={loading === domain.id}
                    className="p-2 text-slate-400 hover:text-red-600 disabled:opacity-50"
                    title="Delete domain"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {inactiveDomains.length > 0 && (
        <div className="bg-white rounded-lg border border-slate-200">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <h2 className="font-semibold text-slate-700">
              Inactive Domains ({inactiveDomains.length})
            </h2>
          </div>
          <div className="divide-y divide-slate-200">
            {inactiveDomains.map((domain) => (
              <div
                key={domain.id}
                className="px-4 py-3 flex items-center justify-between opacity-60"
              >
                <div className="flex items-center gap-3">
                  <Globe className="w-4 h-4 text-slate-400" />
                  <div>
                    <div className="text-sm font-medium text-slate-900">
                      {domain.domain}
                    </div>
                    {domain.label && (
                      <div className="text-xs text-slate-500">
                        {domain.label}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggle(domain)}
                    disabled={loading === domain.id}
                    className="p-2 text-slate-400 hover:text-green-600 disabled:opacity-50"
                    title="Enable domain"
                  >
                    <CheckCircle className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(domain)}
                    disabled={loading === domain.id}
                    className="p-2 text-slate-400 hover:text-red-600 disabled:opacity-50"
                    title="Delete domain"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {domains.length === 0 && (
        <div className="bg-white rounded-lg border border-slate-200 p-8 text-center">
          <Globe className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h2 className="font-semibold text-slate-900 mb-2">No Domains</h2>
          <p className="text-slate-600 text-sm">
            Add your first allowed domain above.
          </p>
        </div>
      )}
    </div>
  );
}

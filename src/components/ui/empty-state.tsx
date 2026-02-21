import { LucideIcon } from "lucide-react";
import Link from "next/link";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    href: string;
  };
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="bg-white border border-ash p-8 text-center">
      <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-ash/30 flex items-center justify-center">
        <Icon className="w-6 h-6 text-graphite" />
      </div>
      <h3 className="font-display font-bold text-ink mb-2">{title}</h3>
      <p className="text-graphite text-sm mb-4">{description}</p>
      {action && (
        <Link
          href={action.href}
          className="inline-block px-4 py-2 bg-ink text-white text-sm font-semibold hover:bg-graphite transition-colors"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  message: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function ErrorState({
  title = "Something went wrong",
  message,
  action,
}: ErrorStateProps) {
  return (
    <div className="bg-red-50 border border-red-200 p-6 text-center">
      <h3 className="font-display font-bold text-red-700 mb-2">{title}</h3>
      <p className="text-red-600 text-sm mb-4">{message}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="px-4 py-2 bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

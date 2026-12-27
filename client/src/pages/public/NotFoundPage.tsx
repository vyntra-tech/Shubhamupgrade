import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/shared/logo-mark";
import { useDocumentMeta } from "@/hooks/use-document-meta";

export function NotFoundPage() {
  useDocumentMeta("Page Not Found | Shubham Upgrade");

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4">
      <div className="max-w-md w-full rounded-3xl border border-[#E2E8F0] bg-white p-8 text-center space-y-5 shadow-sm">
        <div className="flex justify-center">
          <LogoMark className="h-12 w-12" />
        </div>
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0E5] text-[#FF6B00]">
          <Compass className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold text-[#0F172A]">404 — Page Not Found</h1>
          <p className="text-sm text-[#475569]">
            The page you are looking for does not exist or has been moved.
          </p>
        </div>
        <Link to="/" className="inline-block">
          <Button>
            <ArrowLeft className="h-4 w-4" />
            Go to Shubham Upgrade
          </Button>
        </Link>
      </div>
    </div>
  );
}

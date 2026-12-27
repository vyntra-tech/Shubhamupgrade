import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-white px-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] mb-4">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Something went wrong</h1>
          <p className="mt-2 max-w-md text-sm text-[#475569]">
            An unexpected error occurred while rendering this view.
          </p>
          <div className="mt-6 flex gap-3">
            <Button onClick={() => this.setState({ hasError: false })}>
              <RefreshCw className="h-4 w-4" />
              Try Again
            </Button>
            <Button variant="outline" onClick={() => (window.location.href = "/")}>
              Return Home
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

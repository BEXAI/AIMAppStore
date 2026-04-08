import { Component, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw } from "lucide-react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background px-4">
          <div className="text-center max-w-md">
            <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-6" />
            <h1 className="text-3xl font-display font-black uppercase mb-4">Something Went Wrong</h1>
            <p className="font-mono text-muted-foreground mb-8">
              An unexpected error occurred. Please try refreshing the page.
            </p>
            <Button
              size="lg"
              className="rounded-none border-2 border-black font-bold font-mono"
              onClick={() => window.location.reload()}
            >
              <RefreshCw className="w-5 h-5 mr-2" /> Refresh Page
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

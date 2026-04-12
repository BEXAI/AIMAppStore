import { Navbar, Footer } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { AlertCircle, ArrowLeft, Search } from "lucide-react";
import { SeoHead } from "@/components/seo-head";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SeoHead title="Page Not Found" description="The page you're looking for doesn't exist." path="/404" />
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="text-center max-w-lg">
          <div className="inline-block bg-black text-white px-6 py-3 font-mono font-bold text-7xl mb-6 transform -rotate-3 border-4 border-black shadow-sm">
            404
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-black uppercase mb-4">Page Not Found</h1>
          <p className="font-mono text-muted-foreground mb-8">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="rounded-none border-2 border-black font-bold font-mono shadow-xs hover:translate-y-px hover:translate-x-px hover:shadow-none transition-all">
              <Link href="/">
                <ArrowLeft className="w-5 h-5 mr-2" /> Back to Home
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-none border-2 border-black font-bold font-mono hover:bg-black hover:text-white transition-colors">
              <Link href="/browse">
                <Search className="w-5 h-5 mr-2" /> Browse Tools
              </Link>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

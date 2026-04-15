import { useGetMyStarredListings, getGetMyStarredListingsQueryKey } from "@workspace/api-client-react";
import { Navbar, Footer } from "@/components/layout";
import { SeoHead } from "@/components/seo-head";
import { ListingCard } from "@/components/listing-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, Library } from "lucide-react";
import { useAuth } from "@clerk/react";
import { Link } from "wouter";
import { LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Starred() {
  const { isSignedIn, isLoaded } = useAuth();
  
  const { data: listings, isLoading } = useGetMyStarredListings({
    query: { enabled: !!isSignedIn, queryKey: getGetMyStarredListingsQueryKey() }
  });

  if (isLoaded && !isSignedIn) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-md">
            <LogIn className="w-16 h-16 mx-auto mb-4 text-primary" />
            <h1 className="text-3xl font-display font-black mb-2">Sign In Required</h1>
            <p className="font-mono text-muted-foreground mb-6">You need to sign in to view your starred tools.</p>
            <Button asChild className="rounded-none border-2 border-black font-bold">
              <Link href="/sign-in#/starred">Sign In</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SeoHead title="Starred Tools" description="Your starred AI tools and agents." path="/starred" />
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="mb-10 border-b-4 border-black pb-6 flex items-center gap-4">
          <div className="bg-primary p-4 border-4 border-black inline-block shadow-sm">
            <Star className="w-8 h-8 text-primary-foreground fill-current" />
          </div>
          <div>
            <h1 className="text-4xl md:text-5xl font-display font-black uppercase">Your Toolbox</h1>
            <p className="font-mono text-muted-foreground mt-2">Tools you've starred from the collective.</p>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-80 w-full rounded-none border-2 border-black" />
            ))}
          </div>
        ) : listings && listings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="py-24 text-center border-4 border-black border-dashed bg-card mt-8">
            <Library className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-2xl font-display font-bold mb-2">Your toolbox is empty</h3>
            <p className="font-mono text-muted-foreground mb-6">You haven't starred any tools yet.</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

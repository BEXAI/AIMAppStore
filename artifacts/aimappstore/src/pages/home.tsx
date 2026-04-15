import { useGetFeaturedListings, useGetTrendingListings, useGetListings, useGetSpaces, useGetPlatformStats } from "@workspace/api-client-react";
import { Navbar, Footer } from "@/components/layout";
import { ListingCard } from "@/components/listing-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { ArrowRight, Zap, TrendingUp, BarChart3, Hash, Clock } from "lucide-react";
import { SeoHead } from "@/components/seo-head";
import { useMemo } from "react";

export default function Home() {
  const { data: featured, isLoading: isLoadingFeatured } = useGetFeaturedListings();
  const { data: trending, isLoading: isLoadingTrending } = useGetTrendingListings({ limit: 4 });
  const { data: newest, isLoading: isLoadingNewest } = useGetListings({ sort: "newest", limit: 4 });
  const { data: spaces, isLoading: isLoadingSpaces } = useGetSpaces();
  const { data: stats, isLoading: isLoadingStats } = useGetPlatformStats();

  const jsonLd = useMemo(() => [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": "https://aimappstore.com/#website",
      name: "AIMAPPSTORE",
      url: "https://aimappstore.com",
      description: "The marketplace for AI Agents, Kalshi Bots, Vibe-Coded Apps, and AI Assistants.",
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: "https://aimappstore.com/browse?search={search_term_string}" },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": "https://aimappstore.com/#org",
      name: "AIMAPPSTORE",
      url: "https://aimappstore.com",
      logo: "https://aimappstore.com/favicon.svg",
    },
  ], []);

  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary selection:text-primary-foreground">
      <SeoHead
        title="AIMAPPSTORE — Discover AI Agents, Bots & Tools"
        description="The marketplace for AI Agents, Kalshi Bots, Vibe-Coded Apps, and AI Assistants. Discover, share, and trade tools shaping the AI frontier."
        path="/"
        keywords={["AI agents", "AI tools", "Kalshi bots", "vibe-coded apps", "AI assistants", "AI marketplace", "machine learning tools"]}
        jsonLd={jsonLd}
      />
      <Navbar />
      
      <main className="flex-1">
        <section className="border-b-4 border-black bg-accent relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, black 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>
          <div className="container mx-auto px-4 py-24 md:py-32 relative z-10">
            <div className="max-w-4xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border-2 border-black font-mono text-sm font-bold mb-6 shadow-sm">
                <span className="w-2 h-2 bg-primary rounded-full animate-pulse"></span>
                THE FRONTIER OF AI TOOLS
              </div>
              <h1 className="text-6xl md:text-8xl font-display font-black leading-none mb-6 uppercase tracking-tighter">
                Tools for the <br/><span className="text-primary underline decoration-black decoration-8 underline-offset-8">AI Hacker</span>
              </h1>
              <p className="text-xl md:text-2xl font-mono mb-8 max-w-2xl text-accent-foreground border-l-4 border-primary pl-4">
                Discover, share, and trade AI Agents, Kalshi Bots, Vibe-Coded Apps, and Assistants. Open-source ethos, commercial polish.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" asChild className="rounded-none border-2 border-black font-bold font-mono text-lg h-14 px-8 shadow-xs hover:translate-y-px hover:translate-x-px hover:shadow-none transition-all">
                  <Link href="/browse">Explore Marketplace <ArrowRight className="ml-2 w-5 h-5" /></Link>
                </Button>
                <Button variant="outline" size="lg" asChild className="rounded-none border-2 border-black font-bold font-mono text-lg h-14 px-8 bg-white hover:bg-black hover:text-white transition-colors">
                  <Link href="/submit">Submit Tool</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <div className="border-b-4 border-black bg-primary text-primary-foreground overflow-hidden">
          <div className="container mx-auto px-4 py-4">
            <div className="flex flex-wrap items-center justify-between gap-4 font-mono font-bold text-sm md:text-base">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                <span>PLATFORM STATS</span>
              </div>
              {isLoadingStats ? (
                <div className="flex gap-8">
                  <Skeleton className="h-6 w-24 bg-primary-foreground/20" />
                  <Skeleton className="h-6 w-24 bg-primary-foreground/20" />
                  <Skeleton className="h-6 w-24 bg-primary-foreground/20" />
                </div>
              ) : stats ? (
                <div className="flex flex-wrap gap-8">
                  <div>LISTINGS: {stats.totalListings}</div>
                  <div>SELLERS: {stats.totalSellers}</div>
                  <div>STARS: {stats.totalStars}</div>
                  {spaces && <div>SPACES: {spaces.length}</div>}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <section className="py-16 md:py-24 bg-card">
          <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-10 border-b-4 border-black pb-4">
            <div>
              <h2 className="text-4xl md:text-5xl font-display font-black uppercase flex items-center gap-3">
                <Zap className="w-10 h-10 text-primary" /> Featured
              </h2>
              <p className="font-mono mt-2 text-muted-foreground">Hand-picked by the collective.</p>
            </div>
            <Link href="/browse" className="hidden md:inline-flex font-mono font-bold hover:text-primary transition-colors items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {isLoadingFeatured ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1,2,3,4].map(i => <Skeleton key={i} className="h-80 w-full rounded-none border-2 border-black" />)}
            </div>
          ) : featured && featured.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.map(listing => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="p-12 border-2 border-dashed border-black/20 text-center font-mono">
              No featured listings found.
            </div>
          )}
          </div>
        </section>

        <section className="py-16 md:py-24 bg-muted border-y-4 border-black">
          <div className="container mx-auto px-4">
            <h2 className="text-4xl md:text-5xl font-display font-black uppercase mb-10 flex items-center gap-3">
              <Hash className="w-10 h-10 text-primary" /> Spaces
            </h2>
            
            {isLoadingSpaces ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[1,2,3,4,5,6,7,8].map(i => <Skeleton key={i} className="h-28 w-full rounded-none border-2 border-black" />)}
              </div>
            ) : spaces ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {spaces.map(space => (
                  <Link key={space.id} href={`/s/${space.slug}`}>
                    <div className="bg-card border-2 border-black p-4 hover-elevate transition-all group h-full flex flex-col justify-between cursor-pointer relative overflow-hidden">
                      <div
                        className="absolute top-0 right-0 w-16 h-16 opacity-20 rounded-bl-full"
                        style={{ backgroundColor: space.color ?? "#6366F1" }}
                      />
                      <div className="relative z-10">
                        <h3 className="font-bold font-display group-hover:text-primary transition-colors text-lg">s/{space.slug}</h3>
                        <p className="text-xs font-mono text-muted-foreground mt-1 line-clamp-2">{space.description}</p>
                      </div>
                      <div className="flex items-center gap-4 mt-3 font-mono text-xs text-muted-foreground relative z-10">
                        <span>{space.listingCount} tools</span>
                        <span>{space.wikiCount} articles</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        <section className="py-16 md:py-24 bg-card">
          <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-10 border-b-4 border-black pb-4">
            <div>
              <h2 className="text-4xl md:text-5xl font-display font-black uppercase flex items-center gap-3">
                <TrendingUp className="w-10 h-10 text-primary" /> Trending
              </h2>
              <p className="font-mono mt-2 text-muted-foreground">Highest starred this week.</p>
            </div>
            <Link href="/browse?sort=trending" className="hidden md:inline-flex font-mono font-bold hover:text-primary transition-colors items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {isLoadingTrending ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1,2,3,4].map(i => <Skeleton key={i} className="h-80 w-full rounded-none border-2 border-black" />)}
            </div>
          ) : trending && trending.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {trending.map(listing => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="p-12 border-2 border-dashed border-black/20 text-center font-mono">
              No trending listings found.
            </div>
          )}
          </div>
        </section>

        <section className="py-16 md:py-24 bg-muted border-y-4 border-black">
          <div className="container mx-auto px-4">
            <div className="flex items-end justify-between mb-10 border-b-4 border-black pb-4">
              <div>
                <h2 className="text-4xl md:text-5xl font-display font-black uppercase flex items-center gap-3">
                  <Clock className="w-10 h-10 text-primary" /> New
                </h2>
                <p className="font-mono mt-2 text-muted-foreground">Fresh drops from the community.</p>
              </div>
              <Link href="/browse?sort=newest" className="hidden md:inline-flex font-mono font-bold hover:text-primary transition-colors items-center gap-1">
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {isLoadingNewest ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[1,2,3,4].map(i => <Skeleton key={i} className="h-80 w-full rounded-none border-2 border-black" />)}
              </div>
            ) : newest?.listings && newest.listings.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {newest.listings.map(listing => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            ) : (
              <div className="p-12 border-2 border-dashed border-black/20 text-center font-mono">
                No new listings yet.
              </div>
            )}
          </div>
        </section>

        <section className="bg-black text-white py-24 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary rounded-full filter blur-3xl opacity-20 -translate-y-1/2 translate-x-1/4"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary rounded-full filter blur-3xl opacity-20 translate-y-1/2 -translate-x-1/4"></div>
          <div className="container mx-auto px-4 text-center relative z-10">
            <h2 className="text-4xl md:text-6xl font-display font-black uppercase mb-6">Build the Future</h2>
            <p className="font-mono text-lg md:text-xl text-white/70 max-w-2xl mx-auto mb-10">
              Join the collective. Share your agents, bots, and tools with thousands of builders.
            </p>
            <Button size="lg" asChild className="rounded-none bg-primary hover:bg-primary/90 text-primary-foreground border-2 border-primary font-bold font-mono text-lg h-14 px-10">
              <Link href="/sign-up">Create an Account</Link>
            </Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

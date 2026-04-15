import { useGetSpace, useGetListings, useGetWikiArticles, useGetGlossary, getGetSpaceQueryKey, getGetListingsQueryKey, getGetWikiArticlesQueryKey, getGetGlossaryQueryKey } from "@workspace/api-client-react";
import { Navbar, Footer } from "@/components/layout";
import { ListingCard } from "@/components/listing-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useRoute, Link } from "wouter";
import { AlertCircle, ArrowLeft, Users, Package, BookOpen, BookA, Hash, Bell, BellOff } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useMemo, useState, useCallback, useEffect } from "react";
import { SeoHead, buildBreadcrumbs } from "@/components/seo-head";
import { useAuth } from "@clerk/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function useSpaceSubscription(slug: string) {
  const { isSignedIn } = useAuth();
  const queryClient = useQueryClient();
  const [optimisticSubscribed, setOptimisticSubscribed] = useState<boolean | null>(null);
  const [isPending, setIsPending] = useState(false);

  const { data } = useQuery({
    queryKey: ["space-subscription", slug],
    queryFn: async () => {
      const res = await fetch(`${BASE}/api/spaces/${slug}/subscribed`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to check subscription");
      return res.json() as Promise<{ subscribed: boolean }>;
    },
    enabled: !!slug && !!isSignedIn,
  });

  useEffect(() => {
    setOptimisticSubscribed(null);
  }, [data]);

  const subscribed = optimisticSubscribed ?? data?.subscribed ?? false;

  const toggle = useCallback(async () => {
    if (isPending) return;
    setIsPending(true);
    setOptimisticSubscribed(!subscribed);
    try {
      const res = await fetch(`${BASE}/api/spaces/${slug}/subscribe`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to toggle subscription");
      const result = await res.json();
      queryClient.invalidateQueries({ queryKey: ["space-subscription", slug] });
      queryClient.invalidateQueries({ queryKey: getGetSpaceQueryKey(slug) });
      return result;
    } catch {
      setOptimisticSubscribed(null);
    } finally {
      setIsPending(false);
    }
  }, [slug, subscribed, isPending, queryClient]);

  return { subscribed, toggle, isPending, isSignedIn };
}

export default function SpacePage() {
  const [, params] = useRoute("/s/:slug");
  const slug = params?.slug || "";

  const { data: space, isLoading, error } = useGetSpace(slug, {
    query: { enabled: !!slug, queryKey: getGetSpaceQueryKey(slug) }
  });

  const listingsParams = { space: slug, limit: 8, sort: "popular" as const };
  const { data: listingsData } = useGetListings(
    listingsParams,
    { query: { enabled: !!slug, queryKey: getGetListingsQueryKey(listingsParams) } }
  );

  const wikiParams = { space: slug };
  const { data: articles } = useGetWikiArticles(
    wikiParams,
    { query: { enabled: !!slug, queryKey: getGetWikiArticlesQueryKey(wikiParams) } }
  );

  const glossaryParams = { space: slug };
  const { data: glossaryTerms } = useGetGlossary(
    glossaryParams,
    { query: { enabled: !!slug, queryKey: getGetGlossaryQueryKey(glossaryParams) } }
  );

  const { subscribed, toggle, isPending, isSignedIn } = useSpaceSubscription(slug);

  const breadcrumbsLd = useMemo(() => buildBreadcrumbs([
    { name: "Home", url: "/" },
    { name: "Knowledge Hub", url: "/knowledge" },
    { name: "Browse", url: "/browse" },
    { name: `s/${slug}`, url: `/s/${slug}` },
  ]), [slug]);

  const spaceLd = useMemo(() => {
    if (!space) return null;
    const items: Record<string, unknown>[] = [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "@id": `https://aimappstore.com/s/${space.slug}`,
        name: space.name ?? `s/${space.slug}`,
        description: space.description,
        url: `https://aimappstore.com/s/${space.slug}`,
        isPartOf: { "@id": "https://aimappstore.com/#website" },
        numberOfItems: space.listingCount,
      },
    ];
    if (listingsData?.listings && listingsData.listings.length > 0) {
      items.push({
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: `${space.name ?? space.slug} Tools`,
        numberOfItems: space.listingCount,
        itemListElement: listingsData.listings.map((l, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: l.title,
          url: `https://aimappstore.com/listing/${l.id}`,
        })),
      });
    }
    return items;
  }, [space, listingsData]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8">
          <Skeleton className="h-48 w-full mb-8 rounded-none border-2 border-black" />
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-80 w-full rounded-none border-2 border-black" />
            ))}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !space) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center font-mono p-12 border-4 border-black bg-card">
            <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Space Not Found</h1>
            <p className="text-muted-foreground mb-6">This space doesn't exist yet.</p>
            <Link href="/browse" className="text-primary hover:underline flex items-center justify-center gap-2">
              <ArrowLeft className="w-4 h-4" /> Browse All Tools
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SeoHead
        title={`s/${space.slug}`}
        description={space.description}
        path={`/s/${space.slug}`}
        keywords={[`s/${space.slug}`, space.name ?? space.slug, "AI tools", "AI agents"].filter(Boolean) as string[]}
        jsonLd={[breadcrumbsLd, ...(spaceLd ?? [])]}
      />
      <Navbar />

      <div
        className="border-b-4 border-black py-12 relative overflow-hidden"
        style={{ backgroundColor: space.color ?? "#6366F1" }}
      >
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, black 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
        <div className="container mx-auto px-4 relative z-10">
          <Link href="/browse" className="inline-flex items-center gap-2 font-mono text-sm font-bold text-white/80 hover:text-white transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" /> All Spaces
          </Link>

          <div className="flex flex-col md:flex-row items-start gap-6">
            <div className="w-20 h-20 bg-white border-4 border-black flex items-center justify-center text-3xl font-bold font-mono shrink-0 shadow-sm">
              <Hash className="w-10 h-10" />
            </div>
            <div className="text-white flex-1">
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="flex-1">
                  <h1 className="text-4xl md:text-6xl font-display font-black uppercase tracking-tight mb-2">
                    s/{space.slug}
                  </h1>
                  <p className="text-lg md:text-xl font-mono opacity-90 max-w-3xl">{space.description}</p>
                </div>
                {isSignedIn ? (
                  <Button
                    onClick={toggle}
                    disabled={isPending}
                    className={`rounded-none border-2 border-white font-bold font-mono shrink-0 transition-all ${
                      subscribed
                        ? "bg-white text-black hover:bg-white/90"
                        : "bg-transparent text-white hover:bg-white/10"
                    }`}
                  >
                    {subscribed ? (
                      <><Bell className="w-4 h-4 mr-2 fill-current" /> Following</>
                    ) : (
                      <><BellOff className="w-4 h-4 mr-2" /> Follow</>
                    )}
                  </Button>
                ) : (
                  <Button
                    asChild
                    className="rounded-none border-2 border-white bg-transparent text-white hover:bg-white/10 font-bold font-mono shrink-0"
                  >
                    <Link href="/sign-in">
                      <BellOff className="w-4 h-4 mr-2" /> Follow
                    </Link>
                  </Button>
                )}
              </div>

              <div className="flex flex-wrap gap-6 mt-6 font-mono text-sm font-bold">
                <span className="flex items-center gap-2 bg-black/20 px-3 py-1">
                  <Package className="w-4 h-4" /> {space.listingCount} listings
                </span>
                <span className="flex items-center gap-2 bg-black/20 px-3 py-1">
                  <BookOpen className="w-4 h-4" /> {space.wikiCount} articles
                </span>
                <span className="flex items-center gap-2 bg-black/20 px-3 py-1">
                  <Users className="w-4 h-4" /> {space.subscriberCount} subscribers
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-12">
          <div className="flex-1">
            {listingsData?.listings && listingsData.listings.length > 0 && (
              <section className="mb-16">
                <div className="flex items-center justify-between mb-6 border-b-4 border-black pb-3">
                  <h2 className="text-3xl font-display font-black uppercase">Listings</h2>
                  <Link href={`/browse?space=${space.slug}`} className="font-mono font-bold text-sm hover:text-primary transition-colors">
                    View all →
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {listingsData.listings.map((listing) => (
                    <ListingCard key={listing.id} listing={listing} />
                  ))}
                </div>
              </section>
            )}

            {articles && articles.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-6 border-b-4 border-black pb-3">
                  <h2 className="text-3xl font-display font-black uppercase">Wiki Articles</h2>
                  <Link href={`/wiki?space=${space.slug}`} className="font-mono font-bold text-sm hover:text-primary transition-colors">
                    View all →
                  </Link>
                </div>
                <div className="space-y-4">
                  {articles.map((article) => (
                    <Link key={article.id} href={`/wiki/${article.slug}`}>
                      <div className="group border-2 border-black p-5 bg-card hover-elevate transition-all cursor-pointer shadow-sm">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="rounded-none border-black font-mono text-xs">{article.category}</Badge>
                          <span className="font-mono text-xs text-muted-foreground">{article.viewCount} views</span>
                        </div>
                        <h3 className="text-xl font-display font-bold mb-1 group-hover:text-primary transition-colors">{article.title}</h3>
                        <p className="font-sans text-muted-foreground text-sm line-clamp-2">{article.summary}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {glossaryTerms && glossaryTerms.length > 0 && (
              <section className="mb-16">
                <div className="flex items-center justify-between mb-6 border-b-4 border-black pb-3">
                  <h2 className="text-3xl font-display font-black uppercase">Glossary Terms</h2>
                  <Link href={`/glossary?space=${space.slug}`} className="font-mono font-bold text-sm hover:text-primary transition-colors">
                    View all →
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {glossaryTerms.map((term) => (
                    <Link key={term.id} href={`/glossary/${term.slug}`}>
                      <div className="group border-2 border-black p-4 bg-card hover-elevate transition-all cursor-pointer shadow-sm">
                        <div className="flex items-center gap-2 mb-1">
                          <BookA className="w-4 h-4 text-primary shrink-0" />
                          <h3 className="font-display font-bold group-hover:text-primary transition-colors">{term.term}</h3>
                        </div>
                        <p className="font-sans text-muted-foreground text-sm line-clamp-2">{term.definition}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {(!listingsData?.listings || listingsData.listings.length === 0) && (!articles || articles.length === 0) && (!glossaryTerms || glossaryTerms.length === 0) && (
              <div className="py-24 text-center border-4 border-dashed border-black/20 bg-muted">
                <Hash className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-2xl font-display font-bold mb-2">This space is empty</h3>
                <p className="font-mono text-muted-foreground mb-6">Be the first to submit a tool here.</p>
                <Button asChild className="rounded-none border-2 border-black font-bold font-mono">
                  <Link href="/submit">Submit a Tool</Link>
                </Button>
              </div>
            )}
          </div>

          {space.sidebarContent && (
            <div className="w-full lg:w-80 shrink-0">
              <div className="bg-card border-4 border-black p-6 shadow-sm sticky top-24">
                <h3 className="font-display font-bold text-xl mb-4 border-b-2 border-black pb-2 uppercase">About</h3>
                <div className="prose prose-sm max-w-none font-mono">
                  <ReactMarkdown>{space.sidebarContent}</ReactMarkdown>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

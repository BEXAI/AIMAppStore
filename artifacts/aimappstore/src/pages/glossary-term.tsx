import { useRoute, Link } from "wouter";
import { Navbar, Footer } from "@/components/layout";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Hash, BookOpen, Package, AlertCircle } from "lucide-react";
import { useGetGlossaryTerm, useGetWikiArticles, useGetListings, getGetWikiArticlesQueryKey, getGetListingsQueryKey } from "@workspace/api-client-react";
import { useMemo } from "react";
import { SeoHead, buildBreadcrumbs } from "@/components/seo-head";
import { ListingCard } from "@/components/listing-card";

export default function GlossaryTermPage() {
  const [, params] = useRoute("/glossary/:slug");
  const slug = params?.slug || "";

  const { data: term, isLoading, error } = useGetGlossaryTerm(slug, {
    query: { enabled: !!slug, queryKey: ["getGlossaryTerm", slug] },
  });

  const spaceSlug = term?.spaceSlug ?? "";
  const wikiParams = { space: spaceSlug };
  const { data: spaceArticles } = useGetWikiArticles(
    wikiParams,
    { query: { enabled: !!spaceSlug, queryKey: getGetWikiArticlesQueryKey(wikiParams) } }
  );

  const listingsParams = { space: spaceSlug, limit: 6, sort: "popular" as const };
  const { data: spaceListingsData } = useGetListings(
    listingsParams,
    { query: { enabled: !!spaceSlug, queryKey: getGetListingsQueryKey(listingsParams) } }
  );

  const relatedArticles = useMemo(() => {
    if (!spaceArticles || !term) return [];
    const relatedSlugs = new Set(term.relatedWikiSlugs);
    return spaceArticles.filter(a => relatedSlugs.has(a.slug));
  }, [spaceArticles, term]);

  const spaceListings = useMemo(() => {
    return spaceListingsData?.listings?.slice(0, 4) ?? [];
  }, [spaceListingsData]);

  const wikiLinks = useMemo(() => term?.relatedEntities?.filter((e) => e.type === "wiki") ?? [], [term]);
  const listingLinks = useMemo(() => term?.relatedEntities?.filter((e) => e.type === "listing") ?? [], [term]);

  const breadcrumbsLd = useMemo(() => {
    if (!term) return null;
    return buildBreadcrumbs([
      { name: "Home", url: "/" },
      { name: "Knowledge Hub", url: "/knowledge" },
      { name: "Glossary", url: "/glossary" },
      { name: term.term, url: `/glossary/${term.slug}` },
    ]);
  }, [term]);

  const definedTermLd = useMemo(() => {
    if (!term) return null;
    return {
      "@context": "https://schema.org",
      "@type": "DefinedTerm",
      "@id": `https://aimappstore.com/glossary/${term.slug}`,
      name: term.term,
      description: term.definition,
      url: `https://aimappstore.com/glossary/${term.slug}`,
      inDefinedTermSet: {
        "@type": "DefinedTermSet",
        "@id": "https://aimappstore.com/glossary",
        name: "AI Glossary",
      },
    };
  }, [term]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-12">
          <Skeleton className="h-12 w-1/2 mb-4" />
          <Skeleton className="h-6 w-full mb-2" />
          <Skeleton className="h-6 w-3/4" />
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !term) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center font-mono p-12 border-4 border-black bg-card">
            <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Term Not Found</h1>
            <p className="text-muted-foreground mb-6">This glossary term doesn't exist.</p>
            <Link href="/glossary" className="text-primary hover:underline flex items-center justify-center gap-2">
              <ArrowLeft className="w-4 h-4" /> Back to Glossary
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
        title={`${term.term} — AI Glossary`}
        description={term.definition}
        path={`/glossary/${term.slug}`}
        jsonLd={[breadcrumbsLd, definedTermLd].filter(Boolean) as Record<string, unknown>[]}
      />
      <Navbar />

      <div className="bg-secondary text-secondary-foreground border-b-4 border-black py-12">
        <div className="container mx-auto px-4">
          <Link href="/glossary" className="inline-flex items-center gap-2 font-mono text-sm font-bold text-muted-foreground hover:text-foreground transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to Glossary
          </Link>
          <div className="flex items-center gap-3 mb-4">
            <h1 className="text-4xl md:text-6xl font-display font-black">{term.term}</h1>
            {term.spaceSlug && (
              <Link href={`/s/${term.spaceSlug}`}>
                <Badge variant="outline" className="rounded-none border-black font-mono text-sm hover:bg-primary hover:text-primary-foreground cursor-pointer transition-colors">
                  <Hash className="w-3 h-3 mr-1" />
                  {term.spaceSlug}
                </Badge>
              </Link>
            )}
          </div>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="max-w-3xl">
          <div className="bg-card border-4 border-black p-8 shadow-sm mb-8">
            <h2 className="font-display font-bold text-xl mb-4 border-b-2 border-black pb-2 uppercase">Definition</h2>
            <p className="font-sans text-lg leading-relaxed">{term.definition}</p>
          </div>

          {relatedArticles.length > 0 ? (
            <div className="bg-card border-4 border-black p-8 shadow-sm mb-8">
              <h2 className="font-display font-bold text-xl mb-4 border-b-2 border-black pb-2 uppercase flex items-center gap-2">
                <BookOpen className="w-5 h-5" /> Related Wiki Articles
              </h2>
              <div className="space-y-4">
                {relatedArticles.map((article) => (
                  <Link key={article.id} href={`/wiki/${article.slug}`}>
                    <div className="group border-2 border-black p-5 bg-background hover-elevate transition-all cursor-pointer">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="rounded-none border-black font-mono text-xs">{article.category}</Badge>
                        <span className="font-mono text-xs text-muted-foreground">{article.viewCount} views</span>
                      </div>
                      <h3 className="text-lg font-display font-bold mb-1 group-hover:text-primary transition-colors">{article.title}</h3>
                      <p className="font-sans text-muted-foreground text-sm line-clamp-2">{article.summary}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : term.relatedWikiSlugs.length > 0 && (
            <div className="bg-card border-4 border-black p-8 shadow-sm mb-8">
              <h2 className="font-display font-bold text-xl mb-4 border-b-2 border-black pb-2 uppercase flex items-center gap-2">
                <BookOpen className="w-5 h-5" /> Related Wiki Articles
              </h2>
              <div className="space-y-2">
                {term.relatedWikiSlugs.map((wikiSlug) => (
                  <Link key={wikiSlug} href={`/wiki/${wikiSlug}`}>
                    <div className="font-mono text-primary hover:underline cursor-pointer py-1">
                      → {wikiSlug}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {spaceListings.length > 0 && (
            <div className="mb-8">
              <h2 className="font-display font-bold text-xl mb-4 border-b-2 border-black pb-2 uppercase flex items-center gap-2">
                <Package className="w-5 h-5" /> Related Tools
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {spaceListings.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            </div>
          )}

          {(wikiLinks.length > 0 || listingLinks.length > 0) && (
            <div className="bg-card border-4 border-black p-8 shadow-sm mb-8">
              <h2 className="font-display font-bold text-xl mb-4 border-b-2 border-black pb-2 uppercase">Cross-References</h2>
              {wikiLinks.length > 0 && (
                <div className="mb-4">
                  <h3 className="font-mono font-bold text-sm text-muted-foreground mb-2 flex items-center gap-2">
                    <BookOpen className="w-4 h-4" /> Wiki Articles
                  </h3>
                  <div className="space-y-1">
                    {wikiLinks.map((l) => (
                      <Link key={l.slug} href={`/wiki/${l.slug}`}>
                        <div className="font-mono text-primary hover:underline cursor-pointer py-1">
                          → {l.slug} <span className="text-xs text-muted-foreground">({l.relationship})</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {listingLinks.length > 0 && (
                <div>
                  <h3 className="font-mono font-bold text-sm text-muted-foreground mb-2 flex items-center gap-2">
                    <Package className="w-4 h-4" /> Listings
                  </h3>
                  <div className="space-y-1">
                    {listingLinks.map((l) => (
                      <Link key={l.slug} href={`/browse?search=${encodeURIComponent(l.slug)}`}>
                        <div className="font-mono text-primary hover:underline cursor-pointer py-1">
                          → {l.slug} <span className="text-xs text-muted-foreground">({l.relationship})</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

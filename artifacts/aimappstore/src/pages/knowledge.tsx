import { Navbar, Footer } from "@/components/layout";
import { useGetSpaces, useGetWikiArticles, useGetGlossary } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { BookOpen, BookA, Hash, Layers, ArrowRight } from "lucide-react";
import { useMemo } from "react";
import { SeoHead, buildBreadcrumbs } from "@/components/seo-head";

export default function KnowledgeHub() {
  const { data: spaces, isLoading: spacesLoading } = useGetSpaces();
  const { data: articles, isLoading: articlesLoading } = useGetWikiArticles({});
  const { data: glossaryTerms, isLoading: glossaryLoading } = useGetGlossary({});

  const isLoading = spacesLoading || articlesLoading || glossaryLoading;

  const recentArticles = useMemo(() => {
    if (!articles) return [];
    return [...articles]
      .sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime())
      .slice(0, 6);
  }, [articles]);

  const breadcrumbsLd = useMemo(() => buildBreadcrumbs([
    { name: "Home", url: "/" },
    { name: "Knowledge Hub", url: "/knowledge" },
  ]), []);

  const knowledgeLd = useMemo(() => ({
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": "https://aimappstore.com/knowledge",
    name: "AI Knowledge Hub — AIMAPPSTORE",
    description: "Unified knowledge hub for AI agents, bots, vibe-coded apps, and AI assistants. Browse wiki articles, glossary terms, and curated spaces.",
    url: "https://aimappstore.com/knowledge",
    isPartOf: { "@id": "https://aimappstore.com/#website" },
    mainEntity: {
      "@type": "ItemList",
      name: "Knowledge Spaces",
      numberOfItems: spaces?.length ?? 0,
      itemListElement: (spaces ?? []).map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "CollectionPage",
          "@id": `https://aimappstore.com/s/${s.slug}`,
          name: s.name,
          description: s.description,
          url: `https://aimappstore.com/s/${s.slug}`,
        },
      })),
    },
  }), [spaces]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SeoHead
        title="Knowledge Hub"
        description="Unified knowledge hub for AI agents, bots, vibe-coded apps, and AI assistants. Browse wiki articles, glossary terms, and curated spaces."
        path="/knowledge"
        jsonLd={[breadcrumbsLd, knowledgeLd]}
      />
      <Navbar />

      <div className="bg-black text-white border-b-4 border-black py-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
        <div className="container mx-auto px-4 relative z-10">
          <h1 className="text-5xl md:text-7xl font-display font-black uppercase tracking-tight mb-4">
            Knowledge Hub
          </h1>
          <p className="text-xl md:text-2xl font-mono opacity-80 max-w-3xl">
            Your unified entry point to AI knowledge — wiki articles, glossary terms, and curated spaces across the AI ecosystem.
          </p>

          {!isLoading && (
            <div className="flex flex-wrap gap-6 mt-8 font-mono text-sm font-bold">
              <span className="flex items-center gap-2 bg-white/10 px-4 py-2">
                <Layers className="w-4 h-4" /> {spaces?.length ?? 0} spaces
              </span>
              <span className="flex items-center gap-2 bg-white/10 px-4 py-2">
                <BookOpen className="w-4 h-4" /> {articles?.length ?? 0} articles
              </span>
              <span className="flex items-center gap-2 bg-white/10 px-4 py-2">
                <BookA className="w-4 h-4" /> {glossaryTerms?.length ?? 0} terms
              </span>
            </div>
          )}
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 py-12">
        {isLoading ? (
          <div className="space-y-8">
            <Skeleton className="h-12 w-1/3 mb-4" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-48 w-full rounded-none border-2 border-black" />
              ))}
            </div>
          </div>
        ) : (
          <>
            <section className="mb-16">
              <div className="flex items-center justify-between mb-6 border-b-4 border-black pb-3">
                <h2 className="text-3xl font-display font-black uppercase">Recent Articles</h2>
                <Link href="/wiki" className="font-mono font-bold text-sm hover:text-primary transition-colors flex items-center gap-1">
                  All articles <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              {recentArticles.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {recentArticles.map((article) => (
                    <Link key={article.id} href={`/wiki/${article.slug}`}>
                      <div className="group border-2 border-black p-5 bg-card hover-elevate transition-all cursor-pointer shadow-sm h-full">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className="rounded-none border-black font-mono text-xs">{article.category}</Badge>
                          {article.spaceSlug && (
                            <Badge variant="secondary" className="rounded-none font-mono text-xs">
                              <Hash className="w-3 h-3 mr-1" />{article.spaceSlug}
                            </Badge>
                          )}
                        </div>
                        <h3 className="text-lg font-display font-bold mb-2 group-hover:text-primary transition-colors">{article.title}</h3>
                        <p className="font-sans text-muted-foreground text-sm line-clamp-3">{article.summary}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="font-mono text-muted-foreground">No articles yet.</p>
              )}
            </section>

            <section className="mb-16">
              <div className="flex items-center justify-between mb-6 border-b-4 border-black pb-3">
                <h2 className="text-3xl font-display font-black uppercase">Explore Spaces</h2>
                <Link href="/browse" className="font-mono font-bold text-sm hover:text-primary transition-colors flex items-center gap-1">
                  Browse all <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(spaces ?? []).map((s) => (
                  <Link key={s.slug} href={`/s/${s.slug}`}>
                    <div className="group border-4 border-black p-6 bg-card hover-elevate transition-all cursor-pointer shadow-sm h-full relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-16 h-16 opacity-10" style={{ backgroundColor: s.color ?? "#6366F1" }}></div>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 border-2 border-black flex items-center justify-center font-bold font-mono text-sm" style={{ backgroundColor: s.color ?? "#6366F1", color: "white" }}>
                          <Hash className="w-5 h-5" />
                        </div>
                        <h3 className="text-xl font-display font-bold group-hover:text-primary transition-colors">s/{s.slug}</h3>
                      </div>
                      <p className="font-sans text-muted-foreground text-sm line-clamp-2 mb-4">{s.description}</p>
                      <div className="flex gap-4 font-mono text-xs text-muted-foreground">
                        <span>{s.listingCount} listings</span>
                        <span>{s.wikiCount ?? 0} articles</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {glossaryTerms && glossaryTerms.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-6 border-b-4 border-black pb-3">
                  <h2 className="text-3xl font-display font-black uppercase">Featured Terms</h2>
                  <Link href="/glossary" className="font-mono font-bold text-sm hover:text-primary transition-colors flex items-center gap-1">
                    Full glossary <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {glossaryTerms.slice(0, 12).map((t) => (
                    <Link key={t.id} href={`/glossary/${t.slug}`}>
                      <div className="group border-2 border-black p-4 bg-card hover-elevate transition-all cursor-pointer">
                        <div className="flex items-center gap-2 mb-1">
                          <BookA className="w-4 h-4 text-primary shrink-0" />
                          <h3 className="font-display font-bold group-hover:text-primary transition-colors">{t.term}</h3>
                        </div>
                        <p className="font-sans text-muted-foreground text-sm line-clamp-2">{t.definition}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

import { useGetWikiArticles, useGetWikiCategories, useGetWikiJsonLd } from "@workspace/api-client-react";
import { Navbar, Footer } from "@/components/layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Link, useLocation } from "wouter";
import { useState, useEffect, useMemo } from "react";
import { BookOpen, Search, Hash, FolderTree, Database } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { SeoHead, buildBreadcrumbs } from "@/components/seo-head";

export default function WikiIndex() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  
  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category") || "";
  const initialSpace = searchParams.get("space") || "";
  const initialTag = searchParams.get("tag") || "";
  
  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Update URL params without full page reload
  useEffect(() => {
    const url = new URL(window.location.href);
    if (debouncedSearch) url.searchParams.set("search", debouncedSearch);
    else url.searchParams.delete("search");
    
    window.history.replaceState({}, '', url.toString());
  }, [debouncedSearch]);

  const { data: categories } = useGetWikiCategories();
  const { data: articles, isLoading } = useGetWikiArticles({
    search: debouncedSearch || undefined,
    space: initialSpace || undefined,
    category: !initialSpace ? (initialCategory || undefined) : undefined,
    tag: initialTag || undefined
  });
  
  const { data: globalJsonLd } = useGetWikiJsonLd();

  const breadcrumbsLd = useMemo(() => buildBreadcrumbs([
    { name: "Home", url: "/" },
    { name: "Wiki", url: "/wiki" },
  ]), []);

  const collectionLd = useMemo(() => ({
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": "https://aimappstore.com/wiki",
    name: "AI Hacker Wiki",
    description: "The collective's repository of knowledge. Guides, architectures, and concepts shaping the AI frontier.",
    url: "https://aimappstore.com/wiki",
    isPartOf: { "@id": "https://aimappstore.com/#website" },
  }), []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SeoHead
        title="AI Hacker Wiki"
        description="The collective's repository of knowledge. Guides, architectures, and concepts shaping the AI frontier."
        path="/wiki"
        jsonLd={[breadcrumbsLd, collectionLd]}
      />
      <Navbar />
      
      <div className="bg-secondary text-secondary-foreground border-b-4 border-black py-16 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, black 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 bg-black text-white px-3 py-1 font-mono font-bold text-sm mb-6 border-2 border-black">
                <BookOpen className="w-4 h-4" />
                KNOWLEDGE BASE
              </div>
              <h1 className="text-5xl md:text-7xl font-display font-black uppercase mb-4 tracking-tighter">AI Hacker Wiki</h1>
              <p className="font-mono text-lg md:text-xl border-l-4 border-black pl-4">
                The collective's repository of knowledge. Guides, architectures, and concepts shaping the AI frontier.
              </p>
            </div>
            
            {globalJsonLd && (
              <div className="hidden md:block">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="bg-card text-card-foreground border-4 border-black p-4 rotate-3 hover:rotate-0 transition-transform shadow-sm cursor-help">
                      <div className="flex items-center gap-2 font-display font-black text-xl border-b-2 border-black pb-2 mb-2">
                        <Database className="w-6 h-6 text-primary" /> JSON-LD Ready
                      </div>
                      <p className="font-mono text-xs">Structured data available for AI crawlers</p>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs font-mono text-xs">
                    This wiki exports full semantic schema.org data for consumption by other agents.
                  </TooltipContent>
                </Tooltip>
              </div>
            )}
          </div>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-12">
          
          {/* Sidebar */}
          <div className="w-full lg:w-64 shrink-0 space-y-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/50" />
              <Input 
                placeholder="Search wiki..." 
                className="w-full border-2 border-black rounded-none h-12 pl-9 font-mono shadow-xs focus-visible:ring-0 focus-visible:shadow-none"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div>
              <h3 className="font-display font-bold text-xl uppercase mb-4 flex items-center gap-2 border-b-2 border-black pb-2">
                <FolderTree className="w-5 h-5" /> Categories
              </h3>
              <ul className="space-y-2 font-mono">
                <li>
                  <Link href="/wiki" className={`block hover:text-primary transition-colors ${!initialCategory ? 'font-bold text-primary before:content-["_>_"]' : 'text-muted-foreground'}`}>
                    All Articles
                  </Link>
                </li>
                {categories?.map(c => (
                  <li key={c.slug}>
                    <Link href={`/wiki?category=${c.slug}`} className={`block hover:text-primary transition-colors flex justify-between items-center ${initialCategory === c.slug ? 'font-bold text-primary before:content-["_>_"]' : 'text-muted-foreground'}`}>
                      <span>{c.name}</span>
                      <span className="text-xs bg-muted px-1 border border-black/10">{c.count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            
            {(initialCategory || initialSpace || initialTag || debouncedSearch) && (
              <Button variant="outline" asChild className="w-full border-2 border-black rounded-none font-mono font-bold">
                <Link href="/wiki">Clear Filters</Link>
              </Button>
            )}
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {initialTag && (
              <div className="mb-6 inline-flex items-center gap-2 bg-accent border-2 border-black px-4 py-2 font-mono font-bold">
                <Hash className="w-5 h-5" /> Tagged: {initialTag}
              </div>
            )}
            
            {initialCategory && categories && (
              <div className="mb-6">
                <h2 className="text-3xl font-display font-black uppercase mb-2">{categories.find(c => c.slug === initialCategory)?.name}</h2>
                <p className="font-mono text-muted-foreground">{categories.find(c => c.slug === initialCategory)?.description}</p>
              </div>
            )}

            {isLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-32 w-full rounded-none border-2 border-black" />
                ))}
              </div>
            ) : articles && articles.length > 0 ? (
              <div className="space-y-6">
                {articles.map(article => (
                  <Link key={article.id} href={`/wiki/${article.slug}`}>
                    <div className="group border-2 border-black p-6 bg-card hover-elevate transition-all cursor-pointer block h-full shadow-sm">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 shrink-0 bg-muted border-2 border-black flex items-center justify-center text-2xl group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                          {article.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <Badge variant="outline" className="rounded-none border-black font-mono text-xs">{article.category}</Badge>
                            <span className="font-mono text-xs text-muted-foreground">{new Date(article.lastUpdated).toLocaleDateString()}</span>
                          </div>
                          <h3 className="text-2xl font-display font-bold mb-2 group-hover:text-primary transition-colors truncate">{article.title}</h3>
                          <p className="font-sans text-muted-foreground mb-4 line-clamp-2">{article.summary}</p>
                          <div className="flex flex-wrap gap-2">
                            {article.tags.map(tag => (
                              <span key={tag} className="font-mono text-xs bg-accent text-accent-foreground px-1 border border-black/20">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="py-24 text-center border-4 border-dashed border-black/20 bg-muted">
                <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-2xl font-display font-bold mb-2">No articles found</h3>
                <p className="font-mono text-muted-foreground">Try adjusting your search terms.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

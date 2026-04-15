import { useGetWikiArticle, useGetGlossary, getGetWikiArticleQueryKey, getGetGlossaryQueryKey } from "@workspace/api-client-react";
import { Navbar, Footer } from "@/components/layout";
import { ListingCard } from "@/components/listing-card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useRoute, Link } from "wouter";
import { AlertCircle, Calendar, Eye, Hash, ArrowLeft, Database, BookOpen, BookA, Link2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useMemo, useCallback, type ReactNode } from "react";
import { SeoHead, buildBreadcrumbs, detectFaqFromContent } from "@/components/seo-head";
import type { GlossaryTerm } from "@workspace/api-client-react";

export default function WikiArticle() {
  const [, params] = useRoute("/wiki/:slug");
  const slug = params?.slug || "";

  const { data: article, isLoading, error } = useGetWikiArticle(slug, {
    query: { enabled: !!slug, queryKey: getGetWikiArticleQueryKey(slug) }
  });

  const spaceSlug = article?.spaceSlug ?? "";
  const glossaryParams = { space: spaceSlug };
  const { data: glossaryTerms } = useGetGlossary(
    glossaryParams,
    { query: { enabled: !!spaceSlug, queryKey: getGetGlossaryQueryKey(glossaryParams) } }
  );

  const glossaryMap = useMemo(() => {
    if (!glossaryTerms || glossaryTerms.length === 0) return new Map<string, GlossaryTerm>();
    const map = new Map<string, GlossaryTerm>();
    for (const t of glossaryTerms) {
      map.set(t.term.toLowerCase(), t);
    }
    return map;
  }, [glossaryTerms]);

  const glossaryRegex = useMemo(() => {
    if (glossaryMap.size === 0) return null;
    const terms = Array.from(glossaryMap.keys())
      .sort((a, b) => b.length - a.length)
      .map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return new RegExp(`\\b(${terms.join('|')})\\b`, 'gi');
  }, [glossaryMap]);

  const renderTextWithTooltips = useCallback((text: string): ReactNode[] => {
    if (!glossaryRegex || glossaryMap.size === 0) return [text];
    const parts: ReactNode[] = [];
    let lastIndex = 0;
    const matched = new Set<string>();
    let match: RegExpExecArray | null;
    glossaryRegex.lastIndex = 0;
    while ((match = glossaryRegex.exec(text)) !== null) {
      const termKey = match[1].toLowerCase();
      if (matched.has(termKey)) continue;
      matched.add(termKey);
      const term = glossaryMap.get(termKey);
      if (!term) continue;
      if (match.index > lastIndex) {
        parts.push(text.slice(lastIndex, match.index));
      }
      parts.push(
        <Tooltip key={`tooltip-${term.slug}-${match.index}`}>
          <TooltipTrigger asChild>
            <Link href={`/glossary/${term.slug}`}>
              <span className="border-b-2 border-dotted border-primary/40 cursor-help hover:border-primary hover:text-primary transition-colors">
                {match[1]}
              </span>
            </Link>
          </TooltipTrigger>
          <TooltipContent className="max-w-xs font-sans text-sm p-3">
            <p className="font-bold mb-1">{term.term}</p>
            <p className="text-muted-foreground text-xs">{term.definition}</p>
          </TooltipContent>
        </Tooltip>
      );
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }
    return parts.length > 0 ? parts : [text];
  }, [glossaryRegex, glossaryMap]);

  const relatedArticleSlugs = useMemo(() => {
    return new Set((article?.relatedArticles ?? []).map(a => a.slug));
  }, [article]);

  const crossRefs = useMemo(() => {
    return (article?.crossReferences ?? []).filter(
      r => !(r.type === "wiki" && relatedArticleSlugs.has(r.slug))
    );
  }, [article, relatedArticleSlugs]);

  const breadcrumbsLd = useMemo(() => {
    if (!article) return null;
    return buildBreadcrumbs([
      { name: "Home", url: "/" },
      { name: "Knowledge Hub", url: "/knowledge" },
      { name: "Wiki", url: "/wiki" },
      { name: article.title, url: `/wiki/${article.slug}` },
    ]);
  }, [article]);

  const seoJsonLd = useMemo(() => {
    if (!article || !breadcrumbsLd) return [];
    const items: Record<string, unknown>[] = [];
    if (article.jsonLd) items.push(article.jsonLd as Record<string, unknown>);
    items.push(breadcrumbsLd);
    const faqs = detectFaqFromContent(article.content);
    if (faqs) {
      items.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      });
    }
    return items;
  }, [article, breadcrumbsLd]);

  const processChildren = useCallback((children: ReactNode): ReactNode => {
    if (!glossaryRegex) return children;
    if (typeof children === "string") {
      return <>{renderTextWithTooltips(children)}</>;
    }
    if (Array.isArray(children)) {
      return children.map((child, i) => {
        if (typeof child === "string") {
          return <span key={i}>{renderTextWithTooltips(child)}</span>;
        }
        return child;
      });
    }
    return children;
  }, [glossaryRegex, renderTextWithTooltips]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-24 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
            <div className="lg:col-span-3 space-y-6">
              <Skeleton className="h-16 w-3/4" />
              <Skeleton className="h-6 w-1/4 mb-12" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
            <div>
              <Skeleton className="h-64 w-full rounded-none border-2 border-black" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center font-mono p-12 border-4 border-black bg-card">
            <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Article Not Found</h1>
            <p className="text-muted-foreground mb-6">The knowledge you seek is not in this collective.</p>
            <Link href="/wiki" className="text-primary hover:underline flex items-center justify-center gap-2">
              <ArrowLeft className="w-4 h-4" /> Back to Wiki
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
        title={article.title}
        description={article.summary}
        path={`/wiki/${article.slug}`}
        type="article"
        keywords={article.tags}
        modifiedTime={article.lastUpdated}
        jsonLd={seoJsonLd}
      />
      <Navbar />

      <div className="bg-muted border-b-4 border-black py-8 lg:py-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, black 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>
        <div className="container mx-auto px-4 relative z-10">
          <Link href="/wiki" className="inline-flex items-center gap-2 font-mono text-sm font-bold hover:text-primary transition-colors mb-8 bg-white px-3 py-1 border-2 border-black shadow-sm">
            <ArrowLeft className="w-4 h-4" /> Back to Wiki
          </Link>
          
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="w-20 h-20 bg-primary border-4 border-black flex items-center justify-center text-4xl shrink-0 text-primary-foreground transform -rotate-6 shadow-sm">
              {article.icon}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <Badge variant="outline" className="rounded-none border-black font-mono text-sm bg-white">{article.category}</Badge>
                {article.jsonLd && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Badge className="rounded-none border-black font-mono text-xs cursor-help bg-[#F9A826] text-black hover:bg-[#F9A826]">
                        <Database className="w-3 h-3 mr-1" /> JSON-LD
                      </Badge>
                    </TooltipTrigger>
                    <TooltipContent className="font-mono text-xs max-w-xs">
                      This article exports structured schema.org data for AI agents to consume.
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>
              <h1 className="text-4xl md:text-6xl font-display font-black uppercase tracking-tight mb-4">{article.title}</h1>
              <p className="text-xl md:text-2xl font-mono text-muted-foreground max-w-3xl border-l-4 border-black pl-4">{article.summary}</p>
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-12">
          
          {/* Main Article Content */}
          <div className="lg:col-span-3 lg:w-3/4">
            <div className="flex flex-wrap items-center gap-6 mb-8 pb-4 border-b-2 border-black/10 font-mono text-sm text-muted-foreground">
              <span className="flex items-center gap-2"><Calendar className="w-4 h-4" /> Updated: {new Date(article.lastUpdated).toLocaleDateString()}</span>
              <span className="flex items-center gap-2"><Eye className="w-4 h-4" /> {article.viewCount} views</span>
            </div>

            <article className="prose prose-lg prose-neutral max-w-none font-sans 
              prose-h1:font-display prose-h1:font-black prose-h1:uppercase prose-h1:tracking-tight 
              prose-h2:font-display prose-h2:font-bold prose-h2:uppercase prose-h2:border-b-2 prose-h2:border-black prose-h2:pb-2 
              prose-h3:font-display prose-h3:font-bold 
              prose-a:text-primary prose-a:font-bold prose-a:underline prose-a:decoration-2 prose-a:underline-offset-2 hover:prose-a:text-black
              prose-code:font-mono prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:border prose-code:border-black/20 prose-code:rounded-none
              prose-pre:bg-card prose-pre:border-4 prose-pre:border-black prose-pre:rounded-none prose-pre:text-foreground
              prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:bg-muted prose-blockquote:py-1 prose-blockquote:pr-4 prose-blockquote:not-italic
              prose-img:border-4 prose-img:border-black prose-img:rounded-none">
              <ReactMarkdown
                components={{
                  p: ({ children }) => {
                    const processed = processChildren(children);
                    return <p>{processed}</p>;
                  },
                  li: ({ children }) => {
                    const processed = processChildren(children);
                    return <li>{processed}</li>;
                  },
                }}
              >{article.content}</ReactMarkdown>
            </article>

            <div className="mt-12 pt-8 border-t-4 border-black">
              <h3 className="font-display font-bold text-xl mb-4 flex items-center gap-2"><Hash className="w-5 h-5" /> Tags</h3>
              <div className="flex flex-wrap gap-2">
                {article.tags.map(tag => (
                  <Link key={tag} href={`/wiki?tag=${tag}`}>
                    <Badge variant="outline" className="rounded-none border-black hover:bg-primary hover:text-primary-foreground hover:border-primary cursor-pointer transition-colors font-mono font-bold px-3 py-1">
                      {tag}
                    </Badge>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:w-1/4 space-y-8">
            
            {article.relatedArticles && article.relatedArticles.length > 0 && (
              <div className="bg-card border-4 border-black p-6 shadow-sm relative">
                <div className="absolute top-0 right-0 w-10 h-10 border-b-4 border-l-4 border-black bg-accent flex items-center justify-center transform translate-x-2 -translate-y-2">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-xl mb-4 border-b-2 border-black pb-2 uppercase">Related Articles</h3>
                <ul className="space-y-3 font-mono text-sm">
                  {article.relatedArticles.map(related => (
                    <li key={related.slug}>
                      <Link href={`/wiki/${related.slug}`} className="hover:text-primary transition-colors flex items-start gap-2 group">
                        <span className="text-primary mt-1 opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                        <span className="group-hover:underline underline-offset-4 decoration-2">{related.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {article.relatedListings && article.relatedListings.length > 0 && (
              <div>
                <h3 className="font-display font-bold text-xl mb-4 flex items-center gap-2 uppercase tracking-tight">
                  Related Tools
                </h3>
                <div className="space-y-4">
                  {article.relatedListings.map(listing => (
                    <ListingCard key={listing.id} listing={listing} />
                  ))}
                </div>
              </div>
            )}

            {crossRefs.length > 0 && (
              <div className="bg-card border-4 border-black p-6 shadow-sm">
                <h3 className="font-display font-bold text-xl mb-4 border-b-2 border-black pb-2 uppercase flex items-center gap-2">
                  <Link2 className="w-5 h-5" /> Cross-References
                </h3>
                <div className="space-y-2">
                  {crossRefs.filter(r => r.type === "wiki").map((ref) => (
                    <Link key={`wiki-${ref.slug}`} href={`/wiki/${ref.slug}`}>
                      <div className="flex items-center gap-2 p-2 hover:bg-accent transition-colors cursor-pointer font-mono text-sm">
                        <BookOpen className="w-3 h-3 text-primary shrink-0" />
                        <span className="hover:underline">{ref.slug}</span>
                      </div>
                    </Link>
                  ))}
                  {crossRefs.filter(r => r.type === "glossary").map((ref) => (
                    <Link key={`glossary-${ref.slug}`} href={`/glossary/${ref.slug}`}>
                      <div className="flex items-center gap-2 p-2 hover:bg-accent transition-colors cursor-pointer font-mono text-sm">
                        <BookA className="w-3 h-3 text-primary shrink-0" />
                        <span className="hover:underline">{ref.slug}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
            
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

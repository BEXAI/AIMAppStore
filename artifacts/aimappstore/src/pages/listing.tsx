import { 
  useGetListing, 
  useGetListingStarStatus, 
  useToggleListingStar,
  useGetWikiArticles,
  useGetGlossary,
  getGetListingQueryKey,
  getGetListingStarStatusQueryKey,
  getGetWikiArticlesQueryKey,
  getGetGlossaryQueryKey
} from "@workspace/api-client-react";
import { Navbar, Footer } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useRoute, Link } from "wouter";
import { ExternalLink, Github, Star, AlertCircle, Share2, Tag, Hash, BookOpen, BookA, Flag, Shield, Check, Download, ArrowRight } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Badge } from "@/components/ui/badge";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { useAuth } from "@clerk/react";
import { useMemo, useState, useCallback } from "react";
import { SeoHead, buildBreadcrumbs } from "@/components/seo-head";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const RELATIONSHIP_LABELS: Record<string, string> = {
  competes_with: "Competes with",
  works_with: "Works with",
  integrates_with: "Integrates with",
  part_of: "Part of",
  fork_of: "Fork of",
  same_space: "From same space",
  related: "Related",
};

export default function Listing() {
  const [, params] = useRoute("/listing/:id");
  const id = parseInt(params?.id || "0");
  const queryClient = useQueryClient();
  const { isSignedIn } = useAuth();

  const { data: listing, isLoading, error } = useGetListing(id, {
    query: { enabled: !!id, queryKey: getGetListingQueryKey(id) }
  });

  const { data: starStatus } = useGetListingStarStatus(id, {
    query: { enabled: !!id, queryKey: getGetListingStarStatusQueryKey(id) }
  });

  const toggleStar = useToggleListingStar();

  const { data: relatedData } = useQuery({
    queryKey: ["related-listings", id],
    queryFn: async () => {
      const res = await fetch(`${BASE}/api/listings/${id}/related`);
      if (!res.ok) return { related: [] };
      return res.json() as Promise<{ related: Array<{ id: number; title: string; slug: string; description: string; categorySlug: string; spaceSlug: string | null; imageUrl: string | null; starCount: number; isFree: boolean; price: string | null; isFeatured: boolean; relationship: string }> }>;
    },
    enabled: !!id,
  });

  const spaceSlug = listing?.space?.slug ?? "";
  const wikiParams = { space: spaceSlug };
  const { data: spaceArticles } = useGetWikiArticles(
    wikiParams,
    { query: { enabled: !!spaceSlug, queryKey: getGetWikiArticlesQueryKey(wikiParams) } }
  );

  const glossaryParams = { space: spaceSlug };
  const { data: spaceGlossary } = useGetGlossary(
    glossaryParams,
    { query: { enabled: !!spaceSlug, queryKey: getGetGlossaryQueryKey(glossaryParams) } }
  );

  const learnMoreArticles = useMemo(() => {
    return (spaceArticles ?? []).slice(0, 4);
  }, [spaceArticles]);

  const learnMoreTerms = useMemo(() => {
    return (spaceGlossary ?? []).slice(0, 6);
  }, [spaceGlossary]);

  const breadcrumbs = useMemo(() => {
    if (!listing) return null;
    const items = [{ name: "Home", url: "/" }, { name: "Knowledge Hub", url: "/knowledge" }, { name: "Browse", url: "/browse" }];
    if (listing.space) items.push({ name: `s/${listing.space.slug}`, url: `/s/${listing.space.slug}` });
    items.push({ name: listing.title, url: `/listing/${listing.id}` });
    return buildBreadcrumbs(items);
  }, [listing]);

  const crossRefs = useMemo(() => listing?.crossReferences ?? [], [listing]);

  const meta = useMemo(() => {
    const rawMeta = listing?.metadata as Record<string, unknown> | null;
    return rawMeta
      ? Object.fromEntries(
          Object.entries(rawMeta)
            .filter(([, v]) => typeof v === "string" || typeof v === "number" || typeof v === "boolean")
            .map(([k, v]) => [k, String(v)])
        )
      : null;
  }, [listing]);

  const seoJsonLd = useMemo(() => {
    if (!listing) return undefined;
    const items: Record<string, unknown>[] = [];
    if (listing.jsonLd) items.push(listing.jsonLd as Record<string, unknown>);
    if (breadcrumbs) items.push(breadcrumbs);
    return items.length > 0 ? items : undefined;
  }, [listing, breadcrumbs]);

  const [shareCopied, setShareCopied] = useState(false);

  const handleStar = () => {
    if (!id) return;
    toggleStar.mutate({ id }, {
      onSuccess: (newStatus) => {
        queryClient.setQueryData(getGetListingStarStatusQueryKey(id), newStatus);
        queryClient.invalidateQueries({ queryKey: ["/api/listings"] });
      }
    });
  };

  const handleShare = useCallback(() => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title: listing?.title ?? "AIMAPPSTORE", url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url).then(() => {
        setShareCopied(true);
        setTimeout(() => setShareCopied(false), 2000);
      }).catch(() => {});
    }
  }, [listing]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8">
          <Skeleton className="w-full h-96 rounded-none border-2 border-black mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-4">
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-2/3" />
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

  if (error || !listing) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
            <h1 className="text-2xl font-display font-bold">Listing Not Found</h1>
            <Button asChild variant="outline" className="mt-4 border-2 border-black rounded-none">
              <Link href="/browse">Back to Browse</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const relatedListings = relatedData?.related ?? [];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {listing && (
        <SeoHead
          title={listing.title}
          description={listing.description}
          path={`/listing/${listing.id}`}
          type="article"
          ogImage={listing.imageUrl || undefined}
          keywords={listing.tags}
          publishedTime={listing.createdAt}
          modifiedTime={listing.updatedAt}
          jsonLd={seoJsonLd}
        />
      )}
      <Navbar />
      
      <div className="w-full bg-muted border-b-4 border-black relative">
        {listing.imageUrl ? (
          <div className="h-[300px] md:h-[400px] w-full overflow-hidden">
            <img src={listing.imageUrl} alt={listing.title} loading="lazy" className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className="h-[200px] md:h-[300px] w-full flex items-center justify-center bg-black">
            <h1 className="text-6xl font-display font-black text-[hsl(225,80%,55%)]/25 uppercase tracking-widest">{listing.categorySlug}</h1>
          </div>
        )}
      </div>

      <main className="flex-1 container mx-auto px-4 py-8 -mt-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2">
            <div className="bg-card border-4 border-black p-6 md:p-8 mb-8 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    {listing.space ? (
                      <Link href={`/s/${listing.space.slug}`}>
                        <Badge className="rounded-none border-black font-mono font-bold hover:bg-primary/80 cursor-pointer flex items-center gap-1">
                          <Hash className="w-3 h-3" /> {listing.space.name}
                        </Badge>
                      </Link>
                    ) : (
                      <Badge className="rounded-none border-black font-mono font-bold">{listing.category}</Badge>
                    )}
                    {listing.isFeatured && (
                      <Badge variant="secondary" className="rounded-none border-black font-mono font-bold bg-primary text-white">FEATURED</Badge>
                    )}
                  </div>
                  <h1 className="text-3xl md:text-5xl font-display font-black">{listing.title}</h1>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-display font-black bg-accent px-4 py-2 border-2 border-black inline-block transform rotate-2">
                    {listing.isFree ? "FREE" : `$${listing.price}`}
                  </div>
                </div>
              </div>

              <p className="text-xl text-muted-foreground font-sans mb-8">
                {listing.description}
              </p>

              <div className="flex flex-wrap gap-4 border-y-2 border-black/10 py-6 mb-8 font-mono">
                {(listing.demoUrl || listing.repoUrl) ? (
                  <Button asChild size="lg" className="rounded-none border-2 border-black font-bold shadow-xs hover:translate-y-px hover:translate-x-px hover:shadow-none flex-1 sm:flex-none bg-green-600 hover:bg-green-700 text-white text-lg">
                    <a href={(listing.demoUrl || listing.repoUrl)!} target="_blank" rel="noopener noreferrer">
                      <Download className="w-5 h-5 mr-2" />
                      {listing.isFree ? "Get — Free" : `Buy — $${listing.price}`}
                    </a>
                  </Button>
                ) : (
                  <Button size="lg" disabled className="rounded-none border-2 border-black font-bold shadow-xs flex-1 sm:flex-none bg-green-600 text-white text-lg opacity-60 cursor-not-allowed">
                    <Download className="w-5 h-5 mr-2" />
                    {listing.isFree ? "Get — Free" : `Buy — $${listing.price}`}
                  </Button>
                )}
                {listing.demoUrl && (
                  <Button asChild size="lg" className="rounded-none border-2 border-black font-bold shadow-xs hover:translate-y-px hover:translate-x-px hover:shadow-none flex-1 sm:flex-none">
                    <a href={listing.demoUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-5 h-5 mr-2" /> Try Demo
                    </a>
                  </Button>
                )}
                {listing.repoUrl && (
                  <Button asChild variant="outline" size="lg" className="rounded-none border-2 border-black font-bold hover:bg-black hover:text-white transition-colors flex-1 sm:flex-none">
                    <a href={listing.repoUrl} target="_blank" rel="noopener noreferrer">
                      <Github className="w-5 h-5 mr-2" /> View Source
                    </a>
                  </Button>
                )}
                
                <div className="flex items-center gap-2 ml-auto">
                  {isSignedIn ? (
                    <Button 
                      variant="outline" 
                      size="lg" 
                      onClick={handleStar}
                      disabled={toggleStar.isPending}
                      className={`rounded-none border-2 border-black font-bold font-mono transition-colors ${
                        starStatus?.starred ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'hover:bg-accent'
                      }`}
                    >
                      <Star className={`w-5 h-5 mr-2 ${starStatus?.starred ? 'fill-current' : ''}`} /> 
                      {starStatus?.starCount ?? listing.starCount}
                    </Button>
                  ) : (
                    <Button 
                      asChild
                      variant="outline" 
                      size="lg" 
                      className="rounded-none border-2 border-black font-bold font-mono hover:bg-accent"
                    >
                      <Link href="/sign-in">
                        <Star className="w-5 h-5 mr-2" /> {listing.starCount}
                      </Link>
                    </Button>
                  )}
                </div>
              </div>

              {listing.longDescription && (
                <div className="prose prose-lg prose-neutral max-w-none font-sans mt-8">
                  <ReactMarkdown>{listing.longDescription}</ReactMarkdown>
                </div>
              )}

              {listing.screenshots && listing.screenshots.length > 0 && (
                <div className="mt-12">
                  <h3 className="text-2xl font-display font-bold mb-6 border-b-2 border-black pb-2">Screenshots</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {listing.screenshots.map((src, i) => (
                      <div key={i} className="border-2 border-black p-1 bg-white">
                        <img src={src} alt={`Screenshot ${i+1}`} loading="lazy" className="w-full h-auto object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {crossRefs.length > 0 && (
                <div className="mt-12">
                  <h3 className="text-2xl font-display font-bold mb-6 border-b-2 border-black pb-2">Cross-References</h3>
                  <div className="space-y-2">
                    {crossRefs.filter(r => r.type === "wiki").map((ref) => (
                      <Link key={`wiki-${ref.slug}`} href={`/wiki/${ref.slug}`}>
                        <div className="flex items-center gap-2 p-3 border-2 border-black bg-card hover:bg-accent transition-colors cursor-pointer font-mono text-sm">
                          <BookOpen className="w-4 h-4 text-primary shrink-0" />
                          <span className="font-bold">{ref.slug}</span>
                          <span className="text-muted-foreground text-xs ml-auto">({ref.relationship})</span>
                        </div>
                      </Link>
                    ))}
                    {crossRefs.filter(r => r.type === "glossary").map((ref) => (
                      <Link key={`glossary-${ref.slug}`} href={`/glossary/${ref.slug}`}>
                        <div className="flex items-center gap-2 p-3 border-2 border-black bg-card hover:bg-accent transition-colors cursor-pointer font-mono text-sm">
                          <BookA className="w-4 h-4 text-primary shrink-0" />
                          <span className="font-bold">{ref.slug}</span>
                          <span className="text-muted-foreground text-xs ml-auto">({ref.relationship})</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {relatedListings.length > 0 && (
              <div className="bg-card border-4 border-black p-6 md:p-8 mb-8 shadow-sm">
                <h3 className="text-2xl font-display font-bold mb-6 border-b-2 border-black pb-2">Related Tools</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {relatedListings.slice(0, 6).map((rel) => (
                    <Link key={rel.id} href={`/listing/${rel.id}`}>
                      <div className="group border-2 border-black p-4 bg-background hover-elevate transition-all cursor-pointer">
                        <div className="flex items-start gap-3">
                          {rel.imageUrl ? (
                            <img src={rel.imageUrl} alt={rel.title} loading="lazy" className="w-12 h-12 object-cover border border-black shrink-0" />
                          ) : (
                            <div className="w-12 h-12 bg-muted border border-black flex items-center justify-center shrink-0">
                              <Hash className="w-5 h-5 text-muted-foreground" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <h4 className="font-display font-bold text-sm group-hover:text-primary transition-colors truncate">{rel.title}</h4>
                            <p className="font-sans text-muted-foreground text-xs line-clamp-2 mt-1">{rel.description}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="outline" className="rounded-none border-black/40 text-[10px] font-mono px-1.5 py-0">
                                {RELATIONSHIP_LABELS[rel.relationship] ?? rel.relationship}
                              </Badge>
                              {rel.starCount > 0 && (
                                <span className="flex items-center gap-1 text-[10px] font-mono text-muted-foreground">
                                  <Star className="w-3 h-3" /> {rel.starCount}
                                </span>
                              )}
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0 mt-1" />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-card border-4 border-black p-6 shadow-sm">
              <h3 className="font-display font-bold text-xl mb-4 border-b-2 border-black pb-2">Maker</h3>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-accent border-2 border-black flex items-center justify-center font-display font-bold text-2xl overflow-hidden shrink-0">
                  {listing.sellerAvatarUrl ? (
                    <img src={listing.sellerAvatarUrl} alt={listing.sellerName} loading="lazy" className="w-full h-full object-cover" />
                  ) : (
                    listing.sellerName.substring(0, 2).toUpperCase()
                  )}
                </div>
                <div>
                  <Link href={`/profile/${listing.sellerClerkId}`} className="font-bold font-mono text-lg hover:text-primary transition-colors block">
                    {listing.sellerName}
                  </Link>
                  <Button asChild variant="link" className="p-0 h-auto font-mono text-xs text-muted-foreground hover:text-primary">
                    <Link href={`/profile/${listing.sellerClerkId}`}>View Profile →</Link>
                  </Button>
                </div>
              </div>
            </div>

            {meta && Object.keys(meta).length > 0 && (
              <div className="bg-card border-4 border-black p-6 shadow-sm font-mono text-sm">
                <h3 className="font-display font-bold text-xl mb-4 border-b-2 border-black pb-2">Specs</h3>
                <ul className="space-y-3">
                  {Object.entries(meta).map(([key, value]) => (
                    <li key={key} className="flex justify-between border-b border-black/10 pb-2">
                      <span className="text-muted-foreground capitalize">{key.replace(/_/g, " ")}</span>
                      <span className="font-bold text-right max-w-[60%]">{value}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="bg-card border-4 border-black p-6 shadow-sm font-mono text-sm">
              <h3 className="font-display font-bold text-xl mb-4 border-b-2 border-black pb-2">Details</h3>
              <ul className="space-y-3">
                {listing.space && (
                  <li className="flex justify-between border-b border-black/10 pb-2">
                    <span className="text-muted-foreground">Space</span>
                    <Link href={`/s/${listing.space.slug}`} className="font-bold hover:text-primary transition-colors flex items-center gap-1">
                      <Hash className="w-3 h-3" /> {listing.space.name}
                    </Link>
                  </li>
                )}
                <li className="flex justify-between border-b border-black/10 pb-2">
                  <span className="text-muted-foreground">Added</span>
                  <span className="font-bold">{new Date(listing.createdAt).toLocaleDateString()}</span>
                </li>
                <li className="flex justify-between border-b border-black/10 pb-2">
                  <span className="text-muted-foreground">Updated</span>
                  <span className="font-bold">{new Date(listing.updatedAt).toLocaleDateString()}</span>
                </li>
                <li className="flex justify-between border-b border-black/10 pb-2">
                  <span className="text-muted-foreground">License</span>
                  <span className="font-bold flex items-center gap-1">
                    {meta?.license ? (
                      <>
                        <Shield className="w-3 h-3 text-green-600" />
                        {meta.license}
                      </>
                    ) : (
                      "Check Source"
                    )}
                  </span>
                </li>
              </ul>
              
              <div className="mt-6">
                <h4 className="font-bold mb-3 flex items-center gap-2"><Tag className="w-4 h-4" /> Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {listing.tags.map(tag => (
                    <Link key={tag} href={`/browse?tags=${tag}`}>
                      <Badge variant="outline" className="rounded-none border-black hover:bg-black hover:text-white cursor-pointer transition-colors">
                        {tag}
                      </Badge>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            
            <Button
              variant="outline"
              onClick={handleShare}
              className="w-full rounded-none border-2 border-black font-bold font-mono py-6"
            >
              {shareCopied ? (
                <><Check className="w-4 h-4 mr-2 text-green-600" /> Link Copied!</>
              ) : (
                <><Share2 className="w-4 h-4 mr-2" /> Share Listing</>
              )}
            </Button>

            <a
              href={`mailto:dmca@aimappstore.com?subject=Content%20Report%20-%20${encodeURIComponent(listing.title)}&body=Listing%20URL%3A%20${encodeURIComponent(window.location.href)}%0A%0ADescribe%20the%20issue%3A%0A`}
              className="w-full flex items-center justify-center gap-2 rounded-none border-2 border-black/30 font-mono text-xs py-3 text-muted-foreground hover:text-destructive hover:border-destructive transition-colors"
            >
              <Flag className="w-3 h-3" /> Report Content
            </a>
          </div>
        </div>

        {(learnMoreArticles.length > 0 || learnMoreTerms.length > 0) && listing.space && (
          <div className="mt-12 pt-8 border-t-4 border-black">
            <h2 className="text-3xl font-display font-black uppercase mb-8 flex items-center gap-3">
              <BookOpen className="w-8 h-8" /> Learn More about {listing.space.name}
            </h2>

            {learnMoreArticles.length > 0 && (
              <div className="mb-8">
                <h3 className="font-display font-bold text-xl mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary" /> Wiki Articles
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {learnMoreArticles.map((article) => (
                    <Link key={article.id} href={`/wiki/${article.slug}`}>
                      <div className="group border-2 border-black p-5 bg-card hover-elevate transition-all cursor-pointer shadow-sm">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="rounded-none border-black font-mono text-xs">{article.category}</Badge>
                          <span className="font-mono text-xs text-muted-foreground">{article.viewCount} views</span>
                        </div>
                        <h4 className="text-lg font-display font-bold mb-1 group-hover:text-primary transition-colors">{article.title}</h4>
                        <p className="font-sans text-muted-foreground text-sm line-clamp-2">{article.summary}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {learnMoreTerms.length > 0 && (
              <div>
                <h3 className="font-display font-bold text-xl mb-4 flex items-center gap-2">
                  <BookA className="w-5 h-5 text-primary" /> Glossary Terms
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {learnMoreTerms.map((term) => (
                    <Link key={term.id} href={`/glossary/${term.slug}`}>
                      <div className="group border-2 border-black p-3 bg-card hover-elevate transition-all cursor-pointer">
                        <h4 className="font-display font-bold text-sm group-hover:text-primary transition-colors">{term.term}</h4>
                        <p className="font-sans text-muted-foreground text-xs line-clamp-2">{term.definition}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

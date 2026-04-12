import { useGetGlossary, useGetSpaces } from "@workspace/api-client-react";
import { Navbar, Footer } from "@/components/layout";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "wouter";
import { useState, useEffect, useMemo } from "react";
import { Search, BookA, Hash } from "lucide-react";
import { SeoHead, buildBreadcrumbs } from "@/components/seo-head";

export default function GlossaryPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [spaceFilter, setSpaceFilter] = useState("all");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: terms, isLoading } = useGetGlossary({
    search: debouncedSearch || undefined,
    space: spaceFilter !== "all" ? spaceFilter : undefined,
  });

  const { data: spaces } = useGetSpaces();

  const grouped = new Map<string, typeof terms>();
  if (terms) {
    for (const term of terms) {
      const letter = term.term[0].toUpperCase();
      if (!grouped.has(letter)) grouped.set(letter, []);
      grouped.get(letter)!.push(term);
    }
  }
  const sortedLetters = [...grouped.keys()].sort();

  const breadcrumbsLd = useMemo(() => buildBreadcrumbs([
    { name: "Home", url: "/" },
    { name: "Glossary", url: "/glossary" },
  ]), []);

  const collectionLd = useMemo(() => ({
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": "https://aimappstore.com/glossary",
    name: "AI Glossary",
    description: "The definitive dictionary of AI terminology.",
    url: "https://aimappstore.com/glossary",
    isPartOf: { "@id": "https://aimappstore.com/#website" },
  }), []);

  const glossaryLd = useMemo(() => {
    if (!terms || terms.length === 0) return null;
    return {
      "@context": "https://schema.org",
      "@type": "DefinedTermSet",
      "@id": "https://aimappstore.com/glossary#termset",
      name: "AI Glossary",
      description: "The definitive dictionary of AI terminology.",
      url: "https://aimappstore.com/glossary",
      hasDefinedTerm: terms.slice(0, 50).map((t) => ({
        "@type": "DefinedTerm",
        name: t.term,
        description: t.definition,
        url: `https://aimappstore.com/glossary/${t.slug}`,
      })),
    };
  }, [terms]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SeoHead
        title="AI Glossary"
        description="The definitive dictionary of AI terminology. Short, LLM-optimized definitions for every concept."
        path="/glossary"
        jsonLd={glossaryLd ? [breadcrumbsLd, collectionLd, glossaryLd] : [breadcrumbsLd, collectionLd]}
      />
      <Navbar />

      <div className="bg-secondary text-secondary-foreground border-b-4 border-black py-16 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, black 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-black text-white px-3 py-1 font-mono font-bold text-sm mb-6 border-2 border-black">
              <BookA className="w-4 h-4" />
              GLOSSARY
            </div>
            <h1 className="text-5xl md:text-7xl font-display font-black uppercase mb-4 tracking-tighter">AI Glossary</h1>
            <p className="font-mono text-lg md:text-xl border-l-4 border-black pl-4">
              The definitive dictionary of AI terminology. Short, LLM-optimized definitions for every concept.
            </p>
          </div>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row gap-4 mb-10">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/50" />
            <Input
              placeholder="Search terms..."
              className="w-full border-2 border-black rounded-none h-12 pl-9 font-mono"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="w-full md:w-56">
            <Select value={spaceFilter} onValueChange={setSpaceFilter}>
              <SelectTrigger className="border-2 border-black rounded-none h-12 font-mono">
                <SelectValue placeholder="Filter by space" />
              </SelectTrigger>
              <SelectContent className="rounded-none border-2 border-black font-mono">
                <SelectItem value="all">All Spaces</SelectItem>
                {spaces?.map((s) => (
                  <SelectItem key={s.slug} value={s.slug}>
                    s/{s.slug}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {sortedLetters.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8 border-b-2 border-black/10 pb-4">
            {sortedLetters.map((letter) => (
              <a
                key={letter}
                href={`#letter-${letter}`}
                className="w-10 h-10 flex items-center justify-center border-2 border-black font-display font-bold text-lg hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                {letter}
              </a>
            ))}
          </div>
        )}

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(10)].map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-none border-2 border-black" />
            ))}
          </div>
        ) : terms && terms.length > 0 ? (
          <div className="space-y-12">
            {sortedLetters.map((letter) => (
              <section key={letter} id={`letter-${letter}`}>
                <h2 className="text-4xl font-display font-black mb-6 border-b-4 border-black pb-2">{letter}</h2>
                <div className="space-y-4">
                  {grouped.get(letter)!.map((term) => (
                    <div key={term.id} className="border-2 border-black p-5 bg-card shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <Link href={`/glossary/${term.slug}`}>
                            <h3 className="text-xl font-display font-bold hover:text-primary transition-colors cursor-pointer">{term.term}</h3>
                          </Link>
                            {term.spaceSlug && (
                              <Link href={`/s/${term.spaceSlug}`}>
                                <Badge variant="outline" className="rounded-none border-black font-mono text-xs hover:bg-primary hover:text-primary-foreground cursor-pointer transition-colors">
                                  <Hash className="w-3 h-3 mr-1" />
                                  {term.spaceSlug}
                                </Badge>
                              </Link>
                            )}
                          </div>
                          <p className="font-sans text-muted-foreground leading-relaxed">{term.definition}</p>
                          {term.relatedWikiSlugs.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-3">
                              {term.relatedWikiSlugs.map((wikiSlug) => (
                                <Link key={wikiSlug} href={`/wiki/${wikiSlug}`}>
                                  <span className="font-mono text-xs text-primary hover:underline cursor-pointer">
                                    → {wikiSlug}
                                  </span>
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="py-24 text-center border-4 border-dashed border-black/20 bg-muted">
            <BookA className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-2xl font-display font-bold mb-2">No terms found</h3>
            <p className="font-mono text-muted-foreground">Try adjusting your search.</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

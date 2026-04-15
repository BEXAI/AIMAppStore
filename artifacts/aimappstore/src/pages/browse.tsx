import { useGetListings, useGetSpaces } from "@workspace/api-client-react";
import { Navbar, Footer } from "@/components/layout";
import { ListingCard } from "@/components/listing-card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "wouter";
import { useState, useEffect, useCallback, useMemo, KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { X, Plus } from "lucide-react";
import { SeoHead, buildBreadcrumbs } from "@/components/seo-head";

function parseTags(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i);
}

export default function Browse() {
  const [location] = useLocation();

  const readParams = useCallback(() => {
    const sp = new URLSearchParams(window.location.search);
    return {
      search: sp.get("search") || "",
      category: sp.get("space") || sp.get("category") || "all",
      sort: sp.get("sort") || "newest",
      tags: parseTags(sp.get("tags")),
      minPrice: sp.get("minPrice") || "",
      maxPrice: sp.get("maxPrice") || "",
    };
  }, []);

  const init = readParams();

  const [search, setSearch] = useState(init.search);
  const [category, setCategory] = useState(init.category);
  const [sort, setSort] = useState(init.sort);
  const [activeTags, setActiveTags] = useState<string[]>(init.tags);
  const [minPrice, setMinPrice] = useState(init.minPrice);
  const [maxPrice, setMaxPrice] = useState(init.maxPrice);
  const [tagInput, setTagInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  useEffect(() => {
    const updated = readParams();
    setSearch(updated.search);
    setCategory(updated.category);
    setSort(updated.sort);
    setActiveTags(updated.tags);
    setMinPrice(updated.minPrice);
    setMaxPrice(updated.maxPrice);
    setDebouncedSearch(updated.search);
  }, [location, readParams]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (debouncedSearch) url.searchParams.set("search", debouncedSearch);
    else url.searchParams.delete("search");

    if (category !== "all") url.searchParams.set("space", category);
    else url.searchParams.delete("space");
    url.searchParams.delete("category");

    if (sort !== "newest") url.searchParams.set("sort", sort);
    else url.searchParams.delete("sort");

    if (activeTags.length > 0) url.searchParams.set("tags", activeTags.join(","));
    else url.searchParams.delete("tags");

    if (minPrice) url.searchParams.set("minPrice", minPrice);
    else url.searchParams.delete("minPrice");

    if (maxPrice) url.searchParams.set("maxPrice", maxPrice);
    else url.searchParams.delete("maxPrice");

    window.history.replaceState({}, "", url.toString());
  }, [debouncedSearch, category, sort, activeTags, minPrice, maxPrice]);

  const addTag = (raw: string) => {
    const tag = raw.trim().toLowerCase();
    if (tag && !activeTags.includes(tag)) {
      setActiveTags((prev) => [...prev, tag]);
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    setActiveTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(tagInput);
    }
  };

  const { data: spaces } = useGetSpaces();

  const { data: listingsResponse, isLoading } = useGetListings({
    search: debouncedSearch || undefined,
    space: category !== "all" ? category : undefined,
    tags: activeTags.length > 0 ? activeTags.join(",") : undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    sort: sort as "newest" | "oldest" | "popular" | "trending" | "price_asc" | "price_desc",
    limit: 20,
  });

  const breadcrumbs = useMemo(() => buildBreadcrumbs([
    { name: "Home", url: "/" },
    { name: "Browse", url: "/browse" },
  ]), []);

  const browseLd = useMemo(() => {
    const items: Record<string, unknown>[] = [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "@id": "https://aimappstore.com/browse",
        name: "Browse AI Tools",
        description: "Browse all AI Agents, Kalshi Bots, Vibe-Coded Apps, and AI Assistants on AIMAPPSTORE.",
        url: "https://aimappstore.com/browse",
        isPartOf: { "@id": "https://aimappstore.com/#website" },
      },
    ];
    if (listingsResponse?.listings && listingsResponse.listings.length > 0) {
      items.push({
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "AI Tools",
        numberOfItems: listingsResponse.total ?? listingsResponse.listings.length,
        itemListElement: listingsResponse.listings.map((l, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: l.title,
          url: `https://aimappstore.com/listing/${l.id}`,
        })),
      });
    }
    return items;
  }, [listingsResponse]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SeoHead
        title="Browse AI Tools"
        description="Browse all AI Agents, Kalshi Bots, Vibe-Coded Apps, and AI Assistants on AIMAPPSTORE."
        path="/browse"
        keywords={["browse AI tools", "AI agents", "Kalshi bots", "vibe-coded apps", "AI assistants", "AI marketplace"]}
        jsonLd={[breadcrumbs, ...browseLd]}
      />
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8 border-b-4 border-black pb-8">
          <h1 className="text-4xl font-display font-black uppercase mb-6">Browse Tools</h1>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search..."
                className="w-full border-2 border-black rounded-none h-12 font-mono"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="w-full md:w-48">
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="border-2 border-black rounded-none h-12 font-mono">
                  <SelectValue placeholder="Space" />
                </SelectTrigger>
                <SelectContent className="rounded-none border-2 border-black font-mono max-h-72">
                  <SelectItem value="all">All Spaces</SelectItem>
                  {spaces?.map((s) => (
                    <SelectItem key={s.slug} value={s.slug}>
                      s/{s.slug}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-full md:w-48">
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="border-2 border-black rounded-none h-12 font-mono">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent className="rounded-none border-2 border-black font-mono">
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="popular">Most Starred</SelectItem>
                  <SelectItem value="trending">Trending</SelectItem>
                  <SelectItem value="price_asc">Price: Low to High</SelectItem>
                  <SelectItem value="price_desc">Price: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-4 mt-4">
            <div className="flex-1 flex gap-2">
              <Input
                placeholder="Add tag filter (press Enter)"
                className="border-2 border-black rounded-none h-12 font-mono"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
              />
              <Button
                variant="outline"
                className="border-2 border-black rounded-none h-12 px-4 font-mono"
                onClick={() => addTag(tagInput)}
                disabled={!tagInput.trim()}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="w-full md:w-48">
              <Input
                type="number"
                placeholder="Min price"
                className="border-2 border-black rounded-none h-12 font-mono"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
            </div>
            <div className="w-full md:w-48">
              <Input
                type="number"
                placeholder="Max price"
                className="border-2 border-black rounded-none h-12 font-mono"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
          </div>

          {activeTags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              <span className="font-mono text-sm text-muted-foreground self-center">Tags:</span>
              {activeTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => removeTag(tag)}
                  className="flex items-center gap-1 px-3 py-1 bg-purple-600 text-white text-xs font-mono font-bold uppercase border-2 border-black hover:bg-purple-700 transition-colors"
                >
                  {tag}
                  <X className="w-3 h-3" />
                </button>
              ))}
              <button
                onClick={() => setActiveTags([])}
                className="px-3 py-1 text-xs font-mono font-bold uppercase border-2 border-black hover:bg-black hover:text-white transition-colors"
              >
                Clear Tags
              </button>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="h-80 w-full rounded-none border-2 border-black" />
            ))}
          </div>
        ) : listingsResponse?.listings && listingsResponse.listings.length > 0 ? (
          <>
            <div className="mb-4 font-mono text-sm text-muted-foreground">
              Showing {listingsResponse.listings.length} of {listingsResponse.total} results
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {listingsResponse.listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          </>
        ) : (
          <div className="py-24 text-center border-2 border-dashed border-black/20">
            <h3 className="text-2xl font-display font-bold mb-2">No tools found</h3>
            <p className="font-mono text-muted-foreground mb-6">Try adjusting your search or filters.</p>
            <Button
              variant="outline"
              className="border-2 border-black rounded-none font-mono font-bold"
              onClick={() => {
                setSearch("");
                setCategory("all");
                setSort("newest");
                setActiveTags([]);
                setMinPrice("");
                setMaxPrice("");
              }}
            >
              Clear Filters
            </Button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

import { useGetListings, useGetCategories } from "@workspace/api-client-react";
import { Navbar, Footer } from "@/components/layout";
import { ListingCard } from "@/components/listing-card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Browse() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  
  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category") || "all";
  const initialSort = searchParams.get("sort") || "newest";
  
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState(initialSort);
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
    
    if (category !== "all") url.searchParams.set("category", category);
    else url.searchParams.delete("category");
    
    if (sort !== "newest") url.searchParams.set("sort", sort);
    else url.searchParams.delete("sort");
    
    window.history.replaceState({}, '', url.toString());
  }, [debouncedSearch, category, sort]);

  const { data: categories } = useGetCategories();
  
  const { data: listingsResponse, isLoading } = useGetListings({
    search: debouncedSearch || undefined,
    category: category !== "all" ? category : undefined,
    sort: sort as "newest" | "oldest" | "popular" | "trending" | "price_asc" | "price_desc",
    limit: 20
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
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
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent className="rounded-none border-2 border-black font-mono">
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories?.map(c => (
                    <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>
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
              onClick={() => { setSearch(""); setCategory("all"); setSort("newest"); }}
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

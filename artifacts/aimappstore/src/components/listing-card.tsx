import { memo } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Hash, Shield } from "lucide-react";
import type { Listing } from "@workspace/api-client-react";

export const ListingCard = memo(function ListingCard({ listing }: { listing: Listing }) {
  const meta = listing.metadata as Record<string, unknown> | null;
  const license = typeof meta?.license === "string" ? meta.license : undefined;

  return (
    <Link href={`/listing/${listing.id}`}>
      <Card className="h-full flex flex-col hover-elevate transition-all border-2 border-black rounded-none group overflow-hidden bg-card relative">
        <CardHeader className="p-0 border-b-2 border-black relative aspect-video bg-muted overflow-hidden">
          {listing.imageUrl ? (
            <img 
              src={listing.imageUrl} 
              alt={listing.title} 
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center font-display font-bold text-4xl text-[hsl(225,80%,42%)]/20 group-hover:scale-105 transition-transform duration-500">
              {listing.categorySlug.toUpperCase()}
            </div>
          )}
          {listing.isFeatured && (
            <div className="absolute top-2 left-2 bg-primary text-primary-foreground px-2 py-1 text-xs font-bold font-mono border-2 border-black">
              FEATURED
            </div>
          )}
          <div className="absolute top-2 right-2 bg-white text-black px-2 py-1 text-xs font-bold font-mono border-2 border-black flex items-center gap-1">
            <Star className="w-3 h-3 fill-black" /> {listing.starCount}
          </div>
          {license && (
            <div className="absolute bottom-2 left-2 bg-green-600 text-white px-2 py-0.5 text-[10px] font-bold font-mono border border-green-800 flex items-center gap-1">
              <Shield className="w-2.5 h-2.5" /> {license}
            </div>
          )}
        </CardHeader>
        <CardContent className="p-4 flex-1">
          <div className="flex justify-between items-start gap-2 mb-2">
            <h3 className="font-bold text-lg font-display line-clamp-1 group-hover:text-primary transition-colors">{listing.title}</h3>
            <Badge variant="outline" className="border-black rounded-none shrink-0 font-mono text-xs font-bold bg-secondary text-secondary-foreground">
              {listing.isFree ? "FREE" : `$${listing.price}`}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2 font-sans mb-4">
            {listing.description}
          </p>
          <div className="flex flex-wrap gap-1 mt-auto">
            {listing.tags.slice(0, 3).map(tag => (
              <span key={tag} className="text-[10px] font-mono bg-accent text-accent-foreground px-1 border border-black/20">
                #{tag}
              </span>
            ))}
          </div>
        </CardContent>
        <CardFooter className="p-4 pt-0 border-t-2 border-black/10 mt-auto flex items-center justify-between text-xs font-mono text-muted-foreground">
          <span className="truncate pr-2 text-black font-bold">by {listing.sellerName}</span>
          {listing.space ? (
            <span className="shrink-0 flex items-center gap-1">
              <Hash className="w-3 h-3" />
              {listing.space.slug}
            </span>
          ) : (
            <span className="shrink-0">{listing.category}</span>
          )}
        </CardFooter>
      </Card>
    </Link>
  );
});

import { useGetProfile, getGetProfileQueryKey } from "@workspace/api-client-react";
import { Navbar, Footer } from "@/components/layout";
import { SeoHead } from "@/components/seo-head";
import { ListingCard } from "@/components/listing-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useRoute } from "wouter";
import { Github, Globe, Star, MapPin, Calendar, Award } from "lucide-react";
import { AlertCircle } from "lucide-react";

export default function Profile() {
  const [, params] = useRoute("/profile/:clerkUserId");
  const clerkUserId = params?.clerkUserId;

  const { data: profile, isLoading, error } = useGetProfile(clerkUserId || "", {
    query: { enabled: !!clerkUserId, queryKey: getGetProfileQueryKey(clerkUserId || "") }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-16">
          <Skeleton className="w-full h-64 border-2 border-black rounded-none mb-12" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-80 w-full rounded-none border-2 border-black" />
            ))}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center font-mono p-12 border-4 border-black bg-card">
            <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Profile Not Found</h1>
            <p className="text-muted-foreground">The user you're looking for doesn't exist.</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SeoHead
        title={profile.displayName}
        description={profile.bio || `${profile.displayName}'s profile on AIMAPPSTORE.`}
        path={`/profile/${clerkUserId}`}
      />
      <Navbar />
      
      <main className="flex-1">
        <div className="bg-primary pt-16 pb-8 border-b-4 border-black relative overflow-hidden text-primary-foreground">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(45deg, #000 25%, transparent 25%, transparent 75%, #000 75%, #000), linear-gradient(45deg, #000 25%, transparent 25%, transparent 75%, #000 75%, #000)', backgroundSize: '40px 40px', backgroundPosition: '0 0, 20px 20px' }}></div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="flex flex-col md:flex-row gap-8 items-end transform translate-y-16">
              <div className="w-32 h-32 md:w-48 md:h-48 bg-white border-4 border-black flex items-center justify-center font-display font-black text-6xl text-black overflow-hidden shrink-0 shadow-sm">
                {profile.avatarUrl ? (
                  <img src={profile.avatarUrl} alt={profile.displayName} loading="lazy" className="w-full h-full object-cover" />
                ) : (
                  profile.displayName.substring(0, 2).toUpperCase()
                )}
              </div>
              
              <div className="flex-1 pb-4 bg-black/80 md:bg-transparent p-4 md:p-0 border-4 border-black md:border-none w-full md:w-auto mt-4 md:mt-0 backdrop-blur-sm md:backdrop-blur-none">
                <h1 className="text-4xl md:text-6xl font-display font-black uppercase tracking-tight mb-2 md:text-black md:drop-shadow-[2px_2px_0px_white]">
                  {profile.displayName}
                </h1>
                {profile.bio && (
                  <p className="text-lg font-mono md:text-white max-w-2xl mb-4">{profile.bio}</p>
                )}
                
                <div className="flex flex-wrap gap-4 font-mono text-sm md:text-black md:font-bold">
                  {profile.githubUrl && (
                    <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline">
                      <Github className="w-4 h-4" /> GitHub
                    </a>
                  )}
                  {profile.websiteUrl && (
                    <a href={profile.websiteUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline">
                      <Globe className="w-4 h-4" /> Website
                    </a>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" /> Joined {new Date(profile.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
                  </span>
                </div>
              </div>

              <div className="flex gap-4 md:pb-4 self-start md:self-end w-full md:w-auto justify-between md:justify-end">
                <div className="bg-white border-4 border-black p-4 text-center min-w-[120px] shadow-sm transform -rotate-2">
                  <div className="text-3xl font-black font-display text-black">{profile.totalListings}</div>
                  <div className="text-xs font-mono font-bold text-muted-foreground uppercase">Tools</div>
                </div>
                <div className="bg-white border-4 border-black p-4 text-center min-w-[120px] shadow-sm transform rotate-2">
                  <div className="text-3xl font-black font-display text-primary flex items-center justify-center gap-1">
                    {profile.totalStars} <Star className="w-6 h-6 fill-current" />
                  </div>
                  <div className="text-xs font-mono font-bold text-muted-foreground uppercase">Stars</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Padding to account for the overlapping avatar */}
        <div className="h-24"></div>

        {/* Listings Content */}
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-3 mb-8 border-b-4 border-black pb-4">
            <Award className="w-8 h-8 text-primary" />
            <h2 className="text-3xl font-display font-black uppercase">Published Tools</h2>
          </div>

          {profile.listings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {profile.listings.map(listing => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="p-16 border-4 border-black border-dashed bg-muted text-center font-mono">
              <p className="text-xl font-bold mb-2">No tools published yet.</p>
              <p className="text-muted-foreground">This maker hasn't shared any tools to the collective.</p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

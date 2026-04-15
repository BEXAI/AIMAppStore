import { Navbar, Footer } from "@/components/layout";
import { SeoHead } from "@/components/seo-head";
import { useAuth, useUser } from "@clerk/react";
import { useGetMyAccount, useUpdateMyAccount, useGetMyListings, getGetMyAccountQueryKey, getGetMyListingsQueryKey } from "@workspace/api-client-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, Redirect } from "wouter";
import { User, Shield, Mail, Calendar, Github, Globe, Save, LogOut, AlertCircle, Package, Star, ChevronRight, Plus } from "lucide-react";
import { ListingCard } from "@/components/listing-card";

export default function Account() {
  const { isSignedIn, isLoaded, signOut } = useAuth();
  const { user: clerkUser } = useUser();
  const { data: account, isLoading, error, refetch } = useGetMyAccount({
    query: { enabled: isSignedIn === true, queryKey: getGetMyAccountQueryKey() },
  });
  const { data: myListings, isLoading: listingsLoading } = useGetMyListings({
    query: { enabled: isSignedIn === true, queryKey: getGetMyListingsQueryKey() },
  });
  const updateAccount = useUpdateMyAccount();

  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (account) {
      setDisplayName(account.profile?.displayName ?? account.firstName ?? "");
      setBio(account.profile?.bio ?? "");
      setGithubUrl(account.profile?.githubUrl ?? "");
      setWebsiteUrl(account.profile?.websiteUrl ?? "");
    }
  }, [account]);

  if (isLoaded && !isSignedIn) {
    return <Redirect to="/sign-in?redirect_url=/account" />;
  }

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await updateAccount.mutateAsync({
        data: {
          displayName: displayName || undefined,
          bio: bio || null,
          githubUrl: githubUrl || null,
          websiteUrl: websiteUrl || null,
        },
      });
      await refetch();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SeoHead title="My Account" description="Manage your AIMAPPSTORE account settings." path="/account" />
      <Navbar />

      <div className="py-12 md:py-16" style={{ background: "linear-gradient(180deg, #3d2b22 0%, #2d2018 100%)" }}>
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4 mb-4">
            {clerkUser?.imageUrl ? (
              <img src={clerkUser.imageUrl} alt="Avatar" className="w-16 h-16 rounded-xl border-2" style={{ borderColor: "#7a3b2e" }} />
            ) : (
              <div className="w-16 h-16 rounded-xl flex items-center justify-center text-2xl font-bold text-white" style={{ background: "#7a3b2e" }}>
                {(account?.firstName ?? "U").charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-3xl md:text-4xl font-display font-black text-white tracking-tight">
                My Account
              </h1>
              <p className="text-sm" style={{ color: "#c4a99a" }}>
                Manage your profile and view your submissions.
              </p>
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 py-10" style={{ background: "linear-gradient(180deg, #f5f3f0 0%, #eae6e1 100%)" }}>
        {isLoading ? (
          <div className="container mx-auto px-4 max-w-3xl space-y-6">
            <Skeleton className="h-32 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        ) : error ? (
          <div className="container mx-auto px-4 max-w-lg">
            <div className="text-center p-12 rounded-2xl border shadow-sm" style={{ background: "#fff", borderColor: "#e0d8d0" }}>
              <AlertCircle className="w-12 h-12 mx-auto mb-4" style={{ color: "#b94a3a" }} />
              <p style={{ color: "#8a7e76" }}>Failed to load account data. Please try again.</p>
            </div>
          </div>
        ) : account ? (
          <div className="container mx-auto px-4 max-w-3xl space-y-6">

            <div className="rounded-2xl border shadow-sm overflow-hidden" style={{ background: "#fff", borderColor: "#e0d8d0" }}>
              <div className="px-6 py-4 border-b flex items-center gap-2" style={{ background: "#faf8f6", borderColor: "#e0d8d0" }}>
                <Shield className="w-4 h-4" style={{ color: "#7a3b2e" }} />
                <span className="font-display font-bold text-sm uppercase tracking-wider" style={{ color: "#5c4a3f" }}>
                  Account Info
                </span>
              </div>
              <div className="p-6 space-y-4 text-sm">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 shrink-0" style={{ color: "#7a3b2e" }} />
                  <span className="min-w-[90px]" style={{ color: "#8a7e76" }}>Email</span>
                  <span style={{ color: "#3d322b" }}>{account.email ?? "Not set"}</span>
                </div>
                <div className="flex items-center gap-3">
                  <User className="w-4 h-4 shrink-0" style={{ color: "#7a3b2e" }} />
                  <span className="min-w-[90px]" style={{ color: "#8a7e76" }}>Provider</span>
                  <span
                    className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-bold uppercase"
                    style={{ background: "#f0e8e2", color: "#7a3b2e" }}
                  >
                    {account.authProvider}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 shrink-0" style={{ color: "#7a3b2e" }} />
                  <span className="min-w-[90px]" style={{ color: "#8a7e76" }}>Joined</span>
                  <span style={{ color: "#3d322b" }}>{new Date(account.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border shadow-sm overflow-hidden" style={{ background: "#fff", borderColor: "#e0d8d0" }}>
              <div className="px-6 py-4 border-b flex items-center gap-2" style={{ background: "#faf8f6", borderColor: "#e0d8d0" }}>
                <User className="w-4 h-4" style={{ color: "#7a3b2e" }} />
                <span className="font-display font-bold text-sm uppercase tracking-wider" style={{ color: "#5c4a3f" }}>
                  Profile Settings
                </span>
              </div>
              <div className="p-6 space-y-5">
                <div>
                  <label className="text-sm font-semibold mb-2 block" style={{ color: "#4a3f37" }}>Display Name</label>
                  <Input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your display name"
                    className="h-11 rounded-lg border focus:ring-2 focus:ring-offset-0"
                    style={{ borderColor: "#d4ccc4", background: "#faf8f6" }}
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold mb-2 block" style={{ color: "#4a3f37" }}>Bio</label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell us about yourself..."
                    rows={3}
                    className="w-full rounded-lg border px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2"
                    style={{ borderColor: "#d4ccc4", background: "#faf8f6" }}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="text-sm font-semibold mb-2 block flex items-center gap-2" style={{ color: "#4a3f37" }}>
                      <Github className="w-4 h-4" /> GitHub URL
                    </label>
                    <Input
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/username"
                      className="h-11 rounded-lg border focus:ring-2 focus:ring-offset-0"
                      style={{ borderColor: "#d4ccc4", background: "#faf8f6" }}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold mb-2 block flex items-center gap-2" style={{ color: "#4a3f37" }}>
                      <Globe className="w-4 h-4" /> Website URL
                    </label>
                    <Input
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      placeholder="https://yoursite.com"
                      className="h-11 rounded-lg border focus:ring-2 focus:ring-offset-0"
                      style={{ borderColor: "#d4ccc4", background: "#faf8f6" }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-4 border-t" style={{ borderColor: "#e8e2dc" }}>
                  <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="rounded-xl font-bold text-white transition-all hover:opacity-90"
                    style={{ background: "#7a3b2e" }}
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                  {saved && (
                    <span className="text-sm font-semibold" style={{ color: "#4a8a5c" }}>Saved successfully!</span>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border shadow-sm overflow-hidden" style={{ background: "#fff", borderColor: "#e0d8d0" }}>
              <div className="px-6 py-4 border-b flex items-center justify-between" style={{ background: "#faf8f6", borderColor: "#e0d8d0" }}>
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4" style={{ color: "#7a3b2e" }} />
                  <span className="font-display font-bold text-sm uppercase tracking-wider" style={{ color: "#5c4a3f" }}>
                    My Submissions
                  </span>
                  {myListings && (
                    <span
                      className="text-xs font-bold px-2 py-0.5 rounded-full"
                      style={{ background: "#f0e8e2", color: "#7a3b2e" }}
                    >
                      {myListings.length}
                    </span>
                  )}
                </div>
                <Link href="/submit">
                  <Button
                    size="sm"
                    className="rounded-lg text-white text-xs font-bold hover:opacity-90"
                    style={{ background: "#7a3b2e" }}
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" /> Submit New
                  </Button>
                </Link>
              </div>
              <div className="p-6">
                {listingsLoading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[...Array(2)].map((_, i) => (
                      <Skeleton key={i} className="h-48 rounded-xl" />
                    ))}
                  </div>
                ) : myListings && myListings.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {myListings.map((listing) => (
                      <ListingCard key={listing.id} listing={listing} />
                    ))}
                  </div>
                ) : (
                  <div
                    className="text-center py-12 rounded-xl border-2 border-dashed"
                    style={{ borderColor: "#d4ccc4" }}
                  >
                    <Package className="w-10 h-10 mx-auto mb-3" style={{ color: "#c4b5a8" }} />
                    <p className="font-semibold mb-1" style={{ color: "#5c4a3f" }}>No submissions yet</p>
                    <p className="text-sm mb-4" style={{ color: "#a09689" }}>Share your first AI tool with the community.</p>
                    <Link href="/submit">
                      <Button
                        className="rounded-xl text-white font-bold hover:opacity-90"
                        style={{ background: "#7a3b2e" }}
                      >
                        <Plus className="w-4 h-4 mr-2" /> Submit a Tool
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl border shadow-sm overflow-hidden" style={{ background: "#fff", borderColor: "#e0d8d0" }}>
              <div className="px-6 py-4 border-b flex items-center gap-2" style={{ background: "#faf8f6", borderColor: "#e0d8d0" }}>
                <ChevronRight className="w-4 h-4" style={{ color: "#7a3b2e" }} />
                <span className="font-display font-bold text-sm uppercase tracking-wider" style={{ color: "#5c4a3f" }}>
                  Actions
                </span>
              </div>
              <div className="p-6 flex flex-wrap gap-3">
                <Link href={`/profile/${account.clerkId}`}>
                  <Button
                    variant="outline"
                    className="rounded-xl font-semibold border"
                    style={{ borderColor: "#d4ccc4", color: "#5c4a3f" }}
                  >
                    <User className="w-4 h-4 mr-2" /> View Public Profile
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  className="rounded-xl font-semibold border"
                  style={{ borderColor: "#e8c4c0", color: "#b94a3a" }}
                  onClick={() => signOut({ redirectUrl: "/" })}
                >
                  <LogOut className="w-4 h-4 mr-2" /> Sign Out
                </Button>
              </div>
            </div>

          </div>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}

import { Navbar, Footer } from "@/components/layout";
import { SeoHead } from "@/components/seo-head";
import { useAuth, useUser } from "@clerk/react";
import { useGetMyAccount, useUpdateMyAccount, getGetMyAccountQueryKey } from "@workspace/api-client-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { User, Shield, Mail, Calendar, Github, Globe, Save, LogOut, AlertCircle } from "lucide-react";

export default function Account() {
  const { isSignedIn, isLoaded, signOut } = useAuth();
  const { user: clerkUser } = useUser();
  const { data: account, isLoading, error, refetch } = useGetMyAccount({
    query: { enabled: isSignedIn === true, queryKey: getGetMyAccountQueryKey() },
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
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center font-mono p-12 border-4 border-black bg-card">
            <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Sign In Required</h1>
            <p className="text-muted-foreground mb-6">You need to be signed in to view your account.</p>
            <Link href="/sign-in#/account" className="text-primary hover:underline font-bold">Sign In</Link>
          </div>
        </main>
        <Footer />
      </div>
    );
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
      // error handled by mutation
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SeoHead title="My Account" description="Manage your AIMAPPSTORE account settings." path="/account" />
      <Navbar />

      <div className="bg-black text-white border-b-4 border-black py-16">
        <div className="container mx-auto px-4">
          <div className="inline-flex items-center gap-2 bg-primary text-white px-3 py-1 font-mono font-bold text-sm mb-6 border-2 border-primary">
            <User className="w-4 h-4" />
            ACCOUNT
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-black uppercase mb-4 tracking-tighter">My Account</h1>
          <p className="font-mono text-lg text-white/80 max-w-3xl border-l-4 border-primary pl-4">
            Manage your profile and account settings.
          </p>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 py-12">
        {isLoading ? (
          <div className="max-w-2xl mx-auto space-y-6">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        ) : error ? (
          <div className="text-center font-mono p-12 border-4 border-black bg-card max-w-lg mx-auto">
            <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
            <p className="text-muted-foreground">Failed to load account data. Please try again.</p>
          </div>
        ) : account ? (
          <div className="max-w-2xl mx-auto space-y-8">
            <div className="border-4 border-black bg-card p-6">
              <h2 className="text-2xl font-display font-bold uppercase mb-6 border-b-2 border-black pb-2">Account Info</h2>
              <div className="space-y-4 font-mono text-sm">
                <div className="flex items-center gap-3">
                  <Shield className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-muted-foreground min-w-[100px]">UUID</span>
                  <code className="bg-muted px-2 py-1 border border-black/20 text-xs">{account.id}</code>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-muted-foreground min-w-[100px]">Email</span>
                  <span>{account.email ?? "Not set"}</span>
                </div>
                <div className="flex items-center gap-3">
                  <User className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-muted-foreground min-w-[100px]">Auth Provider</span>
                  <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-2 py-0.5 font-bold text-xs uppercase border border-primary/20">
                    {account.authProvider}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-muted-foreground min-w-[100px]">Joined</span>
                  <span>{new Date(account.createdAt).toLocaleDateString()}</span>
                </div>
                {clerkUser?.imageUrl && (
                  <div className="flex items-center gap-3">
                    <User className="w-4 h-4 text-primary shrink-0" />
                    <span className="text-muted-foreground min-w-[100px]">Avatar</span>
                    <img src={clerkUser.imageUrl} alt="Avatar" className="w-10 h-10 border-2 border-black" />
                  </div>
                )}
              </div>
            </div>

            <div className="border-4 border-black bg-card p-6">
              <h2 className="text-2xl font-display font-bold uppercase mb-6 border-b-2 border-black pb-2">Profile Settings</h2>
              <div className="space-y-5">
                <div>
                  <label className="font-mono text-sm font-bold mb-2 block">Display Name</label>
                  <Input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your display name"
                    className="rounded-none border-2 border-black"
                  />
                </div>
                <div>
                  <label className="font-mono text-sm font-bold mb-2 block">Bio</label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell us about yourself..."
                    rows={3}
                    className="w-full rounded-none border-2 border-black bg-background px-3 py-2 font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="font-mono text-sm font-bold mb-2 block flex items-center gap-2">
                    <Github className="w-4 h-4" /> GitHub URL
                  </label>
                  <Input
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/username"
                    className="rounded-none border-2 border-black"
                  />
                </div>
                <div>
                  <label className="font-mono text-sm font-bold mb-2 block flex items-center gap-2">
                    <Globe className="w-4 h-4" /> Website URL
                  </label>
                  <Input
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://yoursite.com"
                    className="rounded-none border-2 border-black"
                  />
                </div>

                <div className="flex items-center gap-4 pt-4 border-t-2 border-black/10">
                  <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="rounded-none border-2 border-black font-bold shadow-xs hover:translate-y-px hover:translate-x-px hover:shadow-none transition-all"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                  {saved && (
                    <span className="font-mono text-sm text-green-600 font-bold">Saved successfully!</span>
                  )}
                </div>
              </div>
            </div>

            <div className="border-4 border-black bg-card p-6">
              <h2 className="text-2xl font-display font-bold uppercase mb-4 border-b-2 border-black pb-2">Actions</h2>
              <div className="flex flex-wrap gap-4">
                <Link href={`/profile/${account.clerkId}`}>
                  <Button variant="outline" className="rounded-none border-2 border-black font-bold">
                    <User className="w-4 h-4 mr-2" /> View Public Profile
                  </Button>
                </Link>
                <Button
                  variant="destructive"
                  className="rounded-none border-2 border-black font-bold"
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

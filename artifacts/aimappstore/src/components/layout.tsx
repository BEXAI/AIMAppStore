import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@clerk/react";
import { Search, Compass, Star, PlusCircle, BookOpen, User, ChevronDown, BookA, Hash, Rocket, Brain } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useGetSpaces } from "@workspace/api-client-react";

export function Navbar() {
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [spacesOpen, setSpacesOpen] = useState(false);
  const { isSignedIn } = useAuth();
  const { data: spaces } = useGetSpaces();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      setLocation(`/browse?search=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b-4 border-black bg-primary">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="bg-black text-primary-foreground px-2 py-1 font-bold text-xl tracking-tighter uppercase transform -skew-x-12">AIM</div>
            <span className="font-display font-bold text-xl text-primary-foreground hidden md:inline-block">APPSTORE</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-1 bg-black/10 p-1 rounded-md">
            <Button variant="ghost" size="sm" asChild className="text-primary-foreground hover:bg-black/20 hover:text-white rounded-none">
              <Link href="/browse"><Compass className="w-4 h-4 mr-2" />Browse</Link>
            </Button>
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                className="text-primary-foreground hover:bg-black/20 hover:text-white rounded-none"
                onClick={() => setSpacesOpen(!spacesOpen)}
                onBlur={() => setTimeout(() => setSpacesOpen(false), 150)}
              >
                <Hash className="w-3 h-3 mr-1" />
                Spaces
                <ChevronDown className="w-3 h-3 ml-1" />
              </Button>
              {spacesOpen && spaces && (
                <div className="absolute top-full left-0 mt-1 w-64 bg-white border-2 border-black shadow-lg z-50 max-h-80 overflow-y-auto">
                  {spaces.map((s) => (
                    <button
                      key={s.slug}
                      className="w-full text-left px-4 py-2 text-sm font-mono text-black hover:bg-purple-100 transition-colors flex items-center justify-between"
                      onMouseDown={() => {
                        setLocation(`/s/${s.slug}`);
                        setSpacesOpen(false);
                      }}
                    >
                      <span>s/{s.slug}</span>
                      <span className="text-xs text-muted-foreground">{s.listingCount}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Button variant="ghost" size="sm" asChild className="text-primary-foreground hover:bg-black/20 hover:text-white rounded-none">
              <Link href="/wiki"><BookOpen className="w-4 h-4 mr-2" />Wiki</Link>
            </Button>
            <Button variant="ghost" size="sm" asChild className="text-primary-foreground hover:bg-black/20 hover:text-white rounded-none">
              <Link href="/glossary"><BookA className="w-4 h-4 mr-2" />Glossary</Link>
            </Button>
            <Button variant="ghost" size="sm" asChild className="text-primary-foreground hover:bg-black/20 hover:text-white rounded-none">
              <Link href="/knowledge"><Brain className="w-4 h-4 mr-2" />Knowledge</Link>
            </Button>
            <Button variant="ghost" size="sm" asChild className="text-primary-foreground hover:bg-black/20 hover:text-white rounded-none">
              <Link href="/roadmap"><Rocket className="w-4 h-4 mr-2" />Roadmap</Link>
            </Button>
          </div>
        </div>

        <div className="flex-1 max-w-md px-4 hidden lg:block">
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/50" />
            <Input 
              placeholder="Search agents, bots, tools..." 
              className="w-full bg-white/90 border-2 border-black rounded-none pl-9 focus-visible:ring-0 focus-visible:bg-white text-black"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>
        </div>

        <div className="flex items-center gap-2">
          {isSignedIn ? (
            <>
              <Button variant="ghost" size="sm" asChild className="text-primary-foreground hover:bg-black/20 hover:text-white rounded-none hidden sm:flex">
                <Link href="/starred"><Star className="w-4 h-4 mr-2" />Starred</Link>
              </Button>
              <Button variant="secondary" size="sm" asChild className="rounded-none border-2 border-black font-bold shadow-xs hover:translate-y-px hover:translate-x-px hover:shadow-none transition-all hidden sm:flex">
                <Link href="/submit"><PlusCircle className="w-4 h-4 mr-2" />Submit</Link>
              </Button>
              <Link href="/account" className="ml-2 border-2 border-black rounded-full overflow-hidden w-8 h-8 flex items-center justify-center bg-white hover:bg-accent transition-colors">
                <User className="w-4 h-4 text-black" />
              </Link>
            </>
          ) : (
            <>
              <Button variant="ghost" asChild className="text-primary-foreground hover:bg-black/20 hover:text-white rounded-none hidden sm:flex">
                <Link href="/sign-in">Log in</Link>
              </Button>
              <Button variant="secondary" asChild className="rounded-none border-2 border-black font-bold shadow-xs hover:translate-y-px hover:translate-x-px hover:shadow-none transition-all">
                <Link href="/sign-up">Sign up</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="border-t-4 border-black bg-white pt-12 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-black text-white px-2 py-1 font-bold text-xl tracking-tighter uppercase transform -skew-x-12 inline-block">AIM</div>
              <span className="font-display font-bold text-xl text-black">APPSTORE</span>
            </div>
            <p className="text-muted-foreground font-mono text-sm max-w-sm">
              The place where builders and AI power users come to discover, share, and trade the tools shaping the AI frontier.
            </p>
          </div>
          
          <div>
            <h3 className="font-bold text-lg mb-4 font-display uppercase tracking-widest text-black">Platform</h3>
            <ul className="space-y-2 font-mono text-sm">
              <li><Link href="/browse" className="text-muted-foreground hover:text-primary transition-colors">Browse Tools</Link></li>
              <li><Link href="/wiki" className="text-muted-foreground hover:text-primary transition-colors">Knowledge Base</Link></li>
              <li><Link href="/glossary" className="text-muted-foreground hover:text-primary transition-colors">Glossary</Link></li>
              <li><Link href="/knowledge" className="text-muted-foreground hover:text-primary transition-colors">Knowledge Hub</Link></li>
              <li><Link href="/sources" className="text-muted-foreground hover:text-primary transition-colors">Data Sources</Link></li>
              <li><Link href="/roadmap" className="text-muted-foreground hover:text-primary transition-colors">Roadmap</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-bold text-lg mb-4 font-display uppercase tracking-widest text-black">Legal</h3>
            <ul className="space-y-2 font-mono text-sm">
              <li><Link href="/legal?tab=terms" className="text-muted-foreground hover:text-primary transition-colors">Terms of Service</Link></li>
              <li><Link href="/legal?tab=privacy" className="text-muted-foreground hover:text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link href="/legal?tab=dmca" className="text-muted-foreground hover:text-primary transition-colors">DMCA & Takedown</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t-2 border-black/10 pt-8 flex flex-col md:flex-row items-center justify-between">
          <p className="font-mono text-xs text-muted-foreground">&copy; {new Date().getFullYear()} AIMAppStore. All rights reserved.</p>
          <div className="flex items-center gap-4 mt-4 md:mt-0 font-mono text-xs font-bold">
            <span className="bg-black text-white px-2 py-1 uppercase">Open Source Ethos</span>
            <span className="bg-primary text-white px-2 py-1 uppercase">Commercial Polish</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

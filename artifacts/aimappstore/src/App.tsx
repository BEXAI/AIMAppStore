import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ClerkProvider, SignIn, SignUp, useClerk } from "@clerk/react";
import { useEffect, useRef, lazy, Suspense } from "react";
import NotFound from "@/pages/not-found";
import { ErrorBoundary } from "@/components/error-boundary";

const Home = lazy(() => import("@/pages/home"));
const Browse = lazy(() => import("@/pages/browse"));
const Listing = lazy(() => import("@/pages/listing"));
const Profile = lazy(() => import("@/pages/profile"));
const Submit = lazy(() => import("@/pages/submit"));
const Starred = lazy(() => import("@/pages/starred"));
const Account = lazy(() => import("@/pages/account"));
const WikiIndex = lazy(() => import("@/pages/wiki-index"));
const WikiArticle = lazy(() => import("@/pages/wiki-article"));
const SpacePage = lazy(() => import("@/pages/space"));
const GlossaryPage = lazy(() => import("@/pages/glossary"));
const GlossaryTermPage = lazy(() => import("@/pages/glossary-term"));
const Sources = lazy(() => import("@/pages/sources"));
const Legal = lazy(() => import("@/pages/legal"));
const Roadmap = lazy(() => import("@/pages/roadmap"));
const KnowledgeHub = lazy(() => import("@/pages/knowledge"));

const queryClient = new QueryClient();

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL || undefined;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY in .env file");
}

function getRedirectParam(): string | undefined {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("redirect_url");
  if (!raw) return undefined;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return undefined;
  try {
    const url = new URL(raw, window.location.origin);
    if (url.origin !== window.location.origin) return undefined;
    return url.pathname + url.search + url.hash;
  } catch {
    return undefined;
  }
}

function buildAuthSwitchUrl(target: "sign-in" | "sign-up", redirectUrl: string | undefined): string {
  const base = `${basePath}/${target}`;
  return redirectUrl ? `${base}?redirect_url=${encodeURIComponent(redirectUrl)}` : base;
}

function SignInPage() {
  const redirectUrl = getRedirectParam();
  const forceUrl = redirectUrl ? `${basePath}${redirectUrl}` : undefined;
  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-background">
      <SignIn
        routing="path"
        path={`${basePath}/sign-in`}
        signUpUrl={buildAuthSwitchUrl("sign-up", redirectUrl)}
        forceRedirectUrl={forceUrl}
        fallbackRedirectUrl={`${basePath}/`}
      />
    </div>
  );
}

function SignUpPage() {
  const redirectUrl = getRedirectParam();
  const forceUrl = redirectUrl ? `${basePath}${redirectUrl}` : undefined;
  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-background">
      <SignUp
        routing="path"
        path={`${basePath}/sign-up`}
        signInUrl={buildAuthSwitchUrl("sign-in", redirectUrl)}
        forceRedirectUrl={forceUrl}
        fallbackRedirectUrl={`${basePath}/`}
      />
    </div>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        queryClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      signInFallbackRedirectUrl={`${basePath}/`}
      signUpFallbackRedirectUrl={`${basePath}/`}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><div className="animate-pulse font-display text-xl">Loading…</div></div>}>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/browse" component={Browse} />
            <Route path="/listing/:id" component={Listing} />
            <Route path="/profile/:clerkUserId" component={Profile} />
            <Route path="/submit" component={Submit} />
            <Route path="/starred" component={Starred} />
            <Route path="/account" component={Account} />
            <Route path="/wiki" component={WikiIndex} />
            <Route path="/wiki/:slug" component={WikiArticle} />
            <Route path="/s/:slug" component={SpacePage} />
            <Route path="/glossary" component={GlossaryPage} />
            <Route path="/glossary/:slug" component={GlossaryTermPage} />
            <Route path="/sources" component={Sources} />
            <Route path="/legal" component={Legal} />
            <Route path="/knowledge" component={KnowledgeHub} />
            <Route path="/roadmap" component={Roadmap} />
            <Route path="/sign-in/*?" component={SignInPage} />
            <Route path="/sign-up/*?" component={SignUpPage} />
            <Route component={NotFound} />
          </Switch>
        </Suspense>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <TooltipProvider>
        <WouterRouter base={basePath}>
          <ClerkProviderWithRoutes />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </ErrorBoundary>
  );
}

export default App;

import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ClerkProvider, SignIn, SignUp, useClerk } from "@clerk/react";
import { useEffect, useRef } from "react";
import NotFound from "@/pages/not-found";
import { ErrorBoundary } from "@/components/error-boundary";

import Home from "@/pages/home";
import Browse from "@/pages/browse";
import Listing from "@/pages/listing";
import Profile from "@/pages/profile";
import Submit from "@/pages/submit";
import Starred from "@/pages/starred";
import Account from "@/pages/account";
import WikiIndex from "@/pages/wiki-index";
import WikiArticle from "@/pages/wiki-article";
import SpacePage from "@/pages/space";
import GlossaryPage from "@/pages/glossary";
import GlossaryTermPage from "@/pages/glossary-term";
import Sources from "@/pages/sources";
import Legal from "@/pages/legal";
import Roadmap from "@/pages/roadmap";

const queryClient = new QueryClient();

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY in .env file");
}

function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-background">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-background">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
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
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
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
          <Route path="/roadmap" component={Roadmap} />
          <Route path="/sign-in/*?" component={SignInPage} />
          <Route path="/sign-up/*?" component={SignUpPage} />
          <Route component={NotFound} />
        </Switch>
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

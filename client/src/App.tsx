import { Switch, Route, Redirect, useLocation, Link } from "wouter";
import { queryClient } from "./lib/queryClient";
import { canAccessRoute, isKnownRoute, roleHome, usesCaliberShell, type UserRole } from "@shared/roles";
import { featureFlags } from "@/lib/features";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { InstallPrompt } from "@/components/InstallPrompt";
import { Sidebar, MobileNav } from "@/components/Sidebar";
import { MobileDrawer } from "@/components/MobileDrawer";
import { FloatingActionButton } from "@/components/FloatingActionButton";
import { NotificationBell } from "@/components/NotificationBell";
import { OfflineBanner, OfflineIndicator } from "@/components/OfflineBanner";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { OnboardingTour } from "@/components/OnboardingTour";
import { SportProvider } from "@/components/SportToggle";
import { PageTransition } from "@/components/PageTransition";
import { ThemeProvider, useTheme } from "@/contexts/ThemeContext";
import { EquippedItemsProvider } from "@/contexts/EquippedItemsContext";
import { CelebrationProvider } from "@/components/CelebrationOverlay";
import { XPNotificationProvider } from "@/components/XPToast";
import { useAuth } from "@/hooks/use-auth";
import { useOffline } from "@/hooks/use-offline";
import { useToast } from "@/hooks/use-toast";
import { CaliberLogo } from "@/components/CaliberLogo";
import { AuroraDefs } from "@/components/AuroraDefs";
import { DarkModeToggle } from "@/components/DarkModeToggle";
import { StatsTicker } from "@/components/StatsTicker";
import { Loader2, ChevronLeft, Coins, Package, Mail } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Eagerly loaded — on the critical path for unauthenticated and first-render flows
/* The CALIBER front door (pivot Section 4). The SIGNAL era Landing.tsx is left
   in place and listed in docs/DEAD_CODE_FOLLOWUPS.md rather than deleted. */
import CaliberLanding from "./pages/caliber/CaliberLanding";
import CaliberSignup from "./pages/caliber/CaliberSignup";
import Login from "./pages/Login";
import RoleSelection from "./pages/RoleSelection";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/not-found";

// Lazy-loaded pages — split into separate chunks, fetched only when navigated to
const PricingPage = lazy(() => import("./pages/PricingPage"));
const BlogPage = lazy(() => import("./pages/BlogPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const TermsPage = lazy(() => import("./pages/TermsPage"));
const PlayersList = lazy(() => import("./pages/PlayersList"));
const PlayerDetail = lazy(() => import("./pages/PlayerDetail"));
const PlayerCard = lazy(() => import("./pages/PlayerCard"));
const CaliberCardPage = lazy(() => import("@/pages/CaliberCardPage"));
const GradePending = lazy(() => import("@/pages/caliber/GradePending"));
const PlayerHome = lazy(() => import("@/pages/caliber/PlayerHome"));
const CaliberLeaderboard = lazy(() => import("@/pages/caliber/CaliberLeaderboard"));
import { CaliberNav, CaliberFooter } from "@/pages/caliber/CaliberNav";
import { color as caliberColor } from "@/design/caliber/tokens";
const RosterPrompt = lazy(() => import("@/pages/caliber/RosterPrompt"));
const ClaimCard = lazy(() => import("@/pages/caliber/ClaimCard"));
const AnalyzeGame = lazy(() => import("./pages/AnalyzeGame"));
const Leaderboard = lazy(() => import("./pages/Leaderboard"));
const ComparePlayers = lazy(() => import("./pages/ComparePlayers"));
const GradingSystem = lazy(() => import("./pages/GradingSystem"));
const VideoAnalysis = lazy(() => import("./pages/VideoAnalysis"));
const ScoutHub = lazy(() => import("./pages/ScoutHub"));
const Challenges = lazy(() => import("./pages/Challenges"));
const Teams = lazy(() => import("./pages/Teams"));
const CommunityHub = lazy(() => import("./pages/CommunityHub"));
const CoachHub = lazy(() => import("./pages/CoachHub"));
const Pricing = lazy(() => import("./pages/Pricing"));
const Admin = lazy(() => import("./pages/Admin"));
const PerformanceHub = lazy(() => import("./pages/PerformanceHub"));
const ScheduleCalendar = lazy(() => import("./pages/ScheduleCalendar"));
const HighlightClipsPage = lazy(() => import("./pages/HighlightClipsPage"));
const Highlights = lazy(() => import("./pages/Highlights"));
const ReelPage = lazy(() => import("./pages/ReelPage"));
const ReelGenerator = lazy(() => import("./pages/ReelGenerator"));
const TeamComparison = lazy(() => import("./pages/TeamComparison"));
const ReportCardPage = lazy(() => import("./pages/ReportCardPage"));
const AnalyticsHub = lazy(() => import("./pages/AnalyticsHub"));
const LeagueHub = lazy(() => import("./pages/LeagueHub"));
const LeagueDetail = lazy(() => import("./pages/LeagueDetail"));
const RecruitingHub = lazy(() => import("./pages/RecruitingHub"));
const PublicPlayerProfile = lazy(() => import("./pages/PublicPlayerProfile"));
const PublicRecruitProfile = lazy(() => import("./pages/PublicRecruitProfile"));
const PlayerDirectory = lazy(() => import("./pages/PlayerDirectory"));
const DiscoverHighlights = lazy(() => import("./pages/DiscoverHighlights"));
const ChallengePage = lazy(() => import("./pages/ChallengePage"));
const JoinPage = lazy(() => import("./pages/JoinPage"));
const RecruiterDashboard = lazy(() => import("@/pages/RecruiterDashboard"));
const RecruiterDirectory = lazy(() => import("@/pages/RecruiterDirectory"));
const WhosWatching = lazy(() => import("@/pages/WhosWatching"));
const CollegeDetail = lazy(() => import("@/pages/CollegeDetail"));
const GuardianDashboard = lazy(() => import("./pages/GuardianDashboard"));
const DebugPage = lazy(() => import("./pages/DebugPage"));
const TransferPortal = lazy(() => import("./pages/TransferPortal"));
const CanvasPage = lazy(() => import("./pages/CanvasPage"));

interface ExtendedUser {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  role: string | null;
  roleSelectedAt: string | null;
  playerId: number | null;
  playerProfile?: {
    id: number;
    name: string;
    position: string;
  } | null;
}

function useExtendedUser() {
  return useQuery<ExtendedUser | null>({
    queryKey: ['/api/users/me'],
    retry: false,
    staleTime: 1000 * 60 * 5,
  });
}

function SyncHandler() {
  const { isSyncing } = useOffline();
  const { toast } = useToast();
  const prevSyncingRef = useRef<boolean>(false);

  useEffect(() => {
    if (prevSyncingRef.current && !isSyncing) {
      toast({
        title: "Synced",
        description: "Your offline changes have been synced.",
      });
    }
    prevSyncingRef.current = isSyncing || false;
  }, [isSyncing, toast]);

  return null;
}

function SessionExpiryHandler() {
  const { isSessionExpired, isNetworkError, errorMessage, errorType } = useAuth();
  const { toast } = useToast();
  const hasNotifiedRef = useRef<boolean>(false);

  useEffect(() => {
    if (isSessionExpired && !hasNotifiedRef.current) {
      hasNotifiedRef.current = true;
      toast({
        title: "Session Expired",
        description: "Your session has expired. Please log in again.",
        variant: "destructive",
      });
      // Redirect to login after showing the toast
      setTimeout(() => {
        window.location.href = "/";
      }, 2000);
    }
  }, [isSessionExpired, toast]);

  useEffect(() => {
    if (isNetworkError && !hasNotifiedRef.current && errorType === 'network_error') {
      toast({
        title: "Network Error",
        description: "Unable to connect to the server. Please check your internet connection.",
        variant: "destructive",
      });
    }
  }, [isNetworkError, errorType, toast]);

  return null;
}

function HeaderCoinDisplay() {
  const { data: userMe } = useQuery<{ playerId: number | null; coinBalance: number }>({
    queryKey: ["/api/users/me"],
    staleTime: 30000,
  });

  const coinBalance = userMe?.coinBalance ?? 0;
  const playerId = userMe?.playerId;

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-2 text-yellow-400 px-2 py-1" data-testid="header-coin-display">
        <Coins className="w-4 h-4" />
        <span className="font-medium">{coinBalance.toLocaleString()}</span>
      </div>
      {playerId && (
        <Link href={`/players/${playerId}?tab=inventory`}>
          <Button 
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-accent"
            data-testid="header-inventory-btn"
            title="My Inventory"
            aria-label="My Inventory"
          >
            <Package className="w-4 h-4" />
          </Button>
        </Link>
      )}
    </div>
  );
}

function EmailVerificationBanner({ user }: { user: any }) {
  const [dismissed, setDismissed] = useState(false);
  const { toast } = useToast();

  const verifyMutation = useMutation({
    mutationFn: () => apiRequest('POST', '/api/auth/verify-email', {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      toast({ title: "Email verified", description: "Your account is now verified." });
      setDismissed(true);
    },
  });

  if (dismissed || user?.emailVerified !== false) return null;

  return (
    <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 flex items-center justify-between gap-3 text-sm">
      <div className="flex items-center gap-2 text-amber-400">
        <Mail className="w-4 h-4 shrink-0" />
        <span>Please verify your email address to unlock all features.</span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs border-amber-500/40 text-amber-400 hover:bg-amber-500/10"
          onClick={() => verifyMutation.mutate()}
          disabled={verifyMutation.isPending}
        >
          Verify now
        </Button>
        <button onClick={() => setDismissed(true)} className="text-muted-foreground hover:text-white text-xs">✕</button>
      </div>
    </div>
  );
}

function AuthenticatedLogo() {
  const { accentColor } = useTheme();

  return (
    <Link href="/">
      <div className="flex items-center gap-2">
        <CaliberLogo size={38} color={accentColor} />
        <span className="hidden md:block text-xl font-bold font-display tracking-wider uppercase" style={{ color: accentColor }}>CALIBER</span>
      </div>
    </Link>
  );
}

/* Cosmetic: the CALIBER pages paint `court`, and the SIGNAL `bg-background`
   behind them is a shade darker, which drew a visible inset box around every
   page. */
const CALIBER_SHELL_BACKGROUND: React.CSSProperties = { background: caliberColor.court };

function AuthCheckFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="min-h-screen flex items-center justify-center px-5"
      style={CALIBER_SHELL_BACKGROUND}
    >
      <div className="max-w-sm text-center space-y-4">
        <p className="text-lg font-semibold" style={{ color: caliberColor.bone }}>
          We could not reach Caliber.
        </p>
        <p className="text-sm" style={{ color: caliberColor.fog }}>
          Check your connection and try again.
        </p>
        <Button onClick={onRetry}>Try again</Button>
      </div>
    </div>
  );
}

function MainRouter() {
  const { user: authUser, isLoading: authLoading, isCheckFailed, retryCheck } = useAuth();
  const { data: extendedUser, isLoading: userLoading, isError: userError, refetch: refetchUser } = useExtendedUser();
  const [location] = useLocation();
  
  // Show loading state during initial auth check
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 text-accent animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }
  
  /* The check failed after its retries, so we do not know who this is. Saying
     so beats showing a signed in player the signed out landing. */
  if (!authUser && isCheckFailed) {
    return <AuthCheckFailed onRetry={() => retryCheck()} />;
  }

  // Not authenticated - public routes
  if (!authUser) {
    if (location === "/pricing") {
      return <PricingPage />;
    }
    if (location === "/blog" || location.startsWith("/blog/")) {
      return <BlogPage />;
    }
    if (location === "/privacy") {
      return <PrivacyPage />;
    }
    if (location === "/terms") {
      return <TermsPage />;
    }
    // Sign up is the CALIBER player flow; sign in stays on the existing page.
    // `/signup` is an alias: ClaimCard sends a signed out teammate there, and
    // it used to fall through to the landing, stranding their claim token.
    if (location === "/register" || location === "/signup") {
      return <CaliberSignup />;
    }
    if (location === "/login") {
      return <Login />;
    }
    return <CaliberLanding />;
  }
  
  // New user who hasn't picked a role yet — show role selection immediately
  // (don't wait for extended user). `role` defaults to 'player' in the DB, so
  // `roleSelectedAt` is what tells us the user has actually chosen.
  if (!(authUser as any).roleSelectedAt) {
    return <RoleSelection />;
  }
  
  // User has a role but extended user is still loading - show loading
  if (userLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 text-accent animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading your profile...</p>
        </div>
      </div>
    );
  }
  
  // If extended user failed to load but we have auth data, fall back to auth user
  const resolvedUser: ExtendedUser = extendedUser ?? {
    id: authUser.id,
    email: authUser.email ?? null,
    firstName: authUser.firstName ?? null,
    lastName: authUser.lastName ?? null,
    profileImageUrl: authUser.profileImageUrl ?? null,
    role: authUser.role ?? null,
    roleSelectedAt: (authUser as any).roleSelectedAt ?? null,
    playerId: (authUser as any).playerId ?? null,
    playerProfile: null,
  };

  if (!resolvedUser.roleSelectedAt || !resolvedUser.role) {
    return <RoleSelection />;
  }
  
  // Player without player profile - show role selection to create profile
  if (resolvedUser.role === 'player' && !resolvedUser.playerId) {
    return <RoleSelection />;
  }

  // Roles are locked at sign-up, so each role only reaches its own surfaces.
  // A real page that belongs to another role bounces to this role's home; an
  // unrecognised URL falls through to the normal 404 below.
  // A role whose product is switched off keeps only the shared routes and
  // lands on the shared feed, so a signed-in coach does not hit a dead shell
  // while ENABLE_COACH_PRODUCT is false.
  const currentRole = resolvedUser.role as UserRole;
  if (isKnownRoute(location) && !canAccessRoute(currentRole, location, featureFlags)) {
    return <Redirect to={roleHome(currentRole, featureFlags)} />;
  }

  // The player's demo path renders bare: CaliberNav replaces the SIGNAL
  // header, ticker, banner, sidebar, bottom bar, FAB and onboarding tour.
  const caliberShell = usesCaliberShell(currentRole, location);

  // Fully authenticated with role - show main app
  return (
    <>
      {!caliberShell && <OnboardingTour />}
      <SyncHandler />
      <SessionExpiryHandler />
      <OfflineBanner />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[9999] focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-accent"
      >
        Skip to main content
      </a>
      <div
        className="flex min-h-screen w-full max-w-full overflow-x-hidden bg-background text-foreground font-body selection:bg-primary/30"
        style={caliberShell ? CALIBER_SHELL_BACKGROUND : undefined}
      >
        {!caliberShell && <Sidebar userRole={resolvedUser.role!} playerId={resolvedUser.playerId} />}
        <div
          className="flex-1 flex flex-col min-w-0 relative bg-background"
          style={caliberShell ? CALIBER_SHELL_BACKGROUND : undefined}
        >
          {caliberShell ? <CaliberNav /> : (<>
          <header className="mobile-header-blur md:static md:backdrop-blur-none md:bg-transparent relative z-10 flex items-center justify-between gap-2 px-3 py-2 md:p-4 md:px-8 border-b border-border overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-accent/8 via-transparent to-transparent pointer-events-none" />
            <div className="relative z-[1] flex items-center gap-2 overflow-visible">
              <MobileDrawer userRole={resolvedUser.role!} playerId={resolvedUser.playerId} />
              <AuthenticatedLogo />
              <HeaderCoinDisplay />
            </div>
            <div className="flex items-center gap-2 overflow-visible">
              <OfflineIndicator />
              <DarkModeToggle />
              <NotificationBell />
            </div>
          </header>
          <StatsTicker />
          <EmailVerificationBanner user={authUser} />
          </>)}
          <main id="main-content" className={`relative z-10 flex-1 ${caliberShell ? "p-4 pb-8" : "p-4 pb-24"} md:px-8 md:pb-8 w-full max-w-[1600px] mx-auto overflow-x-hidden overflow-y-auto`}>
            <PageTransition>
              <Suspense fallback={<div className="flex items-center justify-center py-24"><Loader2 className="w-8 h-8 text-accent animate-spin" /></div>}>
              <Switch>
                {/* `/` is the coach dashboard, and every other role redirects
                    away from it. Route through roleHome so a role whose product
                    is switched off lands on the shared feed instead of a
                    dashboard it is not supposed to have. Dashboard renders only
                    for a coach whose product is actually on. */}
                {/* The player is the default now (pivot Section 4A): `/` is
                    their own card, not the coach dashboard and not a feed. */}
                <Route path="/">
                  {resolvedUser.role === 'player' ? (
                    <PlayerHome />
                  ) : resolvedUser.role === 'coach' && featureFlags.ENABLE_COACH_PRODUCT ? (
                    <Dashboard />
                  ) : (
                    <Redirect to={roleHome(resolvedUser.role as UserRole, featureFlags)} />
                  )}
                </Route>
                <Route path="/grade-pending"><GradePending /></Route>
                {/* Named right after profile completion (pivot Section 7). */}
                <Route path="/roster"><RosterPrompt /></Route>
                <Route path="/players" component={PlayersList} />
                <Route path="/players/:id/card" component={PlayerCard} />
                {/* The CALIBER card. The route above is the older SIGNAL page. */}
                <Route path="/players/:id/caliber" component={CaliberCardPage} />
                <Route path="/players/:id" component={PlayerDetail} />
                <Route path="/analytics" component={AnalyticsHub} />
                <Route path="/challenges">
                  <Redirect to="/analytics?tab=challenges" />
                </Route>
                <Route path="/teams" component={Teams} />
                <Route path="/community" component={CommunityHub} />
                <Route path="/feed">
                  <Redirect to="/community?tab=feed" />
                </Route>
                <Route path="/newsfeed">
                  <Redirect to="/community?tab=feed" />
                </Route>
                <Route path="/stories">
                  <Redirect to="/community?tab=stories" />
                </Route>
                {/* The CALIBER leaderboard: a stack of cards, not a table
                    (pivot Section 6A). The analytics tab still holds the older
                    SIGNAL table view for internal use. */}
                <Route path="/leaderboard" component={CaliberLeaderboard} />
                <Route path="/compare">
                  <Redirect to="/analytics?tab=compare" />
                </Route>
                <Route path="/video" component={VideoAnalysis} />
                <Route path="/grading">
                  <Redirect to="/analytics?tab=grading" />
                </Route>
                                <Route path="/scout" component={ScoutHub} />
                <Route path="/analyze" component={AnalyzeGame} />
                <Route path="/coach" component={CoachHub} />
                <Route path="/coach/dashboard">
                  <Redirect to="/coach?tab=dashboard" />
                </Route>
                <Route path="/coach/hub">
                  <Redirect to="/coach?tab=dashboard" />
                </Route>
                <Route path="/coach/verify">
                  <Redirect to="/coach?tab=verify" />
                </Route>
                <Route path="/coach/endorsements">
                  <Redirect to="/coach?tab=endorse" />
                </Route>
                <Route path="/coach/practices">
                  <Redirect to="/coach?tab=practices" />
                </Route>
                <Route path="/coach/lineups">
                  <Redirect to="/coach?tab=lineups" />
                </Route>
                <Route path="/coach/scouting">
                  <Redirect to="/coach?tab=scouting" />
                </Route>
                <Route path="/coach/alerts">
                  <Redirect to="/coach?tab=alerts" />
                </Route>
                <Route path="/pricing" component={Pricing} />
                <Route path="/privacy" component={PrivacyPage} />
                <Route path="/terms" component={TermsPage} />
                <Route path="/performance" component={PerformanceHub} />
                <Route path="/workouts">
                  <Redirect to="/performance?tab=workouts" />
                </Route>
                <Route path="/schedule" component={ScheduleCalendar} />
                <Route path="/highlights" component={Highlights} />
                <Route path="/discover/highlights" component={DiscoverHighlights} />
                <Route path="/reel-builder" component={ReelGenerator} />
                <Route path="/reels/:playerId" component={ReelPage} />
                <Route path="/team-comparison">
                  <Redirect to="/analytics?tab=teams" />
                </Route>
                <Route path="/report-card" component={ReportCardPage} />
                <Route path="/social-hub">
                  <Redirect to="/community?tab=connect" />
                </Route>
                <Route path="/leagues" component={LeagueHub} />
                <Route path="/leagues/:id" component={LeagueDetail} />
                <Route path="/recruiter" component={RecruiterDashboard} />
                <Route path="/recruiter-directory" component={RecruiterDirectory} />
                <Route path="/whos-watching" component={WhosWatching} />
                <Route path="/recruiting" component={RecruitingHub} />
                <Route path="/college-recruiting">
                  <Redirect to="/recruiting?tab=schools" />
                </Route>
                <Route path="/camps-showcases">
                  <Redirect to="/recruiting?tab=events" />
                </Route>
                <Route path="/colleges/:id" component={CollegeDetail} />
                <Route path="/family" component={GuardianDashboard} />
                <Route path="/transfer-portal" component={TransferPortal} />
                <Route path="/canvas" component={CanvasPage} />
                {/* Not in SHARED_ROUTES any more, so the role guard denies
                    this before the route matches (pivot audit, app audit item
                    3). Left mounted so it still works behind that guard. */}
                <Route path="/debug" component={DebugPage} />
                <Route component={NotFound} />
              </Switch>
              </Suspense>
            </PageTransition>
          </main>
          {caliberShell && <CaliberFooter />}
        </div>
        {!caliberShell && (
          <>
            <MobileNav userRole={resolvedUser.role!} playerId={resolvedUser.playerId} />
            <FloatingActionButton userRole={resolvedUser.role!} playerId={resolvedUser.playerId} />
          </>
        )}
      </div>
    </>
  );
}

function App() {
  useEffect(() => {
    // Dark-only experience for now — force dark regardless of any stored preference.
    document.documentElement.classList.add("dark");
    localStorage.setItem("caliber-theme", "dark");
  }, []);

  return (
    <ErrorBoundary>
      <AuroraDefs />
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ThemeProvider>
            <EquippedItemsProvider>
              <SportProvider>
                <CelebrationProvider>
                  <XPNotificationProvider>
                    <Toaster />
                    <InstallPrompt />
                    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="w-8 h-8 text-accent animate-spin" /></div>}>
                    <Switch>
                    <Route path="/admin" component={Admin} />
                    <Route path="/profile/:id/public" component={PublicPlayerProfile} />
                    <Route path="/recruit/:id" component={PublicRecruitProfile} />
                    <Route path="/discover/players" component={PlayerDirectory} />
                    <Route path="/challenge/:code" component={ChallengePage} />
                    <Route path="/join/:code" component={JoinPage} />
                    {/* The claim landing is public on purpose: an invited
                        teammate has no account yet, and the referrer's card is
                        the first thing they should see (pivot Section 7). */}
                    <Route path="/claim/:token" component={ClaimCard} />
                    <Route>
                      <MainRouter />
                    </Route>
                  </Switch>
                    </Suspense>
                  </XPNotificationProvider>
                </CelebrationProvider>
              </SportProvider>
            </EquippedItemsProvider>
          </ThemeProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;

import { Switch, Route, useLocation, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Loader2 } from "lucide-react";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Login from "@/pages/login";
import VersionHistory from "@/pages/version-history";
import DFDArabic from "@/pages/dfd-arabic";
import DFDEnglish from "@/pages/dfd-english";

async function checkAuthStatus() {
  const token = localStorage.getItem("auth_token");
  const response = await fetch("/api/auth/status", {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) {
    throw new Error("Failed to check auth status");
  }
  return response.json();
}

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { data, isLoading } = useQuery({
    queryKey: ["auth-status"],
    queryFn: checkAuthStatus,
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50" dir="rtl">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="mr-2 text-gray-600">جاري التحقق...</span>
      </div>
    );
  }

  if (!data?.isAuthenticated) {
    return <Redirect to="/login" />;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/history" component={VersionHistory} />
      <Route path="/dfd-ar" component={DFDArabic} />
      <Route path="/dfd-en" component={DFDEnglish} />
      <Route path="/" component={Dashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function Footer() {
  return (
    <footer className="bg-gray-800 text-white py-4 mt-auto" dir="rtl">
      <div className="container mx-auto px-4 text-center">
        <p className="text-sm mb-1">© 1447 مدرسة الرياض الابتدائية</p>
        <p className="text-xs text-gray-400">تصميم وتطوير: صالح سفر الغامدي</p>
      </div>
    </footer>
  );
}

function AppContent() {
  const [location] = useLocation();
  const isDFDPage = location.startsWith('/dfd-');
  
  return (
    <div className="min-h-screen flex flex-col">
      <Toaster />
      <SonnerToaster position="top-center" richColors />
      <div className="flex-1">
        <Router />
      </div>
      {!isDFDPage && <Footer />}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppContent />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

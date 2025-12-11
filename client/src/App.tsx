import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";

// Pages
import Dashboard from "./pages/Dashboard";
import Reports from "./pages/Reports";
import ReportEditor from "./pages/ReportEditor";
import Objects from "./pages/Objects";
import Lots from "./pages/Lots";
import Settings from "./pages/Settings";
import ReportPdf from "./pages/ReportPdf";
import Notifications from "./pages/Notifications";
import QuickInspection from "./pages/QuickInspection";
import { MobileNavBar, MobileFAB } from "./components/MobileNavBar";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/reports" component={Reports} />
      <Route path="/reports/new" component={ReportEditor} />
      <Route path="/reports/:id" component={ReportEditor} />
      <Route path="/reports/:id/pdf" component={ReportPdf} />
      <Route path="/objects" component={Objects} />
      <Route path="/lots" component={Lots} />
      <Route path="/settings" component={Settings} />
      <Route path="/notifications" component={Notifications} />
      <Route path="/quick-inspection" component={QuickInspection} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <LanguageProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
            <MobileNavBar />
            <MobileFAB />
          </TooltipProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

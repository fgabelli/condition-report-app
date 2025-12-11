import { useLocation } from "wouter";
import { LayoutDashboard, FileText, Package, Layers, Settings, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

interface NavItem {
  path: string;
  icon: React.ReactNode;
  labelKey: string;
}

const navItems: NavItem[] = [
  { path: "/", icon: <LayoutDashboard className="h-5 w-5" />, labelKey: "nav.dashboard" },
  { path: "/reports", icon: <FileText className="h-5 w-5" />, labelKey: "nav.reports" },
  { path: "/objects", icon: <Package className="h-5 w-5" />, labelKey: "nav.objects" },
  { path: "/lots", icon: <Layers className="h-5 w-5" />, labelKey: "nav.lots" },
  { path: "/settings", icon: <Settings className="h-5 w-5" />, labelKey: "nav.settings" },
];

export function MobileNavBar() {
  const [location, navigate] = useLocation();
  const { t } = useLanguage();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t safe-area-bottom md:hidden">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = location === item.path || 
            (item.path !== "/" && location.startsWith(item.path));
          
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                "flex flex-col items-center justify-center flex-1 h-full py-2 px-1 transition-colors",
                "active:bg-muted/50 touch-manipulation",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              {item.icon}
              <span className="text-[10px] mt-1 font-medium truncate">
                {t(item.labelKey)}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/**
 * Floating Action Button per azione rapida (nuovo report)
 */
export function MobileFAB() {
  const [, navigate] = useLocation();
  const { t } = useLanguage();

  return (
    <button
      onClick={() => navigate("/reports/new")}
      className={cn(
        "fixed right-4 bottom-20 z-50 md:hidden",
        "flex items-center justify-center",
        "w-14 h-14 rounded-full",
        "bg-primary text-primary-foreground",
        "shadow-lg shadow-primary/25",
        "active:scale-95 transition-transform",
        "touch-manipulation"
      )}
      aria-label={t("reports.new")}
    >
      <Plus className="h-6 w-6" />
    </button>
  );
}

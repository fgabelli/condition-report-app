import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useLanguage } from "@/contexts/LanguageContext";
import { Package, FileText, Layers, TrendingUp } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { CONDITION_LEVELS, SEVERITY_LEVELS } from "@shared/constants";
import { format } from "date-fns";
import { it, enUS } from "date-fns/locale";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  
  const { data: stats, isLoading: statsLoading } = trpc.dashboard.stats.useQuery();
  const { data: conditionData } = trpc.dashboard.reportsByCondition.useQuery();
  const { data: severityData } = trpc.dashboard.defectsBySeverity.useQuery();

  const dateLocale = language === "it" ? it : enUS;

  const conditionChartData = conditionData?.map(item => ({
    name: CONDITION_LEVELS.find(c => c.value === item.condition)?.labelIt || item.condition,
    value: Number(item.count),
    color: CONDITION_LEVELS.find(c => c.value === item.condition)?.color || "#888",
  })) || [];

  const severityChartData = severityData?.map(item => ({
    name: SEVERITY_LEVELS.find(s => s.value === item.severity)?.labelIt || item.severity,
    value: Number(item.count),
    color: SEVERITY_LEVELS.find(s => s.value === item.severity)?.color || "#888",
  })) || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">{t("dashboard.title")}</h1>
            <p className="text-muted-foreground">
              Benvenuto, {user?.name || user?.email || "Utente"}
            </p>
          </div>
          <Link href="/reports/new">
            <Button className="gap-2">
              <FileText className="h-4 w-4" />
              {t("reports.new")}
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("dashboard.totalObjects")}</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalObjects || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("dashboard.totalReports")}</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalReports || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("dashboard.totalLots")}</CardTitle>
              <Layers className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalLots || 0}</div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>{t("dashboard.conditionOverview")}</CardTitle>
              <CardDescription>Distribuzione delle condizioni degli oggetti</CardDescription>
            </CardHeader>
            <CardContent>
              {conditionChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={conditionChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {conditionChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[250px] text-muted-foreground">
                  Nessun dato disponibile
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("dashboard.defectsBySeverity")}</CardTitle>
              <CardDescription>Numero di difetti per livello di gravità</CardDescription>
            </CardHeader>
            <CardContent>
              {severityChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={severityChartData}>
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {severityChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[250px] text-muted-foreground">
                  Nessun dato disponibile
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Reports */}
        <Card>
          <CardHeader>
            <CardTitle>{t("dashboard.recentReports")}</CardTitle>
            <CardDescription>Ultimi report creati</CardDescription>
          </CardHeader>
          <CardContent>
            {stats?.recentReports && stats.recentReports.length > 0 ? (
              <div className="space-y-4">
                {stats.recentReports.map((report) => (
                  <Link key={report.id} href={`/reports/${report.id}`}>
                    <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{report.reportNumber}</p>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(report.createdAt), "PPp", { locale: dateLocale })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span 
                          className="px-2 py-1 text-xs rounded-full"
                          style={{ 
                            backgroundColor: CONDITION_LEVELS.find(c => c.value === report.overallCondition)?.color + "20",
                            color: CONDITION_LEVELS.find(c => c.value === report.overallCondition)?.color,
                          }}
                        >
                          {CONDITION_LEVELS.find(c => c.value === report.overallCondition)?.labelIt || report.overallCondition}
                        </span>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          report.status === "completato" ? "bg-green-100 text-green-700" :
                          report.status === "bozza" ? "bg-yellow-100 text-yellow-700" :
                          "bg-gray-100 text-gray-700"
                        }`}>
                          {report.status}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Nessun report ancora creato</p>
                <Link href="/reports/new">
                  <Button variant="link" className="mt-2">
                    Crea il tuo primo report
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

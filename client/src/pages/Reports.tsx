import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { useLanguage } from "@/contexts/LanguageContext";
import { FileText, Plus, Search, MoreHorizontal, Eye, Download, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { REPORT_TYPES, REPORT_STATUS, CONDITION_LEVELS } from "@shared/constants";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Link } from "wouter";
import { format } from "date-fns";
import { it, enUS } from "date-fns/locale";

export default function Reports() {
  const { t, language } = useLanguage();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("");

  const dateLocale = language === "it" ? it : enUS;

  const { data: reports, isLoading, refetch } = trpc.reports.list.useQuery({
    search: search || undefined,
    status: statusFilter || undefined,
    reportType: typeFilter || undefined,
  });

  const deleteMutation = trpc.reports.delete.useMutation({
    onSuccess: () => {
      toast.success("Report eliminato");
      refetch();
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">{t("reports.title")}</h1>
          <Link href="/reports/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              {t("reports.new")}
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex gap-4 flex-wrap">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t("common.search")}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={typeFilter || "__all__"} onValueChange={(v) => setTypeFilter(v === "__all__" ? "" : v)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Tutti i tipi" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">Tutti i tipi</SelectItem>
                  {REPORT_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {language === "it" ? t.labelIt : t.labelEn}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter || "__all__"} onValueChange={(v) => setStatusFilter(v === "__all__" ? "" : v)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Tutti gli stati" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">Tutti gli stati</SelectItem>
                  {REPORT_STATUS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {language === "it" ? s.labelIt : s.labelEn}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Reports List */}
        <Card>
          <CardContent className="pt-6">
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                {t("common.loading")}
              </div>
            ) : reports && reports.length > 0 ? (
              <div className="space-y-2">
                {reports.map((report) => (
                  <div
                    key={report.id}
                    className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <FileText className="h-8 w-8 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{report.reportNumber}</p>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(report.createdAt), "PPp", { locale: dateLocale })}
                          {" • "}
                          {REPORT_TYPES.find(t => t.value === report.reportType)?.labelIt || report.reportType}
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
                        {REPORT_STATUS.find(s => s.value === report.status)?.labelIt || report.status}
                      </span>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <Link href={`/reports/${report.id}`}>
                            <DropdownMenuItem>
                              <Eye className="h-4 w-4 mr-2" />
                              Visualizza
                            </DropdownMenuItem>
                          </Link>
                          <Link href={`/reports/${report.id}/pdf`}>
                            <DropdownMenuItem>
                              <Download className="h-4 w-4 mr-2" />
                              {t("reports.exportPdf")}
                            </DropdownMenuItem>
                          </Link>
                          <DropdownMenuItem 
                            className="text-destructive"
                            onClick={() => {
                              if (confirm("Sei sicuro di voler eliminare questo report?")) {
                                deleteMutation.mutate({ id: report.id });
                              }
                            }}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            {t("common.delete")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>{t("common.noResults")}</p>
                <Link href="/reports/new">
                  <Button variant="link" className="mt-2">
                    {t("reports.new")}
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

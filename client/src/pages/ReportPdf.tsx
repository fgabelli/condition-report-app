import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Printer, Download, Loader2 } from "lucide-react";
import { useEffect, useRef } from "react";

export default function ReportPdf() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const reportId = Number(params.id);

  const { data, isLoading, error } = trpc.reports.exportPdf.useQuery(
    { id: reportId },
    { enabled: !!reportId }
  );

  useEffect(() => {
    if (data?.html && iframeRef.current) {
      const doc = iframeRef.current.contentDocument;
      if (doc) {
        doc.open();
        doc.write(data.html);
        doc.close();
      }
    }
  }, [data?.html]);

  const handlePrint = () => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.print();
    }
  };

  const handleDownload = () => {
    if (!data?.html) return;
    
    const blob = new Blob([data.html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `condition-report-${reportId}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <p className="text-destructive">Errore nel caricamento del report</p>
        <Button variant="outline" onClick={() => navigate("/reports")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Torna ai Report
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 border-b bg-background">
        <Button variant="ghost" onClick={() => navigate(`/reports/${reportId}`)}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Torna al Report
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleDownload}>
            <Download className="h-4 w-4 mr-2" />
            Scarica HTML
          </Button>
          <Button onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            Stampa / PDF
          </Button>
        </div>
      </div>

      {/* PDF Preview */}
      <div className="flex-1 bg-muted p-4 overflow-auto">
        <div className="max-w-4xl mx-auto bg-white shadow-lg">
          <iframe
            ref={iframeRef}
            className="w-full h-[calc(100vh-120px)] border-0"
            title="Report Preview"
          />
        </div>
      </div>
    </div>
  );
}

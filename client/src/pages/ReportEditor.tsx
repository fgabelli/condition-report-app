import { useState, useEffect } from "react";
import { useParams, useLocation, useSearch } from "wouter";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { useLanguage } from "@/contexts/LanguageContext";
import { ImageAnnotator, Annotation } from "@/components/ImageAnnotator";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import { 
  Save, FileText, Image, AlertTriangle, Wand2, Mic, 
  Plus, Trash2, Loader2, CheckCircle, ArrowLeft, Download
} from "lucide-react";
import { toast } from "sonner";
import { REPORT_TYPES, CONDITION_LEVELS, SEVERITY_LEVELS } from "@shared/constants";

export default function ReportEditor() {
  const params = useParams<{ id?: string }>();
  const searchParams = useSearch();
  const [, navigate] = useLocation();
  const { t, language } = useLanguage();
  const isNew = !params.id || params.id === "new";
  const reportId = isNew ? null : Number(params.id);

  // Get objectId from URL params for new reports
  const urlParams = new URLSearchParams(searchParams);
  const preselectedObjectId = urlParams.get("objectId");

  const [formData, setFormData] = useState({
    objectId: preselectedObjectId ? Number(preselectedObjectId) : 0,
    reportType: "arrivo" as const,
    overallCondition: "buono" as const,
    conditionNotes: "",
    handlingNotes: "",
    recommendations: "",
    environmentConditions: { temperature: undefined as number | undefined, humidity: undefined as number | undefined },
  });

  const [selectedPhotoId, setSelectedPhotoId] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [defectDialogOpen, setDefectDialogOpen] = useState(false);

  // Queries
  const { data: report, refetch: refetchReport } = trpc.reports.get.useQuery(
    { id: reportId! },
    { enabled: !!reportId }
  );
  const { data: objects } = trpc.objects.list.useQuery({});
  const { data: materials } = trpc.materials.list.useQuery();
  const { data: defectTypes } = trpc.defectTypes.list.useQuery();

  // Mutations
  const createMutation = trpc.reports.create.useMutation({
    onSuccess: (data) => {
      toast.success("Report creato");
      navigate(`/reports/${data.id}`);
    },
    onError: (error) => toast.error(error.message),
  });

  const updateMutation = trpc.reports.update.useMutation({
    onSuccess: () => {
      toast.success("Report salvato");
      refetchReport();
    },
    onError: (error) => toast.error(error.message),
  });

  const signMutation = trpc.reports.sign.useMutation({
    onSuccess: () => {
      toast.success("Report firmato e completato");
      refetchReport();
    },
    onError: (error) => toast.error(error.message),
  });

  const uploadPhotoMutation = trpc.photos.upload.useMutation({
    onSuccess: () => {
      toast.success("Foto caricata");
      refetchReport();
      setIsUploading(false);
    },
    onError: (error) => {
      toast.error(error.message);
      setIsUploading(false);
    },
  });

  const updateAnnotationsMutation = trpc.photos.updateAnnotations.useMutation({
    onSuccess: () => {
      toast.success("Annotazioni salvate");
      refetchReport();
    },
  });

  const deletePhotoMutation = trpc.photos.delete.useMutation({
    onSuccess: () => {
      toast.success("Foto eliminata");
      refetchReport();
      setSelectedPhotoId(null);
    },
  });

  const analyzeImageMutation = trpc.ai.analyzeImage.useMutation();
  const generateDescriptionMutation = trpc.ai.generateDescription.useMutation();

  const createDefectMutation = trpc.defects.create.useMutation({
    onSuccess: () => {
      toast.success("Difetto aggiunto");
      refetchReport();
      setDefectDialogOpen(false);
    },
  });

  const deleteDefectMutation = trpc.defects.delete.useMutation({
    onSuccess: () => {
      toast.success("Difetto eliminato");
      refetchReport();
    },
  });

  // Load report data
  useEffect(() => {
    if (report) {
      setFormData({
        objectId: report.objectId,
        reportType: report.reportType as any,
        overallCondition: report.overallCondition as any,
        conditionNotes: report.conditionNotes || "",
        handlingNotes: report.handlingNotes || "",
        recommendations: report.recommendations || "",
        environmentConditions: report.environmentConditions as any || {},
      });
    }
  }, [report]);

  const handleSave = () => {
    if (isNew) {
      if (!formData.objectId) {
        toast.error("Seleziona un oggetto");
        return;
      }
      createMutation.mutate(formData);
    } else {
      updateMutation.mutate({ id: reportId!, ...formData });
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !reportId) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(",")[1];
      uploadPhotoMutation.mutate({
        reportId,
        fileData: base64,
        fileName: file.name,
        mimeType: file.type,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleAIAnalysis = async () => {
    const selectedPhoto = report?.photos?.find(p => p.id === selectedPhotoId);
    if (!selectedPhoto) return;

    setIsAnalyzing(true);
    try {
      const material = materials?.find(m => m.id === report?.object?.materialId);
      const result = await analyzeImageMutation.mutateAsync({
        imageUrl: selectedPhoto.originalUrl,
        materialType: material?.name,
        objectDescription: report?.object?.description || undefined,
        language,
      });

      // Create defects from AI analysis
      for (const defect of result.defects) {
        await createDefectMutation.mutateAsync({
          reportId: reportId!,
          photoId: selectedPhotoId!,
          customDefectName: defect.type,
          severity: mapSeverity(defect.severity),
          location: defect.position,
          description: defect.description,
          aiGenerated: true,
        });
      }

      toast.success(`${result.defects.length} difetti rilevati dall'AI`);
    } catch (error) {
      toast.error("Errore nell'analisi AI");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const mapSeverity = (severity: string): "lieve" | "moderato" | "grave" | "critico" => {
    const map: Record<string, "lieve" | "moderato" | "grave" | "critico"> = {
      minor: "lieve", lieve: "lieve",
      moderate: "moderato", moderato: "moderato",
      severe: "grave", grave: "grave",
      critical: "critico", critico: "critico",
    };
    return map[severity.toLowerCase()] || "moderato";
  };

  const selectedPhoto = report?.photos?.find(p => p.id === selectedPhotoId);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate("/reports")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t("common.back")}
            </Button>
            <div>
              <h1 className="text-2xl font-bold">
                {isNew ? t("reports.new") : report?.reportNumber || "Report"}
              </h1>
              {report?.status && (
                <span className={`text-sm px-2 py-0.5 rounded-full ${
                  report.status === "completato" ? "bg-green-100 text-green-700" :
                  report.status === "bozza" ? "bg-yellow-100 text-yellow-700" :
                  "bg-gray-100 text-gray-700"
                }`}>
                  {report.status}
                </span>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            {!isNew && report?.status === "bozza" && (
              <Button variant="outline" onClick={() => signMutation.mutate({ id: reportId! })}>
                <CheckCircle className="h-4 w-4 mr-2" />
                {t("reports.sign")}
              </Button>
            )}
            <Button onClick={handleSave} disabled={createMutation.isPending || updateMutation.isPending}>
              <Save className="h-4 w-4 mr-2" />
              {t("common.save")}
            </Button>
          </div>
        </div>

        <Tabs defaultValue="details" className="space-y-4">
          <TabsList>
            <TabsTrigger value="details">
              <FileText className="h-4 w-4 mr-2" />
              Dettagli
            </TabsTrigger>
            <TabsTrigger value="photos" disabled={isNew}>
              <Image className="h-4 w-4 mr-2" />
              {t("reports.photos")} {report?.photos?.length ? `(${report.photos.length})` : ""}
            </TabsTrigger>
            <TabsTrigger value="defects" disabled={isNew}>
              <AlertTriangle className="h-4 w-4 mr-2" />
              {t("reports.defects")} {report?.defects?.length ? `(${report.defects.length})` : ""}
            </TabsTrigger>
          </TabsList>

          {/* Details Tab */}
          <TabsContent value="details" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Informazioni Report</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Oggetto *</Label>
                    <Select 
                      value={formData.objectId?.toString() || ""} 
                      onValueChange={(v) => setFormData(prev => ({ ...prev, objectId: Number(v) }))}
                      disabled={!isNew}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleziona oggetto" />
                      </SelectTrigger>
                      <SelectContent>
                        {objects?.map((obj) => (
                          <SelectItem key={obj.id} value={obj.id.toString()}>
                            {obj.accessNumber} - {obj.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>{t("reports.type")}</Label>
                    <Select 
                      value={formData.reportType} 
                      onValueChange={(v: any) => setFormData(prev => ({ ...prev, reportType: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {REPORT_TYPES.map((t) => (
                          <SelectItem key={t.value} value={t.value}>
                            {language === "it" ? t.labelIt : t.labelEn}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>{t("reports.condition")}</Label>
                  <Select 
                    value={formData.overallCondition} 
                    onValueChange={(v: any) => setFormData(prev => ({ ...prev, overallCondition: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CONDITION_LEVELS.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: c.color }} />
                            {language === "it" ? c.labelIt : c.labelEn}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>{t("reports.notes")}</Label>
                    <VoiceRecorder 
                      onTranscription={(text) => setFormData(prev => ({ 
                        ...prev, 
                        conditionNotes: prev.conditionNotes + (prev.conditionNotes ? "\n" : "") + text 
                      }))} 
                    />
                  </div>
                  <Textarea 
                    value={formData.conditionNotes}
                    onChange={(e) => setFormData(prev => ({ ...prev, conditionNotes: e.target.value }))}
                    rows={4}
                    placeholder="Descrivi le condizioni generali dell'oggetto..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Temperatura (°C)</Label>
                    <Input 
                      type="number"
                      value={formData.environmentConditions.temperature || ""}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        environmentConditions: { ...prev.environmentConditions, temperature: Number(e.target.value) || undefined }
                      }))}
                      placeholder="es. 20"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Umidità (%)</Label>
                    <Input 
                      type="number"
                      value={formData.environmentConditions.humidity || ""}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        environmentConditions: { ...prev.environmentConditions, humidity: Number(e.target.value) || undefined }
                      }))}
                      placeholder="es. 50"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>{t("reports.recommendations")}</Label>
                  <Textarea 
                    value={formData.recommendations}
                    onChange={(e) => setFormData(prev => ({ ...prev, recommendations: e.target.value }))}
                    rows={3}
                    placeholder="Raccomandazioni per la conservazione..."
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Photos Tab */}
          <TabsContent value="photos" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{t("reports.photos")}</CardTitle>
                  <div className="flex gap-2">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                      id="photo-upload"
                    />
                    <label htmlFor="photo-upload">
                      <Button asChild disabled={isUploading}>
                        <span>
                          {isUploading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
                          {t("photos.upload")}
                        </span>
                      </Button>
                    </label>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {report?.photos && report.photos.length > 0 ? (
                  <div className="grid grid-cols-4 gap-4 mb-4">
                    {report.photos.map((photo) => (
                      <div 
                        key={photo.id}
                        className={`relative cursor-pointer rounded-lg overflow-hidden border-2 transition-colors ${
                          selectedPhotoId === photo.id ? "border-primary" : "border-transparent"
                        }`}
                        onClick={() => setSelectedPhotoId(photo.id)}
                      >
                        <img 
                          src={photo.originalUrl} 
                          alt={photo.fileName || "Photo"} 
                          className="w-full h-32 object-cover"
                        />
                        <Button
                          variant="destructive"
                          size="sm"
                          className="absolute top-1 right-1 h-6 w-6 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            deletePhotoMutation.mutate({ id: photo.id });
                          }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Image className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Nessuna foto caricata</p>
                  </div>
                )}

                {selectedPhoto && (
                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-medium">{t("photos.annotate")}</h3>
                      <Button 
                        variant="outline" 
                        onClick={handleAIAnalysis}
                        disabled={isAnalyzing}
                      >
                        {isAnalyzing ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Wand2 className="h-4 w-4 mr-2" />
                        )}
                        {t("defects.aiAnalyze")}
                      </Button>
                    </div>
                    <ImageAnnotator
                      imageUrl={selectedPhoto.originalUrl}
                      annotations={(selectedPhoto.annotations as Annotation[]) || []}
                      onAnnotationsChange={(annotations) => {
                        updateAnnotationsMutation.mutate({
                          id: selectedPhoto.id,
                          annotations,
                        });
                      }}
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Defects Tab */}
          <TabsContent value="defects" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{t("reports.defects")}</CardTitle>
                  <Dialog open={defectDialogOpen} onOpenChange={setDefectDialogOpen}>
                    <DialogTrigger asChild>
                      <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        {t("defects.add")}
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{t("defects.add")}</DialogTitle>
                      </DialogHeader>
                      <DefectForm
                        reportId={reportId!}
                        defectTypes={defectTypes || []}
                        onSubmit={(data) => createDefectMutation.mutate(data)}
                        onCancel={() => setDefectDialogOpen(false)}
                        isPending={createDefectMutation.isPending}
                      />
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {report?.defects && report.defects.length > 0 ? (
                  <div className="space-y-3">
                    {report.defects.map((defect) => (
                      <div key={defect.id} className="flex items-start justify-between p-4 rounded-lg border">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium">
                              {defect.customDefectName || defectTypes?.find(d => d.id === defect.defectTypeId)?.name}
                            </span>
                            <span 
                              className="px-2 py-0.5 text-xs rounded-full"
                              style={{ 
                                backgroundColor: SEVERITY_LEVELS.find(s => s.value === defect.severity)?.color + "20",
                                color: SEVERITY_LEVELS.find(s => s.value === defect.severity)?.color,
                              }}
                            >
                              {SEVERITY_LEVELS.find(s => s.value === defect.severity)?.labelIt}
                            </span>
                            {defect.aiGenerated && (
                              <span className="px-2 py-0.5 text-xs rounded-full bg-purple-100 text-purple-700">
                                AI
                              </span>
                            )}
                          </div>
                          {defect.location && (
                            <p className="text-sm text-muted-foreground">Posizione: {defect.location}</p>
                          )}
                          {defect.description && (
                            <p className="text-sm mt-1">{defect.description}</p>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteDefectMutation.mutate({ id: defect.id })}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Nessun difetto documentato</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

// Defect Form Component
function DefectForm({ 
  reportId, 
  defectTypes, 
  onSubmit, 
  onCancel,
  isPending 
}: { 
  reportId: number;
  defectTypes: any[];
  onSubmit: (data: any) => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  const { t, language } = useLanguage();
  const [formData, setFormData] = useState({
    defectTypeId: undefined as number | undefined,
    customDefectName: "",
    severity: "moderato" as const,
    location: "",
    description: "",
  });

  const generateDescriptionMutation = trpc.ai.generateDescription.useMutation({
    onSuccess: (data) => {
      const desc = typeof data.description === 'string' ? data.description : '';
      setFormData(prev => ({ ...prev, description: desc }));
      toast.success("Descrizione generata");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      reportId,
      ...formData,
      defectTypeId: formData.defectTypeId || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>{t("defects.type")}</Label>
        <Select 
          value={formData.defectTypeId?.toString() || "custom"} 
          onValueChange={(v) => {
            if (v === "custom") {
              setFormData(prev => ({ ...prev, defectTypeId: undefined }));
            } else {
              setFormData(prev => ({ ...prev, defectTypeId: Number(v), customDefectName: "" }));
            }
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Seleziona tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="custom">Personalizzato</SelectItem>
            {defectTypes.map((d) => (
              <SelectItem key={d.id} value={d.id.toString()}>{d.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {!formData.defectTypeId && (
        <div className="space-y-2">
          <Label>Nome Difetto</Label>
          <Input 
            value={formData.customDefectName}
            onChange={(e) => setFormData(prev => ({ ...prev, customDefectName: e.target.value }))}
            placeholder="es. Graffio superficiale"
          />
        </div>
      )}

      <div className="space-y-2">
        <Label>{t("defects.severity")}</Label>
        <Select 
          value={formData.severity} 
          onValueChange={(v: any) => setFormData(prev => ({ ...prev, severity: v }))}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SEVERITY_LEVELS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
                  {language === "it" ? s.labelIt : s.labelEn}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>{t("defects.location")}</Label>
        <Input 
          value={formData.location}
          onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
          placeholder="es. Angolo superiore destro"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>{t("defects.description")}</Label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              const defectName = formData.customDefectName || defectTypes.find(d => d.id === formData.defectTypeId)?.name;
              if (defectName) {
                generateDescriptionMutation.mutate({
                  defectType: defectName,
                  severity: formData.severity,
                  language,
                });
              }
            }}
            disabled={generateDescriptionMutation.isPending}
          >
            {generateDescriptionMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-1 animate-spin" />
            ) : (
              <Wand2 className="h-4 w-4 mr-1" />
            )}
            {t("defects.aiGenerate")}
          </Button>
        </div>
        <Textarea 
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          rows={4}
          placeholder="Descrizione dettagliata del difetto..."
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" disabled={isPending}>
          {t("common.save")}
        </Button>
      </div>
    </form>
  );
}

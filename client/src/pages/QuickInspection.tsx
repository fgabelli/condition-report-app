import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { MobileCameraButton } from "@/components/CameraButton";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import { trpc } from "@/lib/trpc";
import { useLanguage } from "@/contexts/LanguageContext";
import { ArrowLeft, ArrowRight, Check, Camera, Mic, Sparkles, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { REPORT_TYPES, SEVERITY_LEVELS } from "@shared/constants";

const CONDITION_STATES = [
  { value: "eccellente", labelIt: "Eccellente", labelEn: "Excellent" },
  { value: "buono", labelIt: "Buono", labelEn: "Good" },
  { value: "discreto", labelIt: "Discreto", labelEn: "Fair" },
  { value: "mediocre", labelIt: "Mediocre", labelEn: "Poor" },
  { value: "cattivo", labelIt: "Cattivo", labelEn: "Bad" },
  { value: "critico", labelIt: "Critico", labelEn: "Critical" },
];

interface CapturedPhoto {
  id: string;
  webPath: string;
  base64: string;
}

interface DetectedDefect {
  type: string;
  severity: string;
  description: string;
  position?: string;
}

export default function QuickInspection() {
  const [, navigate] = useLocation();
  const { t, language } = useLanguage();
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  // Step 1: Selezione oggetto
  const [selectedObjectId, setSelectedObjectId] = useState<number | null>(null);
  const [reportType, setReportType] = useState("arrivo");

  // Step 2: Foto
  const [photos, setPhotos] = useState<CapturedPhoto[]>([]);

  // Step 3: Difetti
  const [defects, setDefects] = useState<DetectedDefect[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Step 4: Note e condizione
  const [condition, setCondition] = useState("buono");
  const [notes, setNotes] = useState("");

  const { data: objects } = trpc.objects.list.useQuery({});
  const { data: defectTypes } = trpc.defectTypes.list.useQuery();

  const createReportMutation = trpc.reports.create.useMutation({
    onSuccess: (data) => {
      toast.success("Report creato con successo!");
      navigate(`/reports/${data.id}`);
    },
    onError: (error) => toast.error(error.message),
  });

  const analyzeImageMutation = trpc.ai.analyzeImage.useMutation({
    onSuccess: (data) => {
      if (data.defects && data.defects.length > 0) {
        const newDefects = data.defects.map((d: any) => ({
          type: d.type,
          severity: d.severity,
          description: d.description,
          position: d.position,
        }));
        setDefects(prev => [...prev, ...newDefects]);
        toast.success(`${data.defects.length} difetti rilevati`);
      } else {
        toast.info("Nessun difetto rilevato");
      }
    },
    onError: () => toast.error("Errore nell'analisi"),
  });

  const handlePhotoCapture = (base64: string, webPath: string) => {
    const newPhoto: CapturedPhoto = {
      id: `photo_${Date.now()}`,
      webPath,
      base64,
    };
    setPhotos(prev => [...prev, newPhoto]);
  };

  const removePhoto = (id: string) => {
    setPhotos(prev => prev.filter(p => p.id !== id));
  };

  const analyzeAllPhotos = async () => {
    if (photos.length === 0) {
      toast.error("Aggiungi almeno una foto");
      return;
    }

    setIsAnalyzing(true);
    const selectedObject = objects?.find(o => o.id === selectedObjectId);
    const materialName = "sconosciuto"; // TODO: fetch material name

    for (const photo of photos) {
      try {
        await analyzeImageMutation.mutateAsync({
          imageUrl: photo.webPath,
          materialType: materialName,
        });
      } catch (error) {
        console.error("Errore analisi foto:", error);
      }
    }
    setIsAnalyzing(false);
  };

  const handleVoiceTranscription = (text: string) => {
    setNotes(prev => prev + (prev ? " " : "") + text);
  };

  const addManualDefect = () => {
    setDefects(prev => [...prev, {
      type: "",
      severity: "lieve",
      description: "",
    }]);
  };

  const updateDefect = (index: number, field: keyof DetectedDefect, value: string) => {
    setDefects(prev => prev.map((d, i) => i === index ? { ...d, [field]: value } : d));
  };

  const removeDefect = (index: number) => {
    setDefects(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!selectedObjectId) {
      toast.error("Seleziona un oggetto");
      return;
    }

    // TODO: Implementare upload foto e creazione report completo
    createReportMutation.mutate({
      objectId: selectedObjectId,
      reportType: reportType as any,
      overallCondition: condition as any,
    });
  };

  const canProceed = () => {
    switch (step) {
      case 1: return selectedObjectId !== null;
      case 2: return photos.length > 0;
      case 3: return true; // Difetti opzionali
      case 4: return true;
      default: return false;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="mobile-header flex items-center justify-between">
        <button onClick={() => navigate("/")} className="touch-manipulation p-2 -ml-2">
          <ArrowLeft className="h-6 w-6" />
        </button>
        <h1 className="font-semibold">Ispezione Rapida</h1>
        <div className="w-10" />
      </div>

      {/* Progress */}
      <div className="px-4 py-3 border-b">
        <div className="flex gap-2">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors ${
                i < step ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>
        <p className="text-sm text-muted-foreground mt-2">
          Passo {step} di {totalSteps}
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4 mobile-content">
        {/* Step 1: Selezione Oggetto */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Seleziona Oggetto</h2>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Oggetto *</label>
              <Select 
                value={selectedObjectId?.toString() || ""} 
                onValueChange={(v) => setSelectedObjectId(Number(v))}
              >
                <SelectTrigger className="h-12">
                  <SelectValue placeholder="Seleziona un oggetto" />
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
              <label className="text-sm font-medium">Tipo Report</label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger className="h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REPORT_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {language === "it" ? type.labelIt : type.labelEn}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {/* Step 2: Foto */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Aggiungi Foto</h2>
            
            <MobileCameraButton onPhotoCapture={handlePhotoCapture} />

            {photos.length > 0 && (
              <div className="photo-grid-mobile">
                {photos.map((photo) => (
                  <div key={photo.id} className="relative aspect-square">
                    <img
                      src={photo.webPath}
                      alt="Foto"
                      className="w-full h-full object-cover rounded-lg"
                    />
                    <button
                      onClick={() => removePhoto(photo.id)}
                      className="absolute top-1 right-1 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <p className="text-sm text-muted-foreground text-center">
              {photos.length} foto aggiunte
            </p>
          </div>
        )}

        {/* Step 3: Difetti */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Difetti Rilevati</h2>
              <Button
                variant="outline"
                size="sm"
                onClick={analyzeAllPhotos}
                disabled={isAnalyzing || photos.length === 0}
              >
                {isAnalyzing ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Sparkles className="h-4 w-4 mr-2" />
                )}
                Analizza con AI
              </Button>
            </div>

            {defects.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  <p>Nessun difetto rilevato</p>
                  <p className="text-sm mt-1">Usa l'AI per analizzare le foto o aggiungi manualmente</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {defects.map((defect, index) => (
                  <Card key={index}>
                    <CardContent className="p-3 space-y-3">
                      <div className="flex items-start justify-between">
                        <Select
                          value={defect.type}
                          onValueChange={(v) => updateDefect(index, "type", v)}
                        >
                          <SelectTrigger className="w-[140px]">
                            <SelectValue placeholder="Tipo" />
                          </SelectTrigger>
                          <SelectContent>
                            {defectTypes?.map((dt) => (
                              <SelectItem key={dt.id} value={dt.name}>
                                {dt.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <button
                          onClick={() => removeDefect(index)}
                          className="p-1 text-muted-foreground"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      
                      <Select
                        value={defect.severity}
                        onValueChange={(v) => updateDefect(index, "severity", v)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Gravità" />
                        </SelectTrigger>
                        <SelectContent>
                          {SEVERITY_LEVELS.map((s) => (
                            <SelectItem key={s.value} value={s.value}>
                              {language === "it" ? s.labelIt : s.labelEn}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Textarea
                        value={defect.description}
                        onChange={(e) => updateDefect(index, "description", e.target.value)}
                        placeholder="Descrizione..."
                        rows={2}
                      />
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            <Button variant="outline" onClick={addManualDefect} className="w-full">
              + Aggiungi difetto manualmente
            </Button>
          </div>
        )}

        {/* Step 4: Note e Condizione */}
        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Condizione e Note</h2>

            <div className="space-y-2">
              <label className="text-sm font-medium">Stato Conservazione</label>
              <Select value={condition} onValueChange={setCondition}>
                <SelectTrigger className="h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONDITION_STATES.map((c: any) => (
                    <SelectItem key={c.value} value={c.value}>
                      {language === "it" ? c.labelIt : c.labelEn}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Note</label>
                <VoiceRecorder 
                  onTranscription={handleVoiceTranscription}
                  language={language}
                />
              </div>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Aggiungi note sull'ispezione..."
                rows={4}
              />
            </div>

            {/* Riepilogo */}
            <Card className="bg-muted/50">
              <CardContent className="p-4">
                <h3 className="font-medium mb-2">Riepilogo</h3>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• Oggetto: {objects?.find(o => o.id === selectedObjectId)?.name || "-"}</li>
                  <li>• Foto: {photos.length}</li>
                  <li>• Difetti: {defects.length}</li>
                  <li>• Condizione: {CONDITION_STATES.find((c: any) => c.value === condition)?.labelIt}</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Footer Navigation */}
      <div className="border-t p-4 safe-area-bottom flex gap-3">
        {step > 1 && (
          <Button
            variant="outline"
            onClick={() => setStep(s => s - 1)}
            className="flex-1 h-12"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Indietro
          </Button>
        )}
        
        {step < totalSteps ? (
          <Button
            onClick={() => setStep(s => s + 1)}
            disabled={!canProceed()}
            className="flex-1 h-12"
          >
            Avanti
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={createReportMutation.isPending}
            className="flex-1 h-12"
          >
            {createReportMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Check className="h-4 w-4 mr-2" />
            )}
            Crea Report
          </Button>
        )}
      </div>
    </div>
  );
}

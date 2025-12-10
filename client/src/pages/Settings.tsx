import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { useLanguage } from "@/contexts/LanguageContext";
import { Settings as SettingsIcon, Globe, Palette, Plus, Trash2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { SEVERITY_LEVELS, DEFAULT_MATERIALS, DEFAULT_DEFECT_TYPES } from "@shared/constants";

export default function Settings() {
  const { t, language, setLanguage, languages } = useLanguage();
  const [materialDialogOpen, setMaterialDialogOpen] = useState(false);
  const [defectTypeDialogOpen, setDefectTypeDialogOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<any>(null);
  const [editingDefectType, setEditingDefectType] = useState<any>(null);

  const { data: materials, refetch: refetchMaterials } = trpc.materials.list.useQuery();
  const { data: defectTypes, refetch: refetchDefectTypes } = trpc.defectTypes.list.useQuery();

  const createMaterialMutation = trpc.materials.create.useMutation({
    onSuccess: () => {
      toast.success("Materiale creato");
      setMaterialDialogOpen(false);
      refetchMaterials();
    },
  });

  const updateMaterialMutation = trpc.materials.update.useMutation({
    onSuccess: () => {
      toast.success("Materiale aggiornato");
      setEditingMaterial(null);
      refetchMaterials();
    },
  });

  const deleteMaterialMutation = trpc.materials.delete.useMutation({
    onSuccess: () => {
      toast.success("Materiale eliminato");
      refetchMaterials();
    },
  });

  const createDefectTypeMutation = trpc.defectTypes.create.useMutation({
    onSuccess: () => {
      toast.success("Tipo difetto creato");
      setDefectTypeDialogOpen(false);
      refetchDefectTypes();
    },
  });

  const updateDefectTypeMutation = trpc.defectTypes.update.useMutation({
    onSuccess: () => {
      toast.success("Tipo difetto aggiornato");
      setEditingDefectType(null);
      refetchDefectTypes();
    },
  });

  const deleteDefectTypeMutation = trpc.defectTypes.delete.useMutation({
    onSuccess: () => {
      toast.success("Tipo difetto eliminato");
      refetchDefectTypes();
    },
  });

  const seedMaterialsMutation = trpc.materials.seedDefaults.useMutation({
    onSuccess: (data) => {
      toast.success(`${data.count} materiali aggiunti`);
      refetchMaterials();
    },
  });

  const seedDefectTypesMutation = trpc.defectTypes.seedDefaults.useMutation({
    onSuccess: (data) => {
      toast.success(`${data.count} tipi difetto aggiunti`);
      refetchDefectTypes();
    },
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <SettingsIcon className="h-8 w-8" />
          <h1 className="text-3xl font-bold">{t("settings.title")}</h1>
        </div>

        <Tabs defaultValue="general" className="space-y-4">
          <TabsList>
            <TabsTrigger value="general">
              <Globe className="h-4 w-4 mr-2" />
              Generale
            </TabsTrigger>
            <TabsTrigger value="materials">
              <Palette className="h-4 w-4 mr-2" />
              {t("settings.materials")}
            </TabsTrigger>
            <TabsTrigger value="defects">
              {t("settings.defectTypes")}
            </TabsTrigger>
          </TabsList>

          {/* General Settings */}
          <TabsContent value="general">
            <Card>
              <CardHeader>
                <CardTitle>{t("settings.language")}</CardTitle>
                <CardDescription>Seleziona la lingua dell'interfaccia</CardDescription>
              </CardHeader>
              <CardContent>
                <Select value={language} onValueChange={(v: any) => setLanguage(v)}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {languages.map((lang) => (
                      <SelectItem key={lang.code} value={lang.code}>
                        {lang.flag} {lang.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Materials Settings */}
          <TabsContent value="materials">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{t("settings.materials")}</CardTitle>
                    <CardDescription>Gestisci i materiali disponibili per gli oggetti</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      onClick={() => seedMaterialsMutation.mutate()}
                      disabled={seedMaterialsMutation.isPending}
                    >
                      Carica Predefiniti
                    </Button>
                    <Dialog open={materialDialogOpen} onOpenChange={setMaterialDialogOpen}>
                      <DialogTrigger asChild>
                        <Button>
                          <Plus className="h-4 w-4 mr-2" />
                          Aggiungi
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Nuovo Materiale</DialogTitle>
                        </DialogHeader>
                        <MaterialForm 
                          onSubmit={(data) => createMaterialMutation.mutate(data)}
                          onCancel={() => setMaterialDialogOpen(false)}
                          isPending={createMaterialMutation.isPending}
                        />
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {materials && materials.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {materials.map((material) => (
                      <div 
                        key={material.id}
                        className="flex items-center justify-between p-3 rounded-lg border"
                      >
                        <div>
                          <p className="font-medium">{material.name}</p>
                          {material.category && (
                            <p className="text-xs text-muted-foreground">{material.category}</p>
                          )}
                        </div>
                        <div className="flex gap-1">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setEditingMaterial(material)}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => {
                              if (confirm("Eliminare questo materiale?")) {
                                deleteMaterialMutation.mutate({ id: material.id });
                              }
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>Nessun materiale configurato</p>
                    <Button 
                      variant="link" 
                      onClick={() => seedMaterialsMutation.mutate()}
                      className="mt-2"
                    >
                      Carica materiali predefiniti
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Edit Material Dialog */}
            <Dialog open={!!editingMaterial} onOpenChange={(open) => !open && setEditingMaterial(null)}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Modifica Materiale</DialogTitle>
                </DialogHeader>
                {editingMaterial && (
                  <MaterialForm 
                    material={editingMaterial}
                    onSubmit={(data) => updateMaterialMutation.mutate({ id: editingMaterial.id, ...data })}
                    onCancel={() => setEditingMaterial(null)}
                    isPending={updateMaterialMutation.isPending}
                  />
                )}
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* Defect Types Settings */}
          <TabsContent value="defects">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{t("settings.defectTypes")}</CardTitle>
                    <CardDescription>Gestisci i tipi di difetto disponibili</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      onClick={() => seedDefectTypesMutation.mutate()}
                      disabled={seedDefectTypesMutation.isPending}
                    >
                      Carica Predefiniti
                    </Button>
                    <Dialog open={defectTypeDialogOpen} onOpenChange={setDefectTypeDialogOpen}>
                      <DialogTrigger asChild>
                        <Button>
                          <Plus className="h-4 w-4 mr-2" />
                          Aggiungi
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Nuovo Tipo Difetto</DialogTitle>
                        </DialogHeader>
                        <DefectTypeForm 
                          onSubmit={(data) => createDefectTypeMutation.mutate(data)}
                          onCancel={() => setDefectTypeDialogOpen(false)}
                          isPending={createDefectTypeMutation.isPending}
                        />
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {defectTypes && defectTypes.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {defectTypes.map((defect) => (
                      <div 
                        key={defect.id}
                        className="flex items-center justify-between p-3 rounded-lg border"
                      >
                        <div>
                          <p className="font-medium">{defect.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            {defect.category && (
                              <span className="text-xs text-muted-foreground">{defect.category}</span>
                            )}
                            {defect.severity && (
                              <span 
                                className="text-xs px-1.5 py-0.5 rounded"
                                style={{ 
                                  backgroundColor: SEVERITY_LEVELS.find(s => s.value === defect.severity)?.color + "20",
                                  color: SEVERITY_LEVELS.find(s => s.value === defect.severity)?.color,
                                }}
                              >
                                {SEVERITY_LEVELS.find(s => s.value === defect.severity)?.labelIt}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setEditingDefectType(defect)}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => {
                              if (confirm("Eliminare questo tipo difetto?")) {
                                deleteDefectTypeMutation.mutate({ id: defect.id });
                              }
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>Nessun tipo difetto configurato</p>
                    <Button 
                      variant="link" 
                      onClick={() => seedDefectTypesMutation.mutate()}
                      className="mt-2"
                    >
                      Carica tipi difetto predefiniti
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Edit Defect Type Dialog */}
            <Dialog open={!!editingDefectType} onOpenChange={(open) => !open && setEditingDefectType(null)}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Modifica Tipo Difetto</DialogTitle>
                </DialogHeader>
                {editingDefectType && (
                  <DefectTypeForm 
                    defectType={editingDefectType}
                    onSubmit={(data) => updateDefectTypeMutation.mutate({ id: editingDefectType.id, ...data })}
                    onCancel={() => setEditingDefectType(null)}
                    isPending={updateDefectTypeMutation.isPending}
                  />
                )}
              </DialogContent>
            </Dialog>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

// Material Form
function MaterialForm({ 
  material, 
  onSubmit, 
  onCancel, 
  isPending 
}: { 
  material?: any;
  onSubmit: (data: any) => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  const { t } = useLanguage();
  
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onSubmit({
      name: formData.get("name") as string,
      nameEn: formData.get("nameEn") as string || undefined,
      category: formData.get("category") as string || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nome (IT) *</Label>
        <Input id="name" name="name" defaultValue={material?.name} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="nameEn">Nome (EN)</Label>
        <Input id="nameEn" name="nameEn" defaultValue={material?.nameEn} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="category">Categoria</Label>
        <Input id="category" name="category" defaultValue={material?.category} placeholder="es. Organici, Metalli, Pietra" />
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

// Defect Type Form
function DefectTypeForm({ 
  defectType, 
  onSubmit, 
  onCancel, 
  isPending 
}: { 
  defectType?: any;
  onSubmit: (data: any) => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  const { t, language } = useLanguage();
  
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onSubmit({
      name: formData.get("name") as string,
      nameEn: formData.get("nameEn") as string || undefined,
      category: formData.get("category") as string || undefined,
      defaultSeverity: formData.get("defaultSeverity") as string || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nome (IT) *</Label>
        <Input id="name" name="name" defaultValue={defectType?.name} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="nameEn">Nome (EN)</Label>
        <Input id="nameEn" name="nameEn" defaultValue={defectType?.nameEn} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="category">Categoria</Label>
        <Input id="category" name="category" defaultValue={defectType?.category} placeholder="es. Meccanico, Strutturale, Chimico" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="defaultSeverity">Gravità Predefinita</Label>
        <Select name="defaultSeverity" defaultValue={defectType?.defaultSeverity || ""}>
          <SelectTrigger>
            <SelectValue placeholder="Seleziona gravità" />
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

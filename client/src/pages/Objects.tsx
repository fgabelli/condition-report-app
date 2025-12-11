import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { useLanguage } from "@/contexts/LanguageContext";
import { Package, Plus, Search, MoreHorizontal, FileText, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { OBJECT_STATUS } from "@shared/constants";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Link } from "wouter";

export default function Objects() {
  const { t, language } = useLanguage();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingObject, setEditingObject] = useState<any>(null);

  const { data: objects, isLoading, refetch } = trpc.objects.list.useQuery({
    search: search || undefined,
    status: statusFilter || undefined,
  });
  const { data: materials } = trpc.materials.list.useQuery();
  const { data: lots } = trpc.lots.list.useQuery();

  const createMutation = trpc.objects.create.useMutation({
    onSuccess: () => {
      toast.success("Oggetto creato con successo");
      setIsCreateOpen(false);
      refetch();
    },
    onError: (error) => toast.error(error.message),
  });

  const updateMutation = trpc.objects.update.useMutation({
    onSuccess: () => {
      toast.success("Oggetto aggiornato");
      setEditingObject(null);
      refetch();
    },
    onError: (error) => toast.error(error.message),
  });

  const deleteMutation = trpc.objects.delete.useMutation({
    onSuccess: () => {
      toast.success("Oggetto eliminato");
      refetch();
    },
    onError: (error) => toast.error(error.message),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      accessNumber: formData.get("accessNumber") as string,
      name: formData.get("name") as string,
      description: formData.get("description") as string || undefined,
      materialId: formData.get("materialId") ? Number(formData.get("materialId")) : undefined,
      lotId: formData.get("lotId") ? Number(formData.get("lotId")) : undefined,
      dimensions: {
        width: formData.get("width") ? Number(formData.get("width")) : undefined,
        height: formData.get("height") ? Number(formData.get("height")) : undefined,
        depth: formData.get("depth") ? Number(formData.get("depth")) : undefined,
        unit: formData.get("unit") as string || "cm",
      },
      weight: formData.get("weight") as string || undefined,
      origin: formData.get("origin") as string || undefined,
      currentLocation: formData.get("currentLocation") as string || undefined,
    };

    if (editingObject) {
      updateMutation.mutate({ id: editingObject.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const ObjectForm = ({ object }: { object?: any }) => (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="accessNumber">{t("objects.accessNumber")} *</Label>
          <Input id="accessNumber" name="accessNumber" defaultValue={object?.accessNumber} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="name">{t("objects.name")} *</Label>
          <Input id="name" name="name" defaultValue={object?.name} required />
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="description">Descrizione</Label>
        <Textarea id="description" name="description" defaultValue={object?.description} rows={3} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="materialId">{t("objects.material")}</Label>
          <Select name="materialId" defaultValue={object?.materialId?.toString()}>
            <SelectTrigger>
              <SelectValue placeholder="Seleziona materiale" />
            </SelectTrigger>
            <SelectContent>
              {materials?.map((m) => (
                <SelectItem key={m.id} value={m.id.toString()}>{m.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="lotId">Lotto</Label>
          <Select name="lotId" defaultValue={object?.lotId?.toString()}>
            <SelectTrigger>
              <SelectValue placeholder="Seleziona lotto" />
            </SelectTrigger>
            <SelectContent>
              {lots?.map((l) => (
                <SelectItem key={l.id} value={l.id.toString()}>{l.lotNumber} - {l.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>{t("objects.dimensions")}</Label>
        <div className="grid grid-cols-4 gap-2">
          <Input name="width" type="number" step="0.1" placeholder="Larghezza" defaultValue={object?.dimensions?.width} />
          <Input name="height" type="number" step="0.1" placeholder="Altezza" defaultValue={object?.dimensions?.height} />
          <Input name="depth" type="number" step="0.1" placeholder="Profondità" defaultValue={object?.dimensions?.depth} />
          <Select name="unit" defaultValue={object?.dimensions?.unit || "cm"}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="cm">cm</SelectItem>
              <SelectItem value="mm">mm</SelectItem>
              <SelectItem value="m">m</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="weight">Peso</Label>
          <Input id="weight" name="weight" placeholder="es. 2.5 kg" defaultValue={object?.weight} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="origin">Provenienza</Label>
          <Input id="origin" name="origin" defaultValue={object?.origin} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="currentLocation">{t("objects.location")}</Label>
        <Input id="currentLocation" name="currentLocation" defaultValue={object?.currentLocation} />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={() => {
          setIsCreateOpen(false);
          setEditingObject(null);
        }}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
          {t("common.save")}
        </Button>
      </div>
    </form>
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">{t("objects.title")}</h1>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                {t("objects.new")}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{t("objects.new")}</DialogTitle>
              </DialogHeader>
              <ObjectForm />
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t("common.search")}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={statusFilter || "__all__"} onValueChange={(v) => setStatusFilter(v === "__all__" ? "" : v)}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Tutti gli stati" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">Tutti gli stati</SelectItem>
                  {OBJECT_STATUS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {language === "it" ? s.labelIt : s.labelEn}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Objects List */}
        <Card>
          <CardContent className="pt-6">
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                {t("common.loading")}
              </div>
            ) : objects && objects.length > 0 ? (
              <div className="space-y-2">
                {objects.map((obj) => (
                  <div
                    key={obj.id}
                    className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <Package className="h-8 w-8 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{obj.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {obj.accessNumber}
                          {obj.dimensions && ` • ${obj.dimensions.width || 0}×${obj.dimensions.height || 0}×${obj.dimensions.depth || 0} ${obj.dimensions.unit || 'cm'}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        obj.status === "in_magazzino" ? "bg-green-100 text-green-700" :
                        obj.status === "in_prestito" ? "bg-blue-100 text-blue-700" :
                        obj.status === "in_restauro" ? "bg-orange-100 text-orange-700" :
                        "bg-yellow-100 text-yellow-700"
                      }`}>
                        {OBJECT_STATUS.find(s => s.value === obj.status)?.labelIt || obj.status}
                      </span>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <Link href={`/reports/new?objectId=${obj.id}`}>
                            <DropdownMenuItem>
                              <FileText className="h-4 w-4 mr-2" />
                              Nuovo Report
                            </DropdownMenuItem>
                          </Link>
                          <DropdownMenuItem onClick={() => setEditingObject(obj)}>
                            <Pencil className="h-4 w-4 mr-2" />
                            {t("common.edit")}
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-destructive"
                            onClick={() => {
                              if (confirm("Sei sicuro di voler eliminare questo oggetto?")) {
                                deleteMutation.mutate({ id: obj.id });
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
                <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>{t("common.noResults")}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Edit Dialog */}
        <Dialog open={!!editingObject} onOpenChange={(open) => !open && setEditingObject(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{t("common.edit")} Oggetto</DialogTitle>
            </DialogHeader>
            {editingObject && <ObjectForm object={editingObject} />}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}

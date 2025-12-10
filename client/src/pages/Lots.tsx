import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { useLanguage } from "@/contexts/LanguageContext";
import { Layers, Plus, Search, MoreHorizontal, Pencil, Trash2, Package } from "lucide-react";
import { toast } from "sonner";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Link } from "wouter";
import { format } from "date-fns";
import { it, enUS } from "date-fns/locale";

export default function Lots() {
  const { t, language } = useLanguage();
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingLot, setEditingLot] = useState<any>(null);

  const dateLocale = language === "it" ? it : enUS;

  const { data: lots, isLoading, refetch } = trpc.lots.list.useQuery();

  const createMutation = trpc.lots.create.useMutation({
    onSuccess: () => {
      toast.success("Lotto creato con successo");
      setIsCreateOpen(false);
      refetch();
    },
    onError: (error) => toast.error(error.message),
  });

  const updateMutation = trpc.lots.update.useMutation({
    onSuccess: () => {
      toast.success("Lotto aggiornato");
      setEditingLot(null);
      refetch();
    },
    onError: (error) => toast.error(error.message),
  });

  const deleteMutation = trpc.lots.delete.useMutation({
    onSuccess: () => {
      toast.success("Lotto eliminato");
      refetch();
    },
    onError: (error) => toast.error(error.message),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      lotNumber: formData.get("lotNumber") as string,
      name: formData.get("name") as string,
      description: formData.get("description") as string || undefined,
      totalItems: formData.get("totalItems") ? Number(formData.get("totalItems")) : undefined,
    };

    if (editingLot) {
      updateMutation.mutate({ id: editingLot.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredLots = lots?.filter(lot => 
    !search || 
    lot.name.toLowerCase().includes(search.toLowerCase()) ||
    lot.lotNumber.toLowerCase().includes(search.toLowerCase())
  );

  const LotForm = ({ lot }: { lot?: any }) => (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="lotNumber">{t("lots.number")} *</Label>
          <Input id="lotNumber" name="lotNumber" defaultValue={lot?.lotNumber} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="name">{t("objects.name")} *</Label>
          <Input id="name" name="name" defaultValue={lot?.name} required />
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="description">Descrizione</Label>
        <Textarea id="description" name="description" defaultValue={lot?.description} rows={3} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="totalItems">Numero Oggetti Previsti</Label>
        <Input id="totalItems" name="totalItems" type="number" defaultValue={lot?.totalItems} />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={() => {
          setIsCreateOpen(false);
          setEditingLot(null);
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
          <h1 className="text-3xl font-bold">{t("lots.title")}</h1>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                {t("lots.new")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("lots.new")}</DialogTitle>
              </DialogHeader>
              <LotForm />
            </DialogContent>
          </Dialog>
        </div>

        {/* Search */}
        <Card>
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("common.search")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardContent>
        </Card>

        {/* Lots List */}
        <Card>
          <CardContent className="pt-6">
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                {t("common.loading")}
              </div>
            ) : filteredLots && filteredLots.length > 0 ? (
              <div className="space-y-2">
                {filteredLots.map((lot) => (
                  <div
                    key={lot.id}
                    className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <Layers className="h-8 w-8 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{lot.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {lot.lotNumber}
                          {lot.totalItems ? ` • ${lot.totalItems} oggetti` : ""}
                          {" • "}
                          {format(new Date(lot.createdAt), "PP", { locale: dateLocale })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        lot.status === "attivo" ? "bg-green-100 text-green-700" :
                        lot.status === "completato" ? "bg-blue-100 text-blue-700" :
                        "bg-gray-100 text-gray-700"
                      }`}>
                        {lot.status}
                      </span>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <Link href={`/objects?lotId=${lot.id}`}>
                            <DropdownMenuItem>
                              <Package className="h-4 w-4 mr-2" />
                              Vedi Oggetti
                            </DropdownMenuItem>
                          </Link>
                          <DropdownMenuItem onClick={() => setEditingLot(lot)}>
                            <Pencil className="h-4 w-4 mr-2" />
                            {t("common.edit")}
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-destructive"
                            onClick={() => {
                              if (confirm("Sei sicuro di voler eliminare questo lotto?")) {
                                deleteMutation.mutate({ id: lot.id });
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
                <Layers className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>{t("common.noResults")}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Edit Dialog */}
        <Dialog open={!!editingLot} onOpenChange={(open) => !open && setEditingLot(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("common.edit")} Lotto</DialogTitle>
            </DialogHeader>
            {editingLot && <LotForm lot={editingLot} />}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}

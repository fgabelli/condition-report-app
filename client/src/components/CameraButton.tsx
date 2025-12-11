import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Camera, ImagePlus, Loader2 } from "lucide-react";
import { isNativePlatform, takePhoto, pickPhoto, getPhoto } from "@/lib/camera";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CameraButtonProps {
  onPhotoCapture: (base64: string, webPath: string) => void;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}

export function CameraButton({ 
  onPhotoCapture, 
  variant = "default",
  size = "default",
  className 
}: CameraButtonProps) {
  const { t } = useLanguage();
  const [isCapturing, setIsCapturing] = useState(false);
  const isNative = isNativePlatform();

  const handleTakePhoto = async () => {
    setIsCapturing(true);
    try {
      const photo = await takePhoto();
      if (photo && photo.base64) {
        onPhotoCapture(photo.base64, photo.webPath);
        toast.success("Foto scattata");
      }
    } catch (error) {
      toast.error("Errore durante lo scatto");
    } finally {
      setIsCapturing(false);
    }
  };

  const handlePickPhoto = async () => {
    setIsCapturing(true);
    try {
      const photo = await pickPhoto();
      if (photo && photo.base64) {
        onPhotoCapture(photo.base64, photo.webPath);
        toast.success("Foto selezionata");
      }
    } catch (error) {
      toast.error("Errore durante la selezione");
    } finally {
      setIsCapturing(false);
    }
  };

  const handleGetPhoto = async () => {
    setIsCapturing(true);
    try {
      const photo = await getPhoto();
      if (photo && photo.base64) {
        onPhotoCapture(photo.base64, photo.webPath);
        toast.success("Foto aggiunta");
      }
    } catch (error) {
      toast.error("Errore");
    } finally {
      setIsCapturing(false);
    }
  };

  // Su web, usa input file standard
  const handleWebUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(",")[1];
      const webPath = reader.result as string;
      onPhotoCapture(base64, webPath);
      toast.success("Foto caricata");
    };
    reader.readAsDataURL(file);
  };

  if (isCapturing) {
    return (
      <Button variant={variant} size={size} disabled className={className}>
        <Loader2 className="h-4 w-4 animate-spin mr-2" />
        {t("common.loading")}
      </Button>
    );
  }

  // Su dispositivo nativo, mostra menu con opzioni
  if (isNative) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant={variant} size={size} className={className}>
            <Camera className="h-4 w-4 mr-2" />
            {t("photos.add")}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={handleTakePhoto}>
            <Camera className="h-4 w-4 mr-2" />
            Scatta foto
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handlePickPhoto}>
            <ImagePlus className="h-4 w-4 mr-2" />
            Scegli dalla galleria
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Su web, usa input file
  return (
    <Button variant={variant} size={size} className={className} asChild>
      <label className="cursor-pointer">
        <Camera className="h-4 w-4 mr-2" />
        {t("photos.add")}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleWebUpload}
          className="hidden"
        />
      </label>
    </Button>
  );
}

/**
 * Pulsante grande per mobile - scatto rapido
 */
export function MobileCameraButton({ onPhotoCapture }: { onPhotoCapture: (base64: string, webPath: string) => void }) {
  const [isCapturing, setIsCapturing] = useState(false);

  const handleCapture = async () => {
    setIsCapturing(true);
    try {
      const photo = await getPhoto();
      if (photo && photo.base64) {
        onPhotoCapture(photo.base64, photo.webPath);
        toast.success("Foto aggiunta");
      }
    } catch (error) {
      toast.error("Errore");
    } finally {
      setIsCapturing(false);
    }
  };

  return (
    <button
      onClick={handleCapture}
      disabled={isCapturing}
      className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-muted-foreground/25 rounded-xl bg-muted/50 active:bg-muted transition-colors touch-manipulation"
    >
      {isCapturing ? (
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      ) : (
        <>
          <Camera className="h-8 w-8 text-muted-foreground mb-2" />
          <span className="text-sm text-muted-foreground">Tocca per aggiungere foto</span>
        </>
      )}
    </button>
  );
}

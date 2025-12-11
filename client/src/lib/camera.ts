import { Camera, CameraResultType, CameraSource, Photo } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';

export interface CapturedPhoto {
  webPath: string;
  base64?: string;
  format: string;
}

/**
 * Verifica se l'app è in esecuzione su un dispositivo nativo
 */
export const isNativePlatform = (): boolean => {
  return Capacitor.isNativePlatform();
};

/**
 * Scatta una foto usando la fotocamera nativa
 */
export const takePhoto = async (): Promise<CapturedPhoto | null> => {
  try {
    // Richiedi permessi se necessario
    const permissions = await Camera.checkPermissions();
    if (permissions.camera !== 'granted') {
      const requested = await Camera.requestPermissions();
      if (requested.camera !== 'granted') {
        throw new Error('Permesso fotocamera negato');
      }
    }

    const photo = await Camera.getPhoto({
      quality: 90,
      allowEditing: false,
      resultType: CameraResultType.Base64,
      source: CameraSource.Camera,
      correctOrientation: true,
      width: 1920,
      height: 1920,
    });

    return {
      webPath: `data:image/${photo.format};base64,${photo.base64String}`,
      base64: photo.base64String,
      format: photo.format,
    };
  } catch (error) {
    console.error('Errore fotocamera:', error);
    return null;
  }
};

/**
 * Seleziona una foto dalla galleria
 */
export const pickPhoto = async (): Promise<CapturedPhoto | null> => {
  try {
    const photo = await Camera.getPhoto({
      quality: 90,
      allowEditing: false,
      resultType: CameraResultType.Base64,
      source: CameraSource.Photos,
      correctOrientation: true,
    });

    return {
      webPath: `data:image/${photo.format};base64,${photo.base64String}`,
      base64: photo.base64String,
      format: photo.format,
    };
  } catch (error) {
    console.error('Errore selezione foto:', error);
    return null;
  }
};

/**
 * Scatta o seleziona foto con prompt
 */
export const getPhoto = async (): Promise<CapturedPhoto | null> => {
  try {
    const photo = await Camera.getPhoto({
      quality: 90,
      allowEditing: false,
      resultType: CameraResultType.Base64,
      source: CameraSource.Prompt, // Mostra opzioni: Fotocamera o Galleria
      promptLabelHeader: 'Seleziona fonte',
      promptLabelPhoto: 'Galleria',
      promptLabelPicture: 'Scatta foto',
      correctOrientation: true,
      width: 1920,
      height: 1920,
    });

    return {
      webPath: `data:image/${photo.format};base64,${photo.base64String}`,
      base64: photo.base64String,
      format: photo.format,
    };
  } catch (error) {
    console.error('Errore foto:', error);
    return null;
  }
};

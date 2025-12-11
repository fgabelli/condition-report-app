import { Preferences } from '@capacitor/preferences';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';

/**
 * Storage per dati semplici (key-value)
 */
export const storage = {
  async set(key: string, value: any): Promise<void> {
    await Preferences.set({
      key,
      value: JSON.stringify(value),
    });
  },

  async get<T>(key: string): Promise<T | null> {
    const { value } = await Preferences.get({ key });
    if (value) {
      try {
        return JSON.parse(value) as T;
      } catch {
        return null;
      }
    }
    return null;
  },

  async remove(key: string): Promise<void> {
    await Preferences.remove({ key });
  },

  async clear(): Promise<void> {
    await Preferences.clear();
  },

  async keys(): Promise<string[]> {
    const { keys } = await Preferences.keys();
    return keys;
  },
};

/**
 * Storage per file (immagini, documenti)
 */
export const fileStorage = {
  async saveImage(base64Data: string, fileName: string): Promise<string> {
    if (!Capacitor.isNativePlatform()) {
      // Su web, usa localStorage o IndexedDB
      localStorage.setItem(`image_${fileName}`, base64Data);
      return `local_${fileName}`;
    }

    const result = await Filesystem.writeFile({
      path: `images/${fileName}`,
      data: base64Data,
      directory: Directory.Data,
    });
    return result.uri;
  },

  async getImage(fileName: string): Promise<string | null> {
    if (!Capacitor.isNativePlatform()) {
      return localStorage.getItem(`image_${fileName}`);
    }

    try {
      const result = await Filesystem.readFile({
        path: `images/${fileName}`,
        directory: Directory.Data,
      });
      return result.data as string;
    } catch {
      return null;
    }
  },

  async deleteImage(fileName: string): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      localStorage.removeItem(`image_${fileName}`);
      return;
    }

    try {
      await Filesystem.deleteFile({
        path: `images/${fileName}`,
        directory: Directory.Data,
      });
    } catch {
      // File non esistente
    }
  },

  async listImages(): Promise<string[]> {
    if (!Capacitor.isNativePlatform()) {
      return Object.keys(localStorage)
        .filter(k => k.startsWith('image_'))
        .map(k => k.replace('image_', ''));
    }

    try {
      const result = await Filesystem.readdir({
        path: 'images',
        directory: Directory.Data,
      });
      return result.files.map(f => f.name);
    } catch {
      return [];
    }
  },
};

/**
 * Cache per report offline
 */
export interface OfflineReport {
  id: string;
  data: any;
  photos: string[];
  createdAt: number;
  synced: boolean;
}

export const offlineReports = {
  async save(report: OfflineReport): Promise<void> {
    const reports = await this.getAll();
    const index = reports.findIndex(r => r.id === report.id);
    if (index >= 0) {
      reports[index] = report;
    } else {
      reports.push(report);
    }
    await storage.set('offline_reports', reports);
  },

  async getAll(): Promise<OfflineReport[]> {
    return (await storage.get<OfflineReport[]>('offline_reports')) || [];
  },

  async get(id: string): Promise<OfflineReport | null> {
    const reports = await this.getAll();
    return reports.find(r => r.id === id) || null;
  },

  async delete(id: string): Promise<void> {
    const reports = await this.getAll();
    const filtered = reports.filter(r => r.id !== id);
    await storage.set('offline_reports', filtered);
  },

  async getUnsynced(): Promise<OfflineReport[]> {
    const reports = await this.getAll();
    return reports.filter(r => !r.synced);
  },

  async markSynced(id: string): Promise<void> {
    const report = await this.get(id);
    if (report) {
      report.synced = true;
      await this.save(report);
    }
  },
};

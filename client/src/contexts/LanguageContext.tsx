import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { SUPPORTED_LANGUAGES, LanguageCode } from "@shared/constants";

type Translations = Record<string, Record<string, string>>;

const translations: Translations = {
  it: {
    // Navigation
    "nav.dashboard": "Dashboard",
    "nav.reports": "Report",
    "nav.objects": "Oggetti",
    "nav.lots": "Lotti",
    "nav.settings": "Impostazioni",
    "nav.admin": "Amministrazione",
    "nav.logout": "Esci",
    
    // Common
    "common.save": "Salva",
    "common.cancel": "Annulla",
    "common.delete": "Elimina",
    "common.edit": "Modifica",
    "common.create": "Crea",
    "common.search": "Cerca",
    "common.filter": "Filtra",
    "common.export": "Esporta",
    "common.loading": "Caricamento...",
    "common.noResults": "Nessun risultato",
    "common.confirm": "Conferma",
    "common.back": "Indietro",
    "common.next": "Avanti",
    "common.actions": "Azioni",
    
    // Dashboard
    "dashboard.title": "Dashboard",
    "dashboard.totalObjects": "Oggetti Totali",
    "dashboard.totalReports": "Report Totali",
    "dashboard.totalLots": "Lotti Totali",
    "dashboard.recentReports": "Report Recenti",
    "dashboard.conditionOverview": "Panoramica Condizioni",
    "dashboard.defectsBySeverity": "Difetti per Gravità",
    
    // Reports
    "reports.title": "Condition Report",
    "reports.new": "Nuovo Report",
    "reports.number": "Numero Report",
    "reports.type": "Tipo",
    "reports.condition": "Condizione",
    "reports.status": "Stato",
    "reports.createdAt": "Data Creazione",
    "reports.sign": "Firma",
    "reports.exportPdf": "Esporta PDF",
    "reports.photos": "Foto",
    "reports.defects": "Difetti",
    "reports.notes": "Note",
    "reports.recommendations": "Raccomandazioni",
    
    // Objects
    "objects.title": "Oggetti",
    "objects.new": "Nuovo Oggetto",
    "objects.accessNumber": "Numero di Accesso",
    "objects.name": "Nome",
    "objects.material": "Materiale",
    "objects.dimensions": "Dimensioni",
    "objects.location": "Ubicazione",
    "objects.status": "Stato",
    
    // Lots
    "lots.title": "Lotti",
    "lots.new": "Nuovo Lotto",
    "lots.number": "Numero Lotto",
    "lots.items": "Oggetti",
    
    // Photos
    "photos.upload": "Carica Foto",
    "photos.annotate": "Annota",
    "photos.caption": "Didascalia",
    
    // Defects
    "defects.add": "Aggiungi Difetto",
    "defects.type": "Tipo Difetto",
    "defects.severity": "Gravità",
    "defects.location": "Posizione",
    "defects.description": "Descrizione",
    "defects.aiAnalyze": "Analisi AI",
    "defects.aiGenerate": "Genera Descrizione AI",
    
    // AI
    "ai.analyzing": "Analisi in corso...",
    "ai.generating": "Generazione in corso...",
    "ai.transcribing": "Trascrizione in corso...",
    "ai.confidence": "Confidenza",
    
    // Voice
    "voice.record": "Registra",
    "voice.stop": "Stop",
    "voice.transcribe": "Trascrivi",
    
    // Settings
    "settings.title": "Impostazioni",
    "settings.language": "Lingua",
    "settings.materials": "Materiali",
    "settings.defectTypes": "Tipi di Difetto",
    "settings.users": "Utenti",
  },
  en: {
    // Navigation
    "nav.dashboard": "Dashboard",
    "nav.reports": "Reports",
    "nav.objects": "Objects",
    "nav.lots": "Lots",
    "nav.settings": "Settings",
    "nav.admin": "Administration",
    "nav.logout": "Logout",
    
    // Common
    "common.save": "Save",
    "common.cancel": "Cancel",
    "common.delete": "Delete",
    "common.edit": "Edit",
    "common.create": "Create",
    "common.search": "Search",
    "common.filter": "Filter",
    "common.export": "Export",
    "common.loading": "Loading...",
    "common.noResults": "No results",
    "common.confirm": "Confirm",
    "common.back": "Back",
    "common.next": "Next",
    "common.actions": "Actions",
    
    // Dashboard
    "dashboard.title": "Dashboard",
    "dashboard.totalObjects": "Total Objects",
    "dashboard.totalReports": "Total Reports",
    "dashboard.totalLots": "Total Lots",
    "dashboard.recentReports": "Recent Reports",
    "dashboard.conditionOverview": "Condition Overview",
    "dashboard.defectsBySeverity": "Defects by Severity",
    
    // Reports
    "reports.title": "Condition Report",
    "reports.new": "New Report",
    "reports.number": "Report Number",
    "reports.type": "Type",
    "reports.condition": "Condition",
    "reports.status": "Status",
    "reports.createdAt": "Created At",
    "reports.sign": "Sign",
    "reports.exportPdf": "Export PDF",
    "reports.photos": "Photos",
    "reports.defects": "Defects",
    "reports.notes": "Notes",
    "reports.recommendations": "Recommendations",
    
    // Objects
    "objects.title": "Objects",
    "objects.new": "New Object",
    "objects.accessNumber": "Access Number",
    "objects.name": "Name",
    "objects.material": "Material",
    "objects.dimensions": "Dimensions",
    "objects.location": "Location",
    "objects.status": "Status",
    
    // Lots
    "lots.title": "Lots",
    "lots.new": "New Lot",
    "lots.number": "Lot Number",
    "lots.items": "Items",
    
    // Photos
    "photos.upload": "Upload Photo",
    "photos.annotate": "Annotate",
    "photos.caption": "Caption",
    
    // Defects
    "defects.add": "Add Defect",
    "defects.type": "Defect Type",
    "defects.severity": "Severity",
    "defects.location": "Location",
    "defects.description": "Description",
    "defects.aiAnalyze": "AI Analysis",
    "defects.aiGenerate": "Generate AI Description",
    
    // AI
    "ai.analyzing": "Analyzing...",
    "ai.generating": "Generating...",
    "ai.transcribing": "Transcribing...",
    "ai.confidence": "Confidence",
    
    // Voice
    "voice.record": "Record",
    "voice.stop": "Stop",
    "voice.transcribe": "Transcribe",
    
    // Settings
    "settings.title": "Settings",
    "settings.language": "Language",
    "settings.materials": "Materials",
    "settings.defectTypes": "Defect Types",
    "settings.users": "Users",
  },
};

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string) => string;
  languages: typeof SUPPORTED_LANGUAGES;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("language");
      if (saved && SUPPORTED_LANGUAGES.some(l => l.code === saved)) {
        return saved as LanguageCode;
      }
      const browserLang = navigator.language.split("-")[0];
      if (SUPPORTED_LANGUAGES.some(l => l.code === browserLang)) {
        return browserLang as LanguageCode;
      }
    }
    return "it";
  });

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
  };

  const t = (key: string): string => {
    const langTranslations = translations[language] || translations.it;
    return langTranslations[key] || translations.it[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, languages: SUPPORTED_LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}

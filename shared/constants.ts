// Supported languages for the application
export const SUPPORTED_LANGUAGES = [
  { code: "it", name: "Italiano", flag: "🇮🇹" },
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "fr", name: "Français", flag: "🇫🇷" },
  { code: "de", name: "Deutsch", flag: "🇩🇪" },
  { code: "es", name: "Español", flag: "🇪🇸" },
  { code: "pt", name: "Português", flag: "🇵🇹" },
  { code: "nl", name: "Nederlands", flag: "🇳🇱" },
  { code: "sv", name: "Svenska", flag: "🇸🇪" },
] as const;

export type LanguageCode = typeof SUPPORTED_LANGUAGES[number]["code"];

// Report types
export const REPORT_TYPES = [
  { value: "arrivo", labelIt: "Arrivo", labelEn: "Arrival" },
  { value: "partenza", labelIt: "Partenza", labelEn: "Departure" },
  { value: "trasporto", labelIt: "Trasporto", labelEn: "Transport" },
  { value: "trattamento", labelIt: "Trattamento", labelEn: "Treatment" },
  { value: "periodico", labelIt: "Periodico", labelEn: "Periodic" },
] as const;

// Condition levels
export const CONDITION_LEVELS = [
  { value: "eccellente", labelIt: "Eccellente", labelEn: "Excellent", color: "#22c55e" },
  { value: "buono", labelIt: "Buono", labelEn: "Good", color: "#84cc16" },
  { value: "discreto", labelIt: "Discreto", labelEn: "Fair", color: "#eab308" },
  { value: "mediocre", labelIt: "Mediocre", labelEn: "Poor", color: "#f97316" },
  { value: "cattivo", labelIt: "Cattivo", labelEn: "Bad", color: "#ef4444" },
  { value: "critico", labelIt: "Critico", labelEn: "Critical", color: "#dc2626" },
] as const;

// Severity levels
export const SEVERITY_LEVELS = [
  { value: "lieve", labelIt: "Lieve", labelEn: "Minor", color: "#22c55e" },
  { value: "moderato", labelIt: "Moderato", labelEn: "Moderate", color: "#eab308" },
  { value: "grave", labelIt: "Grave", labelEn: "Severe", color: "#f97316" },
  { value: "critico", labelIt: "Critico", labelEn: "Critical", color: "#dc2626" },
] as const;

// Object status
export const OBJECT_STATUS = [
  { value: "in_magazzino", labelIt: "In Magazzino", labelEn: "In Storage" },
  { value: "in_prestito", labelIt: "In Prestito", labelEn: "On Loan" },
  { value: "in_restauro", labelIt: "In Restauro", labelEn: "Under Restoration" },
  { value: "in_transito", labelIt: "In Transito", labelEn: "In Transit" },
] as const;

// Report status
export const REPORT_STATUS = [
  { value: "bozza", labelIt: "Bozza", labelEn: "Draft" },
  { value: "completato", labelIt: "Completato", labelEn: "Completed" },
  { value: "archiviato", labelIt: "Archiviato", labelEn: "Archived" },
] as const;

// Annotation tool types
export const ANNOTATION_TOOLS = [
  { type: "arrow", labelIt: "Freccia", labelEn: "Arrow", icon: "ArrowRight" },
  { type: "circle", labelIt: "Cerchio", labelEn: "Circle", icon: "Circle" },
  { type: "rectangle", labelIt: "Rettangolo", labelEn: "Rectangle", icon: "Square" },
  { type: "line", labelIt: "Linea", labelEn: "Line", icon: "Minus" },
  { type: "text", labelIt: "Testo", labelEn: "Text", icon: "Type" },
  { type: "highlighter", labelIt: "Evidenziatore", labelEn: "Highlighter", icon: "Highlighter" },
] as const;

// Default colors for annotations
export const ANNOTATION_COLORS = [
  "#ef4444", // red
  "#f97316", // orange
  "#eab308", // yellow
  "#22c55e", // green
  "#3b82f6", // blue
  "#8b5cf6", // purple
  "#000000", // black
  "#ffffff", // white
] as const;

// Predefined materials
export const DEFAULT_MATERIALS = [
  { name: "Legno", nameEn: "Wood", category: "Organici" },
  { name: "Tela", nameEn: "Canvas", category: "Organici" },
  { name: "Carta", nameEn: "Paper", category: "Organici" },
  { name: "Pergamena", nameEn: "Parchment", category: "Organici" },
  { name: "Tessuto", nameEn: "Textile", category: "Organici" },
  { name: "Cuoio", nameEn: "Leather", category: "Organici" },
  { name: "Avorio", nameEn: "Ivory", category: "Organici" },
  { name: "Bronzo", nameEn: "Bronze", category: "Metalli" },
  { name: "Ferro", nameEn: "Iron", category: "Metalli" },
  { name: "Argento", nameEn: "Silver", category: "Metalli" },
  { name: "Oro", nameEn: "Gold", category: "Metalli" },
  { name: "Rame", nameEn: "Copper", category: "Metalli" },
  { name: "Marmo", nameEn: "Marble", category: "Pietra" },
  { name: "Pietra calcarea", nameEn: "Limestone", category: "Pietra" },
  { name: "Granito", nameEn: "Granite", category: "Pietra" },
  { name: "Alabastro", nameEn: "Alabaster", category: "Pietra" },
  { name: "Terracotta", nameEn: "Terracotta", category: "Ceramica" },
  { name: "Porcellana", nameEn: "Porcelain", category: "Ceramica" },
  { name: "Maiolica", nameEn: "Majolica", category: "Ceramica" },
  { name: "Vetro", nameEn: "Glass", category: "Vetro" },
  { name: "Vetro soffiato", nameEn: "Blown glass", category: "Vetro" },
  { name: "Olio su tela", nameEn: "Oil on canvas", category: "Pittura" },
  { name: "Tempera", nameEn: "Tempera", category: "Pittura" },
  { name: "Affresco", nameEn: "Fresco", category: "Pittura" },
  { name: "Acquerello", nameEn: "Watercolor", category: "Pittura" },
  { name: "Gesso", nameEn: "Plaster", category: "Altri" },
  { name: "Cera", nameEn: "Wax", category: "Altri" },
  { name: "Resina", nameEn: "Resin", category: "Altri" },
];

// Predefined defect types
export const DEFAULT_DEFECT_TYPES = [
  { name: "Graffio", nameEn: "Scratch", category: "Meccanico", severity: "lieve" as const },
  { name: "Abrasione", nameEn: "Abrasion", category: "Meccanico", severity: "lieve" as const },
  { name: "Scalfittura", nameEn: "Scuff", category: "Meccanico", severity: "lieve" as const },
  { name: "Crepa", nameEn: "Crack", category: "Strutturale", severity: "grave" as const },
  { name: "Fessurazione", nameEn: "Fissure", category: "Strutturale", severity: "moderato" as const },
  { name: "Frattura", nameEn: "Fracture", category: "Strutturale", severity: "critico" as const },
  { name: "Deformazione", nameEn: "Deformation", category: "Strutturale", severity: "grave" as const },
  { name: "Lacuna", nameEn: "Lacuna", category: "Perdita", severity: "grave" as const },
  { name: "Distacco", nameEn: "Detachment", category: "Perdita", severity: "grave" as const },
  { name: "Sollevamento", nameEn: "Lifting", category: "Perdita", severity: "moderato" as const },
  { name: "Ossidazione", nameEn: "Oxidation", category: "Chimico", severity: "moderato" as const },
  { name: "Corrosione", nameEn: "Corrosion", category: "Chimico", severity: "grave" as const },
  { name: "Patina", nameEn: "Patina", category: "Chimico", severity: "lieve" as const },
  { name: "Macchia", nameEn: "Stain", category: "Superficie", severity: "lieve" as const },
  { name: "Foxing", nameEn: "Foxing", category: "Superficie", severity: "moderato" as const },
  { name: "Ingiallimento", nameEn: "Yellowing", category: "Superficie", severity: "lieve" as const },
  { name: "Sbiadimento", nameEn: "Fading", category: "Superficie", severity: "moderato" as const },
  { name: "Muffa", nameEn: "Mold", category: "Biologico", severity: "grave" as const },
  { name: "Attacco insetti", nameEn: "Insect damage", category: "Biologico", severity: "grave" as const },
  { name: "Tarlatura", nameEn: "Woodworm", category: "Biologico", severity: "grave" as const },
  { name: "Deposito superficiale", nameEn: "Surface deposit", category: "Superficie", severity: "lieve" as const },
  { name: "Polvere", nameEn: "Dust", category: "Superficie", severity: "lieve" as const },
  { name: "Usura", nameEn: "Wear", category: "Meccanico", severity: "moderato" as const },
  { name: "Bruciatura", nameEn: "Burn", category: "Termico", severity: "critico" as const },
  { name: "Alterazione cromatica", nameEn: "Color alteration", category: "Superficie", severity: "moderato" as const },
];

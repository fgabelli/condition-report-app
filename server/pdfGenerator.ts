import { format } from "date-fns";
import { it, enUS } from "date-fns/locale";
import { CONDITION_LEVELS, SEVERITY_LEVELS, REPORT_TYPES } from "@shared/constants";

interface ReportData {
  id: number;
  reportNumber: string;
  reportType: string;
  overallCondition: string;
  conditionNotes: string | null;
  environmentConditions: { temperature?: number; humidity?: number } | null;
  handlingNotes: string | null;
  recommendations: string | null;
  signatureName: string | null;
  signatureTimestamp: Date | null;
  status: string;
  language: string;
  createdAt: Date;
  updatedAt: Date;
  object: {
    accessNumber: string;
    name: string;
    description: string | null;
    dimensions: { width?: number; height?: number; depth?: number; unit?: string } | null;
    weight: string | null;
    origin: string | null;
    currentLocation: string | null;
  } | null;
  photos: Array<{
    id: number;
    originalUrl: string;
    caption: string | null;
    annotations: any[] | null;
  }>;
  defects: Array<{
    id: number;
    customDefectName: string | null;
    severity: string | null;
    location: string | null;
    description: string | null;
    aiGenerated: boolean;
  }>;
  createdBy?: {
    name: string | null;
    email: string | null;
  };
}

export function generateReportHTML(report: ReportData): string {
  const lang = report.language || "it";
  const dateLocale = lang === "it" ? it : enUS;
  
  const labels = lang === "it" ? {
    title: "CONDITION REPORT",
    standard: "Conforme EN 16095",
    reportNumber: "Numero Report",
    date: "Data",
    type: "Tipo",
    object: "Oggetto",
    accessNumber: "Numero di Accesso",
    name: "Nome",
    description: "Descrizione",
    dimensions: "Dimensioni",
    weight: "Peso",
    origin: "Provenienza",
    location: "Ubicazione",
    condition: "Stato di Conservazione",
    overallCondition: "Condizione Generale",
    notes: "Note sulle Condizioni",
    environment: "Condizioni Ambientali",
    temperature: "Temperatura",
    humidity: "Umidità",
    defects: "Difetti Rilevati",
    defectType: "Tipo",
    severity: "Gravità",
    defectLocation: "Posizione",
    defectDescription: "Descrizione",
    photos: "Documentazione Fotografica",
    recommendations: "Raccomandazioni",
    handling: "Note di Movimentazione",
    signature: "Firma",
    signedBy: "Firmato da",
    signedAt: "Data Firma",
    createdBy: "Redatto da",
    page: "Pagina",
    of: "di",
    aiGenerated: "Generato da AI",
    noDefects: "Nessun difetto rilevato",
    noPhotos: "Nessuna foto allegata",
  } : {
    title: "CONDITION REPORT",
    standard: "EN 16095 Compliant",
    reportNumber: "Report Number",
    date: "Date",
    type: "Type",
    object: "Object",
    accessNumber: "Access Number",
    name: "Name",
    description: "Description",
    dimensions: "Dimensions",
    weight: "Weight",
    origin: "Origin",
    location: "Location",
    condition: "Conservation Status",
    overallCondition: "Overall Condition",
    notes: "Condition Notes",
    environment: "Environmental Conditions",
    temperature: "Temperature",
    humidity: "Humidity",
    defects: "Detected Defects",
    defectType: "Type",
    severity: "Severity",
    defectLocation: "Location",
    defectDescription: "Description",
    photos: "Photographic Documentation",
    recommendations: "Recommendations",
    handling: "Handling Notes",
    signature: "Signature",
    signedBy: "Signed by",
    signedAt: "Signature Date",
    createdBy: "Created by",
    page: "Page",
    of: "of",
    aiGenerated: "AI Generated",
    noDefects: "No defects detected",
    noPhotos: "No photos attached",
  };

  const conditionLabel = CONDITION_LEVELS.find(c => c.value === report.overallCondition);
  const reportTypeLabel = REPORT_TYPES.find(t => t.value === report.reportType);
  
  const formatDimensions = (dim: any) => {
    if (!dim) return "-";
    const parts = [];
    if (dim.width) parts.push(`${dim.width}`);
    if (dim.height) parts.push(`${dim.height}`);
    if (dim.depth) parts.push(`${dim.depth}`);
    return parts.length > 0 ? `${parts.join(" × ")} ${dim.unit || "cm"}` : "-";
  };

  return `
<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${labels.title} - ${report.reportNumber}</title>
  <style>
    @page {
      size: A4;
      margin: 20mm;
    }
    
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    
    body {
      font-family: 'Helvetica Neue', Arial, sans-serif;
      font-size: 10pt;
      line-height: 1.5;
      color: #1a1a1a;
      background: white;
    }
    
    .page {
      max-width: 210mm;
      margin: 0 auto;
      padding: 20mm;
      background: white;
    }
    
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #2563eb;
      padding-bottom: 15px;
      margin-bottom: 20px;
    }
    
    .header-left h1 {
      font-size: 18pt;
      font-weight: 700;
      color: #1e40af;
      margin-bottom: 5px;
    }
    
    .header-left .standard {
      font-size: 8pt;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .header-right {
      text-align: right;
    }
    
    .report-number {
      font-size: 12pt;
      font-weight: 600;
      color: #1e40af;
    }
    
    .report-date {
      font-size: 9pt;
      color: #6b7280;
    }
    
    .section {
      margin-bottom: 20px;
    }
    
    .section-title {
      font-size: 11pt;
      font-weight: 600;
      color: #1e40af;
      border-bottom: 1px solid #e5e7eb;
      padding-bottom: 5px;
      margin-bottom: 10px;
    }
    
    .info-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
    }
    
    .info-item {
      display: flex;
      flex-direction: column;
    }
    
    .info-label {
      font-size: 8pt;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      margin-bottom: 2px;
    }
    
    .info-value {
      font-size: 10pt;
      color: #1a1a1a;
    }
    
    .condition-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 4px;
      font-weight: 600;
      font-size: 9pt;
    }
    
    .condition-eccellente { background: #dcfce7; color: #166534; }
    .condition-buono { background: #ecfccb; color: #3f6212; }
    .condition-discreto { background: #fef9c3; color: #854d0e; }
    .condition-mediocre { background: #fed7aa; color: #9a3412; }
    .condition-cattivo { background: #fecaca; color: #991b1b; }
    .condition-critico { background: #fecdd3; color: #9f1239; }
    
    .defects-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 10px;
    }
    
    .defects-table th,
    .defects-table td {
      border: 1px solid #e5e7eb;
      padding: 8px;
      text-align: left;
      font-size: 9pt;
    }
    
    .defects-table th {
      background: #f3f4f6;
      font-weight: 600;
      color: #374151;
    }
    
    .severity-badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 3px;
      font-size: 8pt;
      font-weight: 500;
    }
    
    .severity-lieve { background: #dcfce7; color: #166534; }
    .severity-moderato { background: #fef9c3; color: #854d0e; }
    .severity-grave { background: #fed7aa; color: #9a3412; }
    .severity-critico { background: #fecdd3; color: #9f1239; }
    
    .ai-badge {
      display: inline-block;
      padding: 2px 6px;
      background: #e9d5ff;
      color: #7c3aed;
      border-radius: 3px;
      font-size: 7pt;
      margin-left: 5px;
    }
    
    .photos-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 15px;
      margin-top: 10px;
    }
    
    .photo-item {
      border: 1px solid #e5e7eb;
      border-radius: 4px;
      overflow: hidden;
    }
    
    .photo-item img {
      width: 100%;
      height: 150px;
      object-fit: cover;
    }
    
    .photo-caption {
      padding: 8px;
      font-size: 8pt;
      color: #6b7280;
      background: #f9fafb;
    }
    
    .notes-box {
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 4px;
      padding: 12px;
      font-size: 9pt;
      line-height: 1.6;
      white-space: pre-wrap;
    }
    
    .signature-section {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
    }
    
    .signature-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
    }
    
    .signature-box {
      border: 1px solid #e5e7eb;
      border-radius: 4px;
      padding: 15px;
    }
    
    .signature-line {
      border-bottom: 1px solid #1a1a1a;
      height: 40px;
      margin-bottom: 5px;
    }
    
    .footer {
      margin-top: 30px;
      padding-top: 15px;
      border-top: 1px solid #e5e7eb;
      font-size: 8pt;
      color: #9ca3af;
      text-align: center;
    }
    
    .empty-state {
      text-align: center;
      padding: 20px;
      color: #9ca3af;
      font-style: italic;
    }
    
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .page { padding: 0; }
      .section { page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="page">
    <!-- Header -->
    <div class="header">
      <div class="header-left">
        <h1>${labels.title}</h1>
        <div class="standard">${labels.standard}</div>
      </div>
      <div class="header-right">
        <div class="report-number">${report.reportNumber}</div>
        <div class="report-date">${format(new Date(report.createdAt), "PPP", { locale: dateLocale })}</div>
      </div>
    </div>
    
    <!-- Report Info -->
    <div class="section">
      <div class="info-grid">
        <div class="info-item">
          <span class="info-label">${labels.type}</span>
          <span class="info-value">${lang === "it" ? reportTypeLabel?.labelIt : reportTypeLabel?.labelEn || report.reportType}</span>
        </div>
        <div class="info-item">
          <span class="info-label">${labels.overallCondition}</span>
          <span class="condition-badge condition-${report.overallCondition}">
            ${lang === "it" ? conditionLabel?.labelIt : conditionLabel?.labelEn || report.overallCondition}
          </span>
        </div>
      </div>
    </div>
    
    <!-- Object Info -->
    ${report.object ? `
    <div class="section">
      <h2 class="section-title">${labels.object}</h2>
      <div class="info-grid">
        <div class="info-item">
          <span class="info-label">${labels.accessNumber}</span>
          <span class="info-value">${report.object.accessNumber}</span>
        </div>
        <div class="info-item">
          <span class="info-label">${labels.name}</span>
          <span class="info-value">${report.object.name}</span>
        </div>
        <div class="info-item">
          <span class="info-label">${labels.dimensions}</span>
          <span class="info-value">${formatDimensions(report.object.dimensions)}</span>
        </div>
        <div class="info-item">
          <span class="info-label">${labels.weight}</span>
          <span class="info-value">${report.object.weight || "-"}</span>
        </div>
        <div class="info-item">
          <span class="info-label">${labels.origin}</span>
          <span class="info-value">${report.object.origin || "-"}</span>
        </div>
        <div class="info-item">
          <span class="info-label">${labels.location}</span>
          <span class="info-value">${report.object.currentLocation || "-"}</span>
        </div>
      </div>
      ${report.object.description ? `
      <div style="margin-top: 10px;">
        <span class="info-label">${labels.description}</span>
        <div class="notes-box">${report.object.description}</div>
      </div>
      ` : ""}
    </div>
    ` : ""}
    
    <!-- Environmental Conditions -->
    ${report.environmentConditions && (report.environmentConditions.temperature || report.environmentConditions.humidity) ? `
    <div class="section">
      <h2 class="section-title">${labels.environment}</h2>
      <div class="info-grid">
        ${report.environmentConditions.temperature ? `
        <div class="info-item">
          <span class="info-label">${labels.temperature}</span>
          <span class="info-value">${report.environmentConditions.temperature}°C</span>
        </div>
        ` : ""}
        ${report.environmentConditions.humidity ? `
        <div class="info-item">
          <span class="info-label">${labels.humidity}</span>
          <span class="info-value">${report.environmentConditions.humidity}%</span>
        </div>
        ` : ""}
      </div>
    </div>
    ` : ""}
    
    <!-- Condition Notes -->
    ${report.conditionNotes ? `
    <div class="section">
      <h2 class="section-title">${labels.notes}</h2>
      <div class="notes-box">${report.conditionNotes}</div>
    </div>
    ` : ""}
    
    <!-- Defects -->
    <div class="section">
      <h2 class="section-title">${labels.defects}</h2>
      ${report.defects.length > 0 ? `
      <table class="defects-table">
        <thead>
          <tr>
            <th>${labels.defectType}</th>
            <th>${labels.severity}</th>
            <th>${labels.defectLocation}</th>
            <th>${labels.defectDescription}</th>
          </tr>
        </thead>
        <tbody>
          ${report.defects.map(defect => `
          <tr>
            <td>
              ${defect.customDefectName || "-"}
              ${defect.aiGenerated ? `<span class="ai-badge">${labels.aiGenerated}</span>` : ""}
            </td>
            <td>
              <span class="severity-badge severity-${defect.severity}">
                ${SEVERITY_LEVELS.find(s => s.value === defect.severity)?.[lang === "it" ? "labelIt" : "labelEn"] || defect.severity}
              </span>
            </td>
            <td>${defect.location || "-"}</td>
            <td>${defect.description || "-"}</td>
          </tr>
          `).join("")}
        </tbody>
      </table>
      ` : `<div class="empty-state">${labels.noDefects}</div>`}
    </div>
    
    <!-- Photos -->
    <div class="section">
      <h2 class="section-title">${labels.photos}</h2>
      ${report.photos.length > 0 ? `
      <div class="photos-grid">
        ${report.photos.map(photo => `
        <div class="photo-item">
          <img src="${photo.originalUrl}" alt="Photo ${photo.id}" />
          ${photo.caption ? `<div class="photo-caption">${photo.caption}</div>` : ""}
        </div>
        `).join("")}
      </div>
      ` : `<div class="empty-state">${labels.noPhotos}</div>`}
    </div>
    
    <!-- Recommendations -->
    ${report.recommendations ? `
    <div class="section">
      <h2 class="section-title">${labels.recommendations}</h2>
      <div class="notes-box">${report.recommendations}</div>
    </div>
    ` : ""}
    
    <!-- Handling Notes -->
    ${report.handlingNotes ? `
    <div class="section">
      <h2 class="section-title">${labels.handling}</h2>
      <div class="notes-box">${report.handlingNotes}</div>
    </div>
    ` : ""}
    
    <!-- Signature -->
    <div class="signature-section">
      <h2 class="section-title">${labels.signature}</h2>
      <div class="signature-grid">
        <div class="signature-box">
          <div class="info-label">${labels.signedBy}</div>
          <div class="signature-line"></div>
          <div class="info-value">${report.signatureName || "-"}</div>
        </div>
        <div class="signature-box">
          <div class="info-label">${labels.signedAt}</div>
          <div class="signature-line"></div>
          <div class="info-value">
            ${report.signatureTimestamp ? format(new Date(report.signatureTimestamp), "PPPp", { locale: dateLocale }) : "-"}
          </div>
        </div>
      </div>
    </div>
    
    <!-- Footer -->
    <div class="footer">
      ${labels.createdBy}: ${report.createdBy?.name || report.createdBy?.email || "-"} | 
      ${labels.standard} | 
      ${labels.reportNumber}: ${report.reportNumber}
    </div>
  </div>
</body>
</html>
`;
}

import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, json } from "drizzle-orm/mysql-core";

/**
 * Core user table - simplified roles (user/admin only)
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  preferredLanguage: varchar("preferredLanguage", { length: 10 }).default("it"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Materials catalog - predefined materials for objects
 */
export const materials = mysqlTable("materials", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  nameEn: varchar("nameEn", { length: 255 }),
  category: varchar("category", { length: 100 }),
  description: text("description"),
  commonDefects: json("commonDefects").$type<string[]>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Material = typeof materials.$inferSelect;
export type InsertMaterial = typeof materials.$inferInsert;

/**
 * Defect types catalog - predefined defect classifications
 */
export const defectTypes = mysqlTable("defect_types", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  nameEn: varchar("nameEn", { length: 255 }),
  category: varchar("category", { length: 100 }),
  description: text("description"),
  severity: mysqlEnum("severity", ["lieve", "moderato", "grave", "critico"]).default("moderato"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type DefectType = typeof defectTypes.$inferSelect;
export type InsertDefectType = typeof defectTypes.$inferInsert;

/**
 * Lots - batch production management
 */
export const lots = mysqlTable("lots", {
  id: int("id").autoincrement().primaryKey(),
  lotNumber: varchar("lotNumber", { length: 100 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  totalItems: int("totalItems").default(0),
  status: mysqlEnum("status", ["attivo", "completato", "archiviato"]).default("attivo"),
  createdById: int("createdById").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Lot = typeof lots.$inferSelect;
export type InsertLot = typeof lots.$inferInsert;

/**
 * Objects - individual items or items in lots
 */
export const objects = mysqlTable("objects", {
  id: int("id").autoincrement().primaryKey(),
  accessNumber: varchar("accessNumber", { length: 100 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  materialId: int("materialId"),
  lotId: int("lotId"),
  dimensions: json("dimensions").$type<{ width?: number; height?: number; depth?: number; unit?: string }>(),
  weight: varchar("weight", { length: 50 }),
  origin: varchar("origin", { length: 255 }),
  acquisitionDate: timestamp("acquisitionDate"),
  currentLocation: varchar("currentLocation", { length: 255 }),
  status: mysqlEnum("status", ["in_magazzino", "in_prestito", "in_restauro", "in_transito"]).default("in_magazzino"),
  metadata: json("metadata").$type<Record<string, unknown>>(),
  createdById: int("createdById").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ObjectItem = typeof objects.$inferSelect;
export type InsertObject = typeof objects.$inferInsert;

/**
 * Condition Reports - main report entity
 */
export const conditionReports = mysqlTable("condition_reports", {
  id: int("id").autoincrement().primaryKey(),
  reportNumber: varchar("reportNumber", { length: 100 }).notNull().unique(),
  objectId: int("objectId").notNull(),
  reportType: mysqlEnum("reportType", ["arrivo", "partenza", "trasporto", "trattamento", "periodico"]).default("arrivo"),
  overallCondition: mysqlEnum("overallCondition", ["eccellente", "buono", "discreto", "mediocre", "cattivo", "critico"]).default("buono"),
  conditionNotes: text("conditionNotes"),
  environmentConditions: json("environmentConditions").$type<{ temperature?: number; humidity?: number; lighting?: string }>(),
  handlingNotes: text("handlingNotes"),
  recommendations: text("recommendations"),
  status: mysqlEnum("status", ["bozza", "completato", "archiviato"]).default("bozza"),
  createdById: int("createdById").notNull(),
  signatureName: varchar("signatureName", { length: 255 }),
  signedAt: timestamp("signedAt"),
  language: varchar("language", { length: 10 }).default("it"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ConditionReport = typeof conditionReports.$inferSelect;
export type InsertConditionReport = typeof conditionReports.$inferInsert;

/**
 * Report Photos - photos attached to reports with annotations
 */
export const reportPhotos = mysqlTable("report_photos", {
  id: int("id").autoincrement().primaryKey(),
  reportId: int("reportId").notNull(),
  originalUrl: text("originalUrl").notNull(),
  annotatedUrl: text("annotatedUrl"),
  thumbnailUrl: text("thumbnailUrl"),
  fileKey: varchar("fileKey", { length: 500 }).notNull(),
  fileName: varchar("fileName", { length: 255 }),
  mimeType: varchar("mimeType", { length: 100 }),
  fileSize: int("fileSize"),
  annotations: json("annotations").$type<Array<{
    id: string;
    type: "arrow" | "circle" | "rectangle" | "line" | "text" | "highlighter";
    x: number;
    y: number;
    x2?: number;
    y2?: number;
    width?: number;
    height?: number;
    radius?: number;
    color: string;
    strokeWidth?: number;
    text?: string;
  }>>(),
  caption: text("caption"),
  sortOrder: int("sortOrder").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ReportPhoto = typeof reportPhotos.$inferSelect;
export type InsertReportPhoto = typeof reportPhotos.$inferInsert;

/**
 * Report Defects - defects documented in reports
 */
export const reportDefects = mysqlTable("report_defects", {
  id: int("id").autoincrement().primaryKey(),
  reportId: int("reportId").notNull(),
  photoId: int("photoId"),
  defectTypeId: int("defectTypeId"),
  customDefectName: varchar("customDefectName", { length: 255 }),
  severity: mysqlEnum("severity", ["lieve", "moderato", "grave", "critico"]).default("moderato"),
  location: varchar("location", { length: 255 }),
  description: text("description"),
  aiGenerated: boolean("aiGenerated").default(false),
  aiConfidence: int("aiConfidence"),
  aiRawResponse: json("aiRawResponse").$type<Record<string, unknown>>(),
  recommendations: text("recommendations"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ReportDefect = typeof reportDefects.$inferSelect;
export type InsertReportDefect = typeof reportDefects.$inferInsert;

/**
 * Report History - audit trail for reports
 */
export const reportHistory = mysqlTable("report_history", {
  id: int("id").autoincrement().primaryKey(),
  reportId: int("reportId").notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  description: text("description"),
  previousData: json("previousData").$type<Record<string, unknown>>(),
  newData: json("newData").$type<Record<string, unknown>>(),
  userId: int("userId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ReportHistoryEntry = typeof reportHistory.$inferSelect;
export type InsertReportHistory = typeof reportHistory.$inferInsert;

/**
 * Notifications - system notifications
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: varchar("type", { length: 100 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  relatedReportId: int("relatedReportId"),
  relatedObjectId: int("relatedObjectId"),
  read: boolean("read").default(false),
  readAt: timestamp("readAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/**
 * Audio Transcriptions - voice notes transcriptions
 */
export const audioTranscriptions = mysqlTable("audio_transcriptions", {
  id: int("id").autoincrement().primaryKey(),
  reportId: int("reportId"),
  audioUrl: text("audioUrl").notNull(),
  audioFileKey: varchar("audioFileKey", { length: 500 }).notNull(),
  transcription: text("transcription"),
  language: varchar("language", { length: 10 }),
  duration: int("duration"),
  status: mysqlEnum("status", ["in_elaborazione", "completato", "errore"]).default("in_elaborazione"),
  createdById: int("createdById").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AudioTranscription = typeof audioTranscriptions.$inferSelect;
export type InsertAudioTranscription = typeof audioTranscriptions.$inferInsert;

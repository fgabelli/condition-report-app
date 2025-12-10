import { eq, desc, and, like, or, sql, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  materials, InsertMaterial, Material,
  defectTypes, InsertDefectType, DefectType,
  lots, InsertLot, Lot,
  objects, InsertObject, ObjectItem,
  conditionReports, InsertConditionReport, ConditionReport,
  reportPhotos, InsertReportPhoto, ReportPhoto,
  reportDefects, InsertReportDefect, ReportDefect,
  reportHistory, InsertReportHistory,
  notifications, InsertNotification, Notification,
  audioTranscriptions, InsertAudioTranscription
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ USER QUERIES ============

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }
  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod", "preferredLanguage"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }
    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }
    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).orderBy(desc(users.createdAt));
}

export async function updateUserRole(userId: number, role: "user" | "admin") {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ role }).where(eq(users.id, userId));
}

// ============ MATERIALS QUERIES ============

export async function getAllMaterials() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(materials).orderBy(materials.category, materials.name);
}

export async function createMaterial(data: InsertMaterial) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(materials).values(data);
  return { id: Number(result[0].insertId) };
}

export async function updateMaterial(id: number, data: Partial<InsertMaterial>) {
  const db = await getDb();
  if (!db) return;
  await db.update(materials).set(data).where(eq(materials.id, id));
}

export async function deleteMaterial(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(materials).where(eq(materials.id, id));
}

// ============ DEFECT TYPES QUERIES ============

export async function getAllDefectTypes() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(defectTypes).orderBy(defectTypes.category, defectTypes.name);
}

export async function createDefectType(data: InsertDefectType) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(defectTypes).values(data);
  return { id: Number(result[0].insertId) };
}

export async function updateDefectType(id: number, data: Partial<InsertDefectType>) {
  const db = await getDb();
  if (!db) return;
  await db.update(defectTypes).set(data).where(eq(defectTypes.id, id));
}

export async function deleteDefectType(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(defectTypes).where(eq(defectTypes.id, id));
}

// ============ LOTS QUERIES ============

export async function getAllLots(userId?: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(lots).orderBy(desc(lots.createdAt));
}

export async function getLotById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(lots).where(eq(lots.id, id)).limit(1);
  return result[0];
}

export async function createLot(data: InsertLot) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(lots).values(data);
  return { id: Number(result[0].insertId) };
}

export async function updateLot(id: number, data: Partial<InsertLot>) {
  const db = await getDb();
  if (!db) return;
  await db.update(lots).set(data).where(eq(lots.id, id));
}

export async function deleteLot(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(lots).where(eq(lots.id, id));
}

// ============ OBJECTS QUERIES ============

export async function getAllObjects(filters?: { lotId?: number; materialId?: number; status?: string; search?: string }) {
  const db = await getDb();
  if (!db) return [];
  
  let query = db.select().from(objects);
  const conditions = [];
  
  if (filters?.lotId) conditions.push(eq(objects.lotId, filters.lotId));
  if (filters?.materialId) conditions.push(eq(objects.materialId, filters.materialId));
  if (filters?.status) conditions.push(eq(objects.status, filters.status as any));
  if (filters?.search) {
    conditions.push(or(
      like(objects.name, `%${filters.search}%`),
      like(objects.accessNumber, `%${filters.search}%`)
    ));
  }
  
  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }
  
  return query.orderBy(desc(objects.createdAt));
}

export async function getObjectById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(objects).where(eq(objects.id, id)).limit(1);
  return result[0];
}

export async function getObjectByAccessNumber(accessNumber: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(objects).where(eq(objects.accessNumber, accessNumber)).limit(1);
  return result[0];
}

export async function createObject(data: InsertObject) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(objects).values(data);
  return { id: Number(result[0].insertId) };
}

export async function updateObject(id: number, data: Partial<InsertObject>) {
  const db = await getDb();
  if (!db) return;
  await db.update(objects).set(data).where(eq(objects.id, id));
}

export async function deleteObject(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(objects).where(eq(objects.id, id));
}

// ============ CONDITION REPORTS QUERIES ============

export async function getAllReports(filters?: { 
  objectId?: number; 
  status?: string; 
  reportType?: string;
  createdById?: number;
  search?: string;
  dateFrom?: Date;
  dateTo?: Date;
}) {
  const db = await getDb();
  if (!db) return [];
  
  let query = db.select().from(conditionReports);
  const conditions = [];
  
  if (filters?.objectId) conditions.push(eq(conditionReports.objectId, filters.objectId));
  if (filters?.status) conditions.push(eq(conditionReports.status, filters.status as any));
  if (filters?.reportType) conditions.push(eq(conditionReports.reportType, filters.reportType as any));
  if (filters?.createdById) conditions.push(eq(conditionReports.createdById, filters.createdById));
  if (filters?.search) {
    conditions.push(like(conditionReports.reportNumber, `%${filters.search}%`));
  }
  if (filters?.dateFrom) conditions.push(sql`${conditionReports.createdAt} >= ${filters.dateFrom}`);
  if (filters?.dateTo) conditions.push(sql`${conditionReports.createdAt} <= ${filters.dateTo}`);
  
  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }
  
  return query.orderBy(desc(conditionReports.createdAt));
}

export async function getReportById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(conditionReports).where(eq(conditionReports.id, id)).limit(1);
  return result[0];
}

export async function getReportByNumber(reportNumber: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(conditionReports).where(eq(conditionReports.reportNumber, reportNumber)).limit(1);
  return result[0];
}

export async function createReport(data: InsertConditionReport) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(conditionReports).values(data);
  return { id: Number(result[0].insertId) };
}

export async function updateReport(id: number, data: Partial<InsertConditionReport>) {
  const db = await getDb();
  if (!db) return;
  await db.update(conditionReports).set(data).where(eq(conditionReports.id, id));
}

export async function deleteReport(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(conditionReports).where(eq(conditionReports.id, id));
}

export async function generateReportNumber() {
  const db = await getDb();
  if (!db) return `CR-${Date.now()}`;
  const year = new Date().getFullYear();
  const result = await db.select({ count: sql<number>`COUNT(*)` })
    .from(conditionReports)
    .where(sql`YEAR(${conditionReports.createdAt}) = ${year}`);
  const count = (result[0]?.count || 0) + 1;
  return `CR-${year}-${String(count).padStart(5, '0')}`;
}

// ============ REPORT PHOTOS QUERIES ============

export async function getPhotosByReportId(reportId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(reportPhotos).where(eq(reportPhotos.reportId, reportId)).orderBy(reportPhotos.sortOrder);
}

export async function createReportPhoto(data: InsertReportPhoto) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(reportPhotos).values(data);
  return { id: Number(result[0].insertId) };
}

export async function updateReportPhoto(id: number, data: Partial<InsertReportPhoto>) {
  const db = await getDb();
  if (!db) return;
  await db.update(reportPhotos).set(data).where(eq(reportPhotos.id, id));
}

export async function deleteReportPhoto(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(reportPhotos).where(eq(reportPhotos.id, id));
}

// ============ REPORT DEFECTS QUERIES ============

export async function getDefectsByReportId(reportId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(reportDefects).where(eq(reportDefects.reportId, reportId)).orderBy(reportDefects.createdAt);
}

export async function createReportDefect(data: InsertReportDefect) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(reportDefects).values(data);
  return { id: Number(result[0].insertId) };
}

export async function updateReportDefect(id: number, data: Partial<InsertReportDefect>) {
  const db = await getDb();
  if (!db) return;
  await db.update(reportDefects).set(data).where(eq(reportDefects.id, id));
}

export async function deleteReportDefect(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(reportDefects).where(eq(reportDefects.id, id));
}

// ============ REPORT HISTORY QUERIES ============

export async function getReportHistory(reportId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(reportHistory).where(eq(reportHistory.reportId, reportId)).orderBy(desc(reportHistory.createdAt));
}

export async function addReportHistory(data: InsertReportHistory) {
  const db = await getDb();
  if (!db) return;
  await db.insert(reportHistory).values(data);
}

// ============ NOTIFICATIONS QUERIES ============

export async function getUserNotifications(userId: number, unreadOnly = false) {
  const db = await getDb();
  if (!db) return [];
  
  let query = db.select().from(notifications).where(eq(notifications.userId, userId));
  if (unreadOnly) {
    query = db.select().from(notifications).where(and(eq(notifications.userId, userId), eq(notifications.read, false))) as any;
  }
  
  return query.orderBy(desc(notifications.createdAt));
}

export async function createNotification(data: InsertNotification) {
  const db = await getDb();
  if (!db) return;
  await db.insert(notifications).values(data);
}

export async function markNotificationRead(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(notifications).set({ read: true, readAt: new Date() }).where(eq(notifications.id, id));
}

export async function markAllNotificationsRead(userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(notifications).set({ read: true, readAt: new Date() }).where(eq(notifications.userId, userId));
}

// ============ AUDIO TRANSCRIPTIONS QUERIES ============

export async function createAudioTranscription(data: InsertAudioTranscription) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(audioTranscriptions).values(data);
  return { id: Number(result[0].insertId) };
}

export async function updateAudioTranscription(id: number, data: Partial<InsertAudioTranscription>) {
  const db = await getDb();
  if (!db) return;
  await db.update(audioTranscriptions).set(data).where(eq(audioTranscriptions.id, id));
}

export async function getAudioTranscription(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(audioTranscriptions).where(eq(audioTranscriptions.id, id)).limit(1);
  return result[0];
}

// ============ STATISTICS QUERIES ============

export async function getDashboardStats() {
  const db = await getDb();
  if (!db) return { totalObjects: 0, totalReports: 0, totalLots: 0, recentReports: [] };
  
  const [objectsCount] = await db.select({ count: sql<number>`COUNT(*)` }).from(objects);
  const [reportsCount] = await db.select({ count: sql<number>`COUNT(*)` }).from(conditionReports);
  const [lotsCount] = await db.select({ count: sql<number>`COUNT(*)` }).from(lots);
  const recentReports = await db.select().from(conditionReports).orderBy(desc(conditionReports.createdAt)).limit(5);
  
  return {
    totalObjects: objectsCount?.count || 0,
    totalReports: reportsCount?.count || 0,
    totalLots: lotsCount?.count || 0,
    recentReports
  };
}

export async function getReportsByCondition() {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select({
    condition: conditionReports.overallCondition,
    count: sql<number>`COUNT(*)`
  })
  .from(conditionReports)
  .groupBy(conditionReports.overallCondition);
  
  return result;
}

export async function getDefectsBySeverity() {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select({
    severity: reportDefects.severity,
    count: sql<number>`COUNT(*)`
  })
  .from(reportDefects)
  .groupBy(reportDefects.severity);
  
  return result;
}

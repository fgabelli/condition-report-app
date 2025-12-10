import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { invokeLLM } from "./_core/llm";
import { transcribeAudio } from "./_core/voiceTranscription";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Accesso riservato agli amministratori' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ============ USERS ============
  users: router({
    list: adminProcedure.query(async () => {
      return db.getAllUsers();
    }),
    updateRole: adminProcedure
      .input(z.object({ userId: z.number(), role: z.enum(["user", "admin"]) }))
      .mutation(async ({ input }) => {
        await db.updateUserRole(input.userId, input.role);
        return { success: true };
      }),
  }),

  // ============ MATERIALS ============
  materials: router({
    list: protectedProcedure.query(async () => {
      return db.getAllMaterials();
    }),
    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        nameEn: z.string().optional(),
        category: z.string().optional(),
        description: z.string().optional(),
        commonDefects: z.array(z.string()).optional(),
      }))
      .mutation(async ({ input }) => {
        return db.createMaterial(input);
      }),
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        nameEn: z.string().optional(),
        category: z.string().optional(),
        description: z.string().optional(),
        commonDefects: z.array(z.string()).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateMaterial(id, data);
        return { success: true };
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteMaterial(input.id);
        return { success: true };
      }),
    seedDefaults: adminProcedure
      .mutation(async () => {
        const { DEFAULT_MATERIALS } = await import("@shared/constants");
        let count = 0;
        for (const mat of DEFAULT_MATERIALS) {
          try {
            await db.createMaterial(mat);
            count++;
          } catch (e) { /* skip duplicates */ }
        }
        return { count };
      }),
  }),

  // ============ DEFECT TYPES ============
  defectTypes: router({
    list: protectedProcedure.query(async () => {
      return db.getAllDefectTypes();
    }),
    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        nameEn: z.string().optional(),
        category: z.string().optional(),
        description: z.string().optional(),
        severity: z.enum(["lieve", "moderato", "grave", "critico"]).optional(),
      }))
      .mutation(async ({ input }) => {
        return db.createDefectType(input);
      }),
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        nameEn: z.string().optional(),
        category: z.string().optional(),
        description: z.string().optional(),
        severity: z.enum(["lieve", "moderato", "grave", "critico"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateDefectType(id, data);
        return { success: true };
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteDefectType(input.id);
        return { success: true };
      }),
    seedDefaults: adminProcedure
      .mutation(async () => {
        const { DEFAULT_DEFECT_TYPES } = await import("@shared/constants");
        let count = 0;
        for (const def of DEFAULT_DEFECT_TYPES) {
          try {
            await db.createDefectType(def);
            count++;
          } catch (e) { /* skip duplicates */ }
        }
        return { count };
      }),
  }),

  // ============ LOTS ============
  lots: router({
    list: protectedProcedure.query(async () => {
      return db.getAllLots();
    }),
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getLotById(input.id);
      }),
    create: protectedProcedure
      .input(z.object({
        lotNumber: z.string().min(1),
        name: z.string().min(1),
        description: z.string().optional(),
        totalItems: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return db.createLot({ ...input, createdById: ctx.user.id });
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        lotNumber: z.string().optional(),
        name: z.string().optional(),
        description: z.string().optional(),
        totalItems: z.number().optional(),
        status: z.enum(["attivo", "completato", "archiviato"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateLot(id, data);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteLot(input.id);
        return { success: true };
      }),
  }),

  // ============ OBJECTS ============
  objects: router({
    list: protectedProcedure
      .input(z.object({
        lotId: z.number().optional(),
        materialId: z.number().optional(),
        status: z.string().optional(),
        search: z.string().optional(),
      }).optional())
      .query(async ({ input }) => {
        return db.getAllObjects(input);
      }),
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getObjectById(input.id);
      }),
    getByAccessNumber: protectedProcedure
      .input(z.object({ accessNumber: z.string() }))
      .query(async ({ input }) => {
        return db.getObjectByAccessNumber(input.accessNumber);
      }),
    create: protectedProcedure
      .input(z.object({
        accessNumber: z.string().min(1),
        name: z.string().min(1),
        description: z.string().optional(),
        materialId: z.number().optional(),
        lotId: z.number().optional(),
        dimensions: z.object({
          width: z.number().optional(),
          height: z.number().optional(),
          depth: z.number().optional(),
          unit: z.string().optional(),
        }).optional(),
        weight: z.string().optional(),
        origin: z.string().optional(),
        currentLocation: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return db.createObject({ ...input, createdById: ctx.user.id });
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        accessNumber: z.string().optional(),
        name: z.string().optional(),
        description: z.string().optional(),
        materialId: z.number().optional(),
        lotId: z.number().optional(),
        dimensions: z.object({
          width: z.number().optional(),
          height: z.number().optional(),
          depth: z.number().optional(),
          unit: z.string().optional(),
        }).optional(),
        weight: z.string().optional(),
        origin: z.string().optional(),
        currentLocation: z.string().optional(),
        status: z.enum(["in_magazzino", "in_prestito", "in_restauro", "in_transito"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateObject(id, data);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteObject(input.id);
        return { success: true };
      }),
  }),

  // ============ CONDITION REPORTS ============
  reports: router({
    list: protectedProcedure
      .input(z.object({
        objectId: z.number().optional(),
        status: z.string().optional(),
        reportType: z.string().optional(),
        search: z.string().optional(),
        dateFrom: z.date().optional(),
        dateTo: z.date().optional(),
      }).optional())
      .query(async ({ input }) => {
        return db.getAllReports(input);
      }),
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const report = await db.getReportById(input.id);
        if (!report) return null;
        const photos = await db.getPhotosByReportId(input.id);
        const defects = await db.getDefectsByReportId(input.id);
        const object = await db.getObjectById(report.objectId);
        return { ...report, photos, defects, object };
      }),
    create: protectedProcedure
      .input(z.object({
        objectId: z.number(),
        reportType: z.enum(["arrivo", "partenza", "trasporto", "trattamento", "periodico"]).optional(),
        overallCondition: z.enum(["eccellente", "buono", "discreto", "mediocre", "cattivo", "critico"]).optional(),
        conditionNotes: z.string().optional(),
        environmentConditions: z.object({
          temperature: z.number().optional(),
          humidity: z.number().optional(),
          lighting: z.string().optional(),
        }).optional(),
        handlingNotes: z.string().optional(),
        recommendations: z.string().optional(),
        language: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const reportNumber = await db.generateReportNumber();
        const result = await db.createReport({
          ...input,
          reportNumber,
          createdById: ctx.user.id,
        });
        await db.addReportHistory({
          reportId: result.id,
          action: "creato",
          description: `Report ${reportNumber} creato`,
          userId: ctx.user.id,
        });
        return { ...result, reportNumber };
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        overallCondition: z.enum(["eccellente", "buono", "discreto", "mediocre", "cattivo", "critico"]).optional(),
        conditionNotes: z.string().optional(),
        environmentConditions: z.object({
          temperature: z.number().optional(),
          humidity: z.number().optional(),
          lighting: z.string().optional(),
        }).optional(),
        handlingNotes: z.string().optional(),
        recommendations: z.string().optional(),
        status: z.enum(["bozza", "completato", "archiviato"]).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        await db.updateReport(id, data);
        await db.addReportHistory({
          reportId: id,
          action: "modificato",
          description: "Report aggiornato",
          newData: data,
          userId: ctx.user.id,
        });
        return { success: true };
      }),
    sign: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        await db.updateReport(input.id, {
          signatureName: ctx.user.name || ctx.user.email || "Utente",
          signedAt: new Date(),
          status: "completato",
        });
        await db.addReportHistory({
          reportId: input.id,
          action: "firmato",
          description: `Report firmato da ${ctx.user.name || ctx.user.email}`,
          userId: ctx.user.id,
        });
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteReport(input.id);
        return { success: true };
      }),
    history: protectedProcedure
      .input(z.object({ reportId: z.number() }))
      .query(async ({ input }) => {
        return db.getReportHistory(input.reportId);
      }),
    exportPdf: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const report = await db.getReportById(input.id);
        if (!report) throw new TRPCError({ code: "NOT_FOUND", message: "Report non trovato" });
        const photos = await db.getPhotosByReportId(input.id);
        const defects = await db.getDefectsByReportId(input.id);
        const object = await db.getObjectById(report.objectId);
        const { generateReportHTML } = await import("./pdfGenerator");
        const html = generateReportHTML({
          ...report,
          photos,
          defects,
          object,
          createdBy: ctx.user,
        } as any);
        return { html };
      }),
  }),

  // ============ REPORT PHOTOS ============
  photos: router({
    list: protectedProcedure
      .input(z.object({ reportId: z.number() }))
      .query(async ({ input }) => {
        return db.getPhotosByReportId(input.reportId);
      }),
    upload: protectedProcedure
      .input(z.object({
        reportId: z.number(),
        fileData: z.string(), // base64
        fileName: z.string(),
        mimeType: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        const buffer = Buffer.from(input.fileData, 'base64');
        const fileKey = `reports/${input.reportId}/${nanoid()}-${input.fileName}`;
        const { url } = await storagePut(fileKey, buffer, input.mimeType);
        
        const result = await db.createReportPhoto({
          reportId: input.reportId,
          originalUrl: url,
          fileKey,
          fileName: input.fileName,
          mimeType: input.mimeType,
          fileSize: buffer.length,
        });
        
        await db.addReportHistory({
          reportId: input.reportId,
          action: "foto_aggiunta",
          description: `Foto ${input.fileName} aggiunta`,
          userId: ctx.user.id,
        });
        
        return { id: result.id, url };
      }),
    updateAnnotations: protectedProcedure
      .input(z.object({
        id: z.number(),
        annotations: z.array(z.object({
          id: z.string(),
          type: z.enum(["arrow", "circle", "rectangle", "line", "text", "highlighter"]),
          x: z.number(),
          y: z.number(),
          x2: z.number().optional(),
          y2: z.number().optional(),
          width: z.number().optional(),
          height: z.number().optional(),
          radius: z.number().optional(),
          color: z.string(),
          strokeWidth: z.number().optional(),
          text: z.string().optional(),
        })),
        caption: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.updateReportPhoto(input.id, {
          annotations: input.annotations,
          caption: input.caption,
        });
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteReportPhoto(input.id);
        return { success: true };
      }),
  }),

  // ============ DEFECTS ============
  defects: router({
    list: protectedProcedure
      .input(z.object({ reportId: z.number() }))
      .query(async ({ input }) => {
        return db.getDefectsByReportId(input.reportId);
      }),
    create: protectedProcedure
      .input(z.object({
        reportId: z.number(),
        photoId: z.number().optional(),
        defectTypeId: z.number().optional(),
        customDefectName: z.string().optional(),
        severity: z.enum(["lieve", "moderato", "grave", "critico"]).optional(),
        location: z.string().optional(),
        description: z.string().optional(),
        recommendations: z.string().optional(),
        aiGenerated: z.boolean().optional(),
        aiConfidence: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const result = await db.createReportDefect(input);
        await db.addReportHistory({
          reportId: input.reportId,
          action: "difetto_aggiunto",
          description: `Difetto aggiunto: ${input.customDefectName || 'Tipo ' + input.defectTypeId}`,
          userId: ctx.user.id,
        });
        return result;
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        defectTypeId: z.number().optional(),
        customDefectName: z.string().optional(),
        severity: z.enum(["lieve", "moderato", "grave", "critico"]).optional(),
        location: z.string().optional(),
        description: z.string().optional(),
        recommendations: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateReportDefect(id, data);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteReportDefect(input.id);
        return { success: true };
      }),
  }),

  // ============ AI SERVICES ============
  ai: router({
    analyzeImage: protectedProcedure
      .input(z.object({
        imageUrl: z.string(),
        materialType: z.string().optional(),
        objectDescription: z.string().optional(),
        language: z.string().default("it"),
      }))
      .mutation(async ({ input }) => {
        const systemPrompt = input.language === "it" 
          ? `Sei un esperto conservatore di beni culturali. Analizza l'immagine fornita e identifica tutti i difetti visibili. Per ogni difetto, fornisci:
- tipo (graffio, crepa, ossidazione, deformazione, macchia, abrasione, lacuna, distacco, altro)
- gravità (lieve, moderato, grave, critico)
- posizione nell'immagine
- descrizione dettagliata

Rispondi in formato JSON con un array "defects".`
          : `You are an expert cultural heritage conservator. Analyze the provided image and identify all visible defects. For each defect, provide:
- type (scratch, crack, oxidation, deformation, stain, abrasion, lacuna, detachment, other)
- severity (minor, moderate, severe, critical)
- position in image
- detailed description

Respond in JSON format with a "defects" array.`;

        const userContent = input.materialType 
          ? `Materiale: ${input.materialType}. ${input.objectDescription || ''}`
          : input.objectDescription || "Analizza questa immagine per difetti";

        try {
          const response = await invokeLLM({
            messages: [
              { role: "system", content: systemPrompt },
              { 
                role: "user", 
                content: [
                  { type: "text", text: userContent },
                  { type: "image_url", image_url: { url: input.imageUrl, detail: "high" } }
                ]
              }
            ],
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "defect_analysis",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    defects: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          type: { type: "string" },
                          severity: { type: "string" },
                          position: { type: "string" },
                          description: { type: "string" }
                        },
                        required: ["type", "severity", "position", "description"],
                        additionalProperties: false
                      }
                    }
                  },
                  required: ["defects"],
                  additionalProperties: false
                }
              }
            }
          });

          const content = response.choices[0]?.message?.content;
          if (!content) throw new Error("No response from AI");
          
          const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
          return JSON.parse(contentStr);
        } catch (error) {
          console.error("AI analysis error:", error);
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Errore nell'analisi AI" });
        }
      }),

    generateDescription: protectedProcedure
      .input(z.object({
        defectType: z.string(),
        severity: z.string(),
        materialType: z.string().optional(),
        context: z.string().optional(),
        language: z.string().default("it"),
      }))
      .mutation(async ({ input }) => {
        const systemPrompt = input.language === "it"
          ? `Sei un esperto conservatore di beni culturali. Genera una descrizione professionale e dettagliata per un difetto rilevato su un oggetto. La descrizione deve essere tecnica ma comprensibile, adatta per un condition report ufficiale conforme allo standard EN 16095.`
          : `You are an expert cultural heritage conservator. Generate a professional and detailed description for a defect found on an object. The description should be technical but understandable, suitable for an official condition report compliant with EN 16095 standard.`;

        const userPrompt = `Tipo difetto: ${input.defectType}
Gravità: ${input.severity}
${input.materialType ? `Materiale: ${input.materialType}` : ''}
${input.context ? `Contesto: ${input.context}` : ''}

Genera una descrizione professionale per questo difetto.`;

        try {
          const response = await invokeLLM({
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt }
            ]
          });

          return { description: response.choices[0]?.message?.content || "" };
        } catch (error) {
          console.error("AI description error:", error);
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Errore nella generazione descrizione" });
        }
      }),

    transcribeAudio: protectedProcedure
      .input(z.object({
        audioUrl: z.string(),
        language: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          const result = await transcribeAudio({
            audioUrl: input.audioUrl,
            language: input.language,
          });
          if ('error' in result) {
            throw new Error(result.error);
          }
          return { transcription: result.text, language: result.language };
        } catch (error) {
          console.error("Transcription error:", error);
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Errore nella trascrizione" });
        }
      }),
  }),

  // ============ NOTIFICATIONS ============
  notifications: router({
    list: protectedProcedure
      .input(z.object({ unreadOnly: z.boolean().optional() }).optional())
      .query(async ({ input, ctx }) => {
        return db.getUserNotifications(ctx.user.id, input?.unreadOnly);
      }),
    markRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.markNotificationRead(input.id);
        return { success: true };
      }),
    markAllRead: protectedProcedure.mutation(async ({ ctx }) => {
      await db.markAllNotificationsRead(ctx.user.id);
      return { success: true };
    }),
  }),

  // ============ DASHBOARD ============
  dashboard: router({
    stats: protectedProcedure.query(async () => {
      return db.getDashboardStats();
    }),
    reportsByCondition: protectedProcedure.query(async () => {
      return db.getReportsByCondition();
    }),
    defectsBySeverity: protectedProcedure.query(async () => {
      return db.getDefectsBySeverity();
    }),
  }),
});

export type AppRouter = typeof appRouter;

DROP TABLE `scheduled_verifications`;--> statement-breakpoint
ALTER TABLE `condition_reports` MODIFY COLUMN `status` enum('bozza','completato','archiviato') DEFAULT 'bozza';--> statement-breakpoint
ALTER TABLE `notifications` MODIFY COLUMN `type` varchar(100) NOT NULL;--> statement-breakpoint
ALTER TABLE `report_history` MODIFY COLUMN `action` varchar(100) NOT NULL;--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `condition_reports` ADD `signatureName` varchar(255);--> statement-breakpoint
ALTER TABLE `condition_reports` ADD `language` varchar(10) DEFAULT 'it';--> statement-breakpoint
ALTER TABLE `defect_types` ADD `nameEn` varchar(255);--> statement-breakpoint
ALTER TABLE `materials` ADD `nameEn` varchar(255);--> statement-breakpoint
ALTER TABLE `users` ADD `preferredLanguage` varchar(10) DEFAULT 'it';--> statement-breakpoint
ALTER TABLE `condition_reports` DROP COLUMN `reviewedById`;--> statement-breakpoint
ALTER TABLE `condition_reports` DROP COLUMN `approvedById`;--> statement-breakpoint
ALTER TABLE `condition_reports` DROP COLUMN `signatureData`;--> statement-breakpoint
ALTER TABLE `condition_reports` DROP COLUMN `reviewedAt`;--> statement-breakpoint
ALTER TABLE `condition_reports` DROP COLUMN `approvedAt`;--> statement-breakpoint
ALTER TABLE `defect_types` DROP COLUMN `applicableMaterials`;
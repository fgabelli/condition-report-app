CREATE TABLE `audio_transcriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`reportId` int,
	`audioUrl` text NOT NULL,
	`audioFileKey` varchar(500) NOT NULL,
	`transcription` text,
	`language` varchar(10),
	`duration` int,
	`status` enum('in_elaborazione','completato','errore') DEFAULT 'in_elaborazione',
	`createdById` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audio_transcriptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `condition_reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`reportNumber` varchar(100) NOT NULL,
	`objectId` int NOT NULL,
	`reportType` enum('arrivo','partenza','trasporto','trattamento','periodico') DEFAULT 'arrivo',
	`overallCondition` enum('eccellente','buono','discreto','mediocre','cattivo','critico') DEFAULT 'buono',
	`conditionNotes` text,
	`environmentConditions` json,
	`handlingNotes` text,
	`recommendations` text,
	`status` enum('bozza','in_revisione','approvato','archiviato') DEFAULT 'bozza',
	`createdById` int NOT NULL,
	`reviewedById` int,
	`approvedById` int,
	`signatureData` text,
	`signedAt` timestamp,
	`reviewedAt` timestamp,
	`approvedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `condition_reports_id` PRIMARY KEY(`id`),
	CONSTRAINT `condition_reports_reportNumber_unique` UNIQUE(`reportNumber`)
);
--> statement-breakpoint
CREATE TABLE `defect_types` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`category` varchar(100),
	`description` text,
	`severity` enum('lieve','moderato','grave','critico') DEFAULT 'moderato',
	`applicableMaterials` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `defect_types_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `lots` (
	`id` int AUTO_INCREMENT NOT NULL,
	`lotNumber` varchar(100) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`totalItems` int DEFAULT 0,
	`status` enum('attivo','completato','archiviato') DEFAULT 'attivo',
	`createdById` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `lots_id` PRIMARY KEY(`id`),
	CONSTRAINT `lots_lotNumber_unique` UNIQUE(`lotNumber`)
);
--> statement-breakpoint
CREATE TABLE `materials` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`category` varchar(100),
	`description` text,
	`commonDefects` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `materials_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('difetto_grave','approvazione_richiesta','report_approvato','report_rifiutato','scadenza_verifica','sistema') NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`relatedReportId` int,
	`relatedObjectId` int,
	`read` boolean DEFAULT false,
	`readAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `objects` (
	`id` int AUTO_INCREMENT NOT NULL,
	`accessNumber` varchar(100) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`materialId` int,
	`lotId` int,
	`dimensions` json,
	`weight` varchar(50),
	`origin` varchar(255),
	`acquisitionDate` timestamp,
	`currentLocation` varchar(255),
	`status` enum('in_magazzino','in_prestito','in_restauro','in_transito') DEFAULT 'in_magazzino',
	`metadata` json,
	`createdById` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `objects_id` PRIMARY KEY(`id`),
	CONSTRAINT `objects_accessNumber_unique` UNIQUE(`accessNumber`)
);
--> statement-breakpoint
CREATE TABLE `report_defects` (
	`id` int AUTO_INCREMENT NOT NULL,
	`reportId` int NOT NULL,
	`photoId` int,
	`defectTypeId` int,
	`customDefectName` varchar(255),
	`severity` enum('lieve','moderato','grave','critico') DEFAULT 'moderato',
	`location` varchar(255),
	`description` text,
	`aiGenerated` boolean DEFAULT false,
	`aiConfidence` int,
	`aiRawResponse` json,
	`recommendations` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `report_defects_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `report_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`reportId` int NOT NULL,
	`action` enum('creato','modificato','foto_aggiunta','difetto_aggiunto','firmato','approvato','rifiutato') NOT NULL,
	`description` text,
	`previousData` json,
	`newData` json,
	`userId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `report_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `report_photos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`reportId` int NOT NULL,
	`originalUrl` text NOT NULL,
	`annotatedUrl` text,
	`thumbnailUrl` text,
	`fileKey` varchar(500) NOT NULL,
	`fileName` varchar(255),
	`mimeType` varchar(100),
	`fileSize` int,
	`annotations` json,
	`caption` text,
	`sortOrder` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `report_photos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `scheduled_verifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`objectId` int NOT NULL,
	`scheduledDate` timestamp NOT NULL,
	`verificationType` varchar(100),
	`notes` text,
	`completed` boolean DEFAULT false,
	`completedReportId` int,
	`assignedToId` int,
	`createdById` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `scheduled_verifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','magazziniere','supervisore') NOT NULL DEFAULT 'user';
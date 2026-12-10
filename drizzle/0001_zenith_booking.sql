CREATE TABLE `bookings` (
	`id` text PRIMARY KEY NOT NULL,
	`reference` text NOT NULL,
	`serviceId` text NOT NULL,
	`sessionId` text,
	`startsAt` integer,
	`partySize` integer DEFAULT 1 NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text NOT NULL,
	`address` text,
	`notes` text,
	`answers` text,
	`status` text NOT NULL,
	`amountCents` integer,
	`paymentStatus` text DEFAULT 'unpaid' NOT NULL,
	`paymentProvider` text,
	`paymentRef` text,
	`adminNotes` text,
	`userId` text,
	`createdAt` integer DEFAULT (strftime('%s', 'now')) NOT NULL,
	`updatedAt` integer DEFAULT (strftime('%s', 'now')) NOT NULL,
	FOREIGN KEY (`serviceId`) REFERENCES `services`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`sessionId`) REFERENCES `sessions`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `bookings_reference_unique` ON `bookings` (`reference`);--> statement-breakpoint
CREATE INDEX `bookings_session_idx` ON `bookings` (`sessionId`);--> statement-breakpoint
CREATE INDEX `bookings_service_idx` ON `bookings` (`serviceId`);--> statement-breakpoint
CREATE TABLE `inquiries` (
	`id` text PRIMARY KEY NOT NULL,
	`type` text NOT NULL,
	`packageName` text,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text,
	`preferredDate` text,
	`guestCount` integer,
	`theme` text,
	`message` text,
	`status` text DEFAULT 'new' NOT NULL,
	`adminNotes` text,
	`createdAt` integer DEFAULT (strftime('%s', 'now')) NOT NULL,
	`updatedAt` integer DEFAULT (strftime('%s', 'now')) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `media` (
	`id` text PRIMARY KEY NOT NULL,
	`contentType` text NOT NULL,
	`data` blob NOT NULL,
	`byteSize` integer NOT NULL,
	`uploadedBy` text,
	`createdAt` integer DEFAULT (strftime('%s', 'now')) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `schedules` (
	`id` text PRIMARY KEY NOT NULL,
	`serviceId` text NOT NULL,
	`daysOfWeek` text NOT NULL,
	`startTime` text NOT NULL,
	`capacity` integer,
	`startsOn` text,
	`endsOn` text,
	`active` integer DEFAULT true NOT NULL,
	`createdAt` integer DEFAULT (strftime('%s', 'now')) NOT NULL,
	FOREIGN KEY (`serviceId`) REFERENCES `services`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `services` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`category` text NOT NULL,
	`summary` text,
	`description` text DEFAULT '' NOT NULL,
	`priceCents` integer,
	`priceLabel` text,
	`priceUnit` text DEFAULT 'person' NOT NULL,
	`durationMinutes` integer DEFAULT 60 NOT NULL,
	`capacity` integer DEFAULT 18 NOT NULL,
	`maxPartySize` integer DEFAULT 6 NOT NULL,
	`bookingMode` text DEFAULT 'scheduled' NOT NULL,
	`locationType` text DEFAULT 'studio' NOT NULL,
	`imageUrl` text,
	`active` integer DEFAULT true NOT NULL,
	`sortOrder` integer DEFAULT 0 NOT NULL,
	`createdAt` integer DEFAULT (strftime('%s', 'now')) NOT NULL,
	`updatedAt` integer DEFAULT (strftime('%s', 'now')) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `services_slug_unique` ON `services` (`slug`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`serviceId` text NOT NULL,
	`startsAt` integer NOT NULL,
	`capacity` integer,
	`status` text DEFAULT 'scheduled' NOT NULL,
	`note` text,
	`createdAt` integer DEFAULT (strftime('%s', 'now')) NOT NULL,
	FOREIGN KEY (`serviceId`) REFERENCES `services`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sessions_service_start_idx` ON `sessions` (`serviceId`,`startsAt`);
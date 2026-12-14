CREATE TABLE `bake_classes` (
	`id` varchar(128) NOT NULL,
	`title` varchar(255) NOT NULL,
	`subtitle` text,
	`tags` text NOT NULL,
	`description` text NOT NULL,
	`duration` varchar(128) NOT NULL,
	`age` varchar(128) NOT NULL,
	`price` varchar(128) NOT NULL,
	`images` text NOT NULL,
	`badge` varchar(16),
	`sortOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bake_classes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `bake_site_content` (
	`id` int NOT NULL,
	`data` text NOT NULL,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bake_site_content_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` varchar(16) NOT NULL DEFAULT 'user';
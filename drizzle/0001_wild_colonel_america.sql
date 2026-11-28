CREATE TABLE `click_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`link_id` integer NOT NULL,
	`occurred_at` integer NOT NULL,
	`referrer_host` text,
	FOREIGN KEY (`link_id`) REFERENCES `links`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `click_events_link_time_idx` ON `click_events` (`link_id`,`occurred_at`);--> statement-breakpoint
ALTER TABLE `links` ADD `owner_id` text;--> statement-breakpoint
CREATE INDEX `links_owner_id_idx` ON `links` (`owner_id`);
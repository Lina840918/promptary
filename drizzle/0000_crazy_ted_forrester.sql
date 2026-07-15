CREATE TABLE `custom_prompts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`category` text NOT NULL,
	`purpose` text NOT NULL,
	`description` text NOT NULL,
	`prompt` text NOT NULL,
	`tags` text NOT NULL,
	`created_at` text NOT NULL
);

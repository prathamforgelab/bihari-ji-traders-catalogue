CREATE TABLE `admin_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`token_hash` text NOT NULL,
	`expires_at` text NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	`user_agent` text,
	`ip_address` text,
	FOREIGN KEY (`user_id`) REFERENCES `admin_users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_sessions_token_hash_unique` ON `admin_sessions` (`token_hash`);--> statement-breakpoint
CREATE INDEX `idx_sessions_user` ON `admin_sessions` (`user_id`);--> statement-breakpoint
CREATE TABLE `admin_users` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`name` text DEFAULT 'Store Owner' NOT NULL,
	`password_hash` text,
	`password_salt` text,
	`google_sub` text,
	`role` text DEFAULT 'owner' NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	`updated_at` text DEFAULT (datetime('now')) NOT NULL,
	`last_login_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_users_email_unique` ON `admin_users` (`email`);--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`actor_email` text NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`action` text NOT NULL,
	`field_changed` text,
	`previous_value` text,
	`new_value` text,
	`note` text,
	`created_at` text DEFAULT (datetime('now')) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_audit_entity` ON `audit_logs` (`entity_type`,`entity_id`);--> statement-breakpoint
CREATE INDEX `idx_audit_created` ON `audit_logs` (`created_at`);--> statement-breakpoint
CREATE TABLE `categories` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`image_url` text,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`is_visible` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	`updated_at` text DEFAULT (datetime('now')) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `categories_slug_unique` ON `categories` (`slug`);--> statement-breakpoint
CREATE TABLE `import_runs` (
	`id` text PRIMARY KEY NOT NULL,
	`source_name` text NOT NULL,
	`source_url` text NOT NULL,
	`total_scanned` integer DEFAULT 0 NOT NULL,
	`inserted_count` integer DEFAULT 0 NOT NULL,
	`updated_count` integer DEFAULT 0 NOT NULL,
	`flagged_count` integer DEFAULT 0 NOT NULL,
	`summary_json` text DEFAULT '{}' NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `password_reset_tokens` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`token_hash` text NOT NULL,
	`expires_at` text NOT NULL,
	`used_at` text,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `admin_users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `password_reset_tokens_token_hash_unique` ON `password_reset_tokens` (`token_hash`);--> statement-breakpoint
CREATE TABLE `product_images` (
	`id` text PRIMARY KEY NOT NULL,
	`product_id` text NOT NULL,
	`url` text NOT NULL,
	`storage_key` text NOT NULL,
	`alt` text NOT NULL,
	`role` text DEFAULT 'primary' NOT NULL,
	`exact_model_match` integer DEFAULT true NOT NULL,
	`source_url` text,
	`rights_basis` text NOT NULL,
	`verified_at` text,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`width` integer,
	`height` integer,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_images_product` ON `product_images` (`product_id`);--> statement-breakpoint
CREATE TABLE `product_manuals` (
	`id` text PRIMARY KEY NOT NULL,
	`product_id` text NOT NULL,
	`title` text NOT NULL,
	`url` text NOT NULL,
	`model_scope` text,
	`is_supplementary_note` integer DEFAULT false NOT NULL,
	`language` text DEFAULT 'English' NOT NULL,
	`source_url` text,
	`verified_at` text,
	`is_link_verified` integer DEFAULT true NOT NULL,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_manuals_product` ON `product_manuals` (`product_id`);--> statement-breakpoint
CREATE TABLE `product_specs` (
	`id` text PRIMARY KEY NOT NULL,
	`product_id` text NOT NULL,
	`label` text NOT NULL,
	`value` text NOT NULL,
	`unit` text,
	`source_url` text,
	`verified_at` text,
	`entry_origin` text DEFAULT 'official_source' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_specs_product` ON `product_specs` (`product_id`);--> statement-breakpoint
CREATE TABLE `products` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`source_name` text NOT NULL,
	`display_name` text NOT NULL,
	`brand` text NOT NULL,
	`model_code` text NOT NULL,
	`category_id` text NOT NULL,
	`subcategory_id` text,
	`tags_json` text DEFAULT '[]' NOT NULL,
	`product_type` text,
	`capacity_value` real,
	`capacity_unit` text,
	`dimensions_json` text DEFAULT '[]' NOT NULL,
	`material` text,
	`finish` text,
	`colour` text,
	`induction_compatible` text DEFAULT 'unknown' NOT NULL,
	`power_watts` integer,
	`burner_count` integer,
	`diameter_cm` real,
	`base_diameter_mm` real,
	`base_thickness_mm` real,
	`net_weight` text,
	`packed_weight` text,
	`carton_dimensions` text,
	`product_dimensions` text,
	`included_items_json` text DEFAULT '[]' NOT NULL,
	`cooking_capacity_guidance` text,
	`suitable_usage` text,
	`features_json` text DEFAULT '[]' NOT NULL,
	`buying_guidance` text,
	`mrp_paise` integer,
	`mrp_status` text DEFAULT 'pending' NOT NULL,
	`mrp_source_url` text,
	`mrp_verified_at` text,
	`warranty_text` text,
	`warranty_duration` text,
	`warranty_scope` text,
	`warranty_source_url` text,
	`warranty_verified_at` text,
	`source_url` text,
	`source_checked_at` text,
	`source_raw_json` text,
	`visibility` text DEFAULT 'draft' NOT NULL,
	`is_featured` integer DEFAULT false NOT NULL,
	`needs_review_reason` text,
	`seo_title` text,
	`seo_description` text,
	`canonical_url` text,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	`updated_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`subcategory_id`) REFERENCES `subcategories`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `products_slug_unique` ON `products` (`slug`);--> statement-breakpoint
CREATE UNIQUE INDEX `idx_products_model_code` ON `products` (`model_code`);--> statement-breakpoint
CREATE INDEX `idx_products_brand` ON `products` (`brand`);--> statement-breakpoint
CREATE INDEX `idx_products_category` ON `products` (`category_id`);--> statement-breakpoint
CREATE INDEX `idx_products_subcategory` ON `products` (`subcategory_id`);--> statement-breakpoint
CREATE INDEX `idx_products_visibility` ON `products` (`visibility`);--> statement-breakpoint
CREATE INDEX `idx_products_mrp_status` ON `products` (`mrp_status`);--> statement-breakpoint
CREATE TABLE `site_settings` (
	`id` text PRIMARY KEY NOT NULL,
	`store_name` text DEFAULT 'Bihari Ji Traders' NOT NULL,
	`location_text` text DEFAULT '69/228, Danakhori, Bhusatoli, Kanpur Nagar, Uttar Pradesh, India' NOT NULL,
	`street_address` text DEFAULT '69/228, Danakhori, Bhusatoli, Kanpur Nagar, Uttar Pradesh, India',
	`public_email` text,
	`whatsapp_number` text DEFAULT '+91 9129897487',
	`call_number` text DEFAULT '+91 9129897487',
	`logo_url` text,
	`announcement_text` text DEFAULT 'Bihari Ji Traders — Official Hawkins, Futura, Miss Mary & Quik Product Catalogue • Kanpur Nagar' NOT NULL,
	`hero_title` text DEFAULT 'Explore the Complete Hawkins Kitchen Range' NOT NULL,
	`hero_subtitle` text DEFAULT 'Browse pressure cookers, cookware, kitchen electricals, gas stoves, glassware, and genuine spare parts with verified specifications, official MRP, and product manuals.' NOT NULL,
	`hero_cta_label` text DEFAULT 'Explore catalogue' NOT NULL,
	`about_summary` text DEFAULT 'Bihari Ji Traders (69/228, Danakhori, Bhusatoli, Kanpur Nagar, Uttar Pradesh) serves household cooks and dealers with the complete product catalogue from Hawkins Cookers Limited.' NOT NULL,
	`business_hours` text DEFAULT '12 PM – 10 PM',
	`updated_at` text DEFAULT (datetime('now')) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `subcategories` (
	`id` text PRIMARY KEY NOT NULL,
	`category_id` text NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`is_visible` integer DEFAULT true NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `subcategories_slug_unique` ON `subcategories` (`slug`);--> statement-breakpoint
CREATE INDEX `idx_subcategories_category` ON `subcategories` (`category_id`);
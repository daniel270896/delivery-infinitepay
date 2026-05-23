ALTER TABLE `orders` ADD `payment_provider` varchar(50);--> statement-breakpoint
ALTER TABLE `orders` ADD `payment_reference` varchar(100);--> statement-breakpoint
ALTER TABLE `orders` ADD `payment_status` varchar(50);
-- Cafe POS: menu, stock and sales tables (run after cafe_pos.sql).
-- Safe to re-run: tables are created only if missing and seed rows are skipped if the SKU exists.

CREATE TABLE IF NOT EXISTS `products` (
  `sku` varchar(10) NOT NULL,
  `name` varchar(60) NOT NULL,
  `category` enum('main','sides','beverages','desserts','bakery') NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `qty` int(10) unsigned NOT NULL DEFAULT 0,
  `image` mediumtext NOT NULL COMMENT 'foods/ path or uploaded JPEG data URL',
  `active` tinyint(1) NOT NULL DEFAULT 1 COMMENT '0 = removed from menu, kept for sales history',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`sku`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `sales` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `cashier` varchar(50) NOT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  `discount` decimal(10,2) NOT NULL,
  `vat` decimal(10,2) NOT NULL,
  `total` decimal(10,2) NOT NULL,
  `method` varchar(40) NOT NULL,
  `paid` decimal(10,2) NOT NULL,
  `change_due` decimal(10,2) NOT NULL,
  `ref` varchar(40) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `sale_items` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `sale_id` int(10) unsigned NOT NULL,
  `sku` varchar(10) NOT NULL,
  `name` varchar(60) NOT NULL,
  `qty` int(10) unsigned NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `discounted` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `sale_id` (`sale_id`),
  CONSTRAINT `sale_items_sale` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT IGNORE INTO `products` (`sku`, `name`, `category`, `price`, `qty`, `image`) VALUES
('SKU001', 'Burger', 'main', 99.00, 30, 'foods/burger.jpeg'),
('SKU002', 'Fries', 'sides', 59.00, 30, 'foods/fries.jpeg'),
('SKU003', 'Coffee', 'beverages', 75.00, 30, 'foods/coffee.jpeg'),
('SKU004', 'Pizza', 'main', 150.00, 30, 'foods/pizza.jpeg'),
('SKU005', 'Pasta', 'main', 120.00, 30, 'foods/pasta.jpeg'),
('SKU006', 'Ice Cream', 'desserts', 50.00, 30, 'foods/ice_cream.jpeg'),
('SKU007', 'Chicken Sandwich', 'main', 85.00, 30, 'foods/chickensandwich.jpeg'),
('SKU008', 'Soda', 'beverages', 30.00, 30, 'foods/soda.jpeg'),
('SKU009', 'Taco', 'main', 60.00, 30, 'foods/taco.jpeg'),
('SKU010', 'Salad', 'sides', 70.00, 30, 'foods/salad.jpeg'),
('SKU011', 'Milkshake', 'beverages', 80.00, 30, 'foods/milkshake.jpeg'),
('SKU012', 'Donut', 'desserts', 40.00, 30, 'foods/donut.jpeg'),
('SKU013', 'Croissant', 'bakery', 55.00, 30, 'foods/croissant.jpeg'),
('SKU014', 'Muffin', 'bakery', 45.00, 30, 'foods/muffin.jpeg'),
('SKU015', 'Pancakes', 'desserts', 70.00, 30, 'foods/pancakes.jpeg'),
('SKU016', 'Smoothie', 'beverages', 65.00, 30, 'foods/smoothie.jpeg'),
('SKU017', 'Wrap', 'main', 90.00, 30, 'foods/wrap.jpeg'),
('SKU018', 'Bagel', 'bakery', 50.00, 30, 'foods/bagel.jpeg'),
('SKU019', 'Hot Dog', 'main', 55.00, 30, 'foods/hotdog.jpeg'),
('SKU020', 'Nachos', 'sides', 75.00, 30, 'foods/nachos.jpeg'),
('SKU021', 'Cappuccino', 'beverages', 90.00, 40, 'foods/cappuccino.jpg'),
('SKU022', 'Iced Latte', 'beverages', 95.00, 40, 'foods/iced_latte.jpg'),
('SKU023', 'Matcha Latte', 'beverages', 110.00, 25, 'foods/matcha_latte.jpg'),
('SKU024', 'Hot Chocolate', 'beverages', 80.00, 25, 'foods/hot_chocolate.jpg'),
('SKU025', 'Iced Tea', 'beverages', 45.00, 40, 'foods/iced_tea.jpg'),
('SKU026', 'Orange Juice', 'beverages', 70.00, 20, 'foods/orange_juice.jpg'),
('SKU027', 'Bottled Water', 'beverages', 25.00, 60, 'foods/bottled_water.jpg'),
('SKU028', 'Chicken Rice Bowl', 'main', 140.00, 20, 'foods/chicken_rice_bowl.jpg'),
('SKU029', 'Tapsilog', 'main', 150.00, 20, 'foods/tapsilog.jpg'),
('SKU030', 'Club Sandwich', 'main', 120.00, 20, 'foods/club_sandwich.jpg'),
('SKU031', 'Grilled Cheese', 'main', 75.00, 20, 'foods/grilled_cheese.jpg'),
('SKU032', 'Onion Rings', 'sides', 65.00, 25, 'foods/onion_rings.jpg'),
('SKU033', 'Mozzarella Sticks', 'sides', 85.00, 25, 'foods/mozzarella_sticks.jpg'),
('SKU034', 'Garlic Bread', 'sides', 50.00, 25, 'foods/garlic_bread.jpg'),
('SKU035', 'Cheesecake', 'desserts', 95.00, 15, 'foods/cheesecake.jpg'),
('SKU036', 'Brownie', 'desserts', 60.00, 20, 'foods/brownie.jpg'),
('SKU037', 'Waffles', 'desserts', 85.00, 15, 'foods/waffles.jpg'),
('SKU038', 'Cinnamon Roll', 'bakery', 65.00, 20, 'foods/cinnamon_roll.jpg'),
('SKU039', 'Ensaymada', 'bakery', 45.00, 20, 'foods/ensaymada.jpg'),
('SKU040', 'Pandesal (6 pcs)', 'bakery', 30.00, 30, 'foods/pandesal.jpg'),
('SKU041', 'Banana Bread', 'bakery', 55.00, 20, 'foods/banana_bread.jpg');

# Cafe POS

PHP + MariaDB cafe point-of-sale. Users, menu, stock and sales are stored in MySQL; the dashboards talk to `api.php`.

## Layout
- `login.html`, `signup.html` + `auth.js` – sign-in / staff signup (posts to `login.php` / `signup.php`; `logout.php` ends the session)
- `api.php` – JSON API (menu, sales, stock/price/photo edits, today's summary); requires a signed-in session, edits are manager-only
- `pos.php` – server-side order rules (totals in centavos, cart and photo validation); `db.php` – shared PDO connection
- `cashier_dashboard.*` – register: tap-to-add menu, order panel (qty, Senior/PWD 20%), cash/e-wallet/card checkout, printable receipt
- `manager_dashboard.*` – inventory: today's sales, stock/price edits, restock, add/remove items, low-stock filter
- `common.js` – API helper, live totals preview (the server recalculates on sale), toasts, modal
- `styles.css` – single shared stylesheet (motion from transitions.dev modal/toast snippets)
- `foods/` – product photos for all 41 items (credits/licenses in `foods/CREDITS.md`); manager-added items require a photo upload
- `logo.svg` – app logo and favicon
- `database/cafe_pos.sql` – users table + seed accounts
- `database/002_products_sales.sql` – `products`, `sales`, `sale_items` tables + the 41-item menu (safe to re-run)
- `tests/totals.test.js` – `node tests/totals.test.js`; `tests/pos_test.php` – `C:\xampp\php\php.exe tests/pos_test.php`
- `legacy/` – unused PHP dashboard prototypes

Every sale is checked on the server inside a transaction: prices come from the database, stock is locked and deducted, and the order is rejected if anything ran out. Removing a menu item hides it but keeps its sales history.

## Run (XAMPP, C:\xampp)
1. Link project into htdocs (once):
   `New-Item -ItemType Junction -Path C:\xampp\htdocs\cafepos -Target "<this folder>"`
2. Start Apache + MySQL (XAMPP Control Panel).
3. Import DB (once):
   `C:\xampp\mysql\bin\mysql.exe -uroot -e "CREATE DATABASE IF NOT EXISTS cafe_pos"`
   `cmd /c "C:\xampp\mysql\bin\mysql.exe -uroot cafe_pos < database\cafe_pos.sql"`
   `cmd /c "C:\xampp\mysql\bin\mysql.exe -uroot cafe_pos < database\002_products_sales.sql"`
4. Open http://localhost/cafepos/login.html

Seed logins: `Manager` / `Manager123!`, `Cashier` / `Cashier123!` (plaintext in DB — demo only).

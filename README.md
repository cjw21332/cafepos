# Cafe POS

PHP + MariaDB cafe point-of-sale (login/signup backed by DB; cashier and manager dashboards run client-side).

## Layout
- `login.html`, `signup.html` + `auth.js` – sign-in / staff signup (posts to `login.php` / `signup.php`)
- `cashier_dashboard.*` – register: tap-to-add menu, order panel (qty, Senior/PWD 20%), cash/e-wallet/card checkout, printable receipt
- `manager_dashboard.*` – inventory: today's sales, stock/price edits, restock, add/remove items, low-stock filter
- `common.js` – shared 41-item catalog, totals math (20% discount then 12% VAT), toasts, modal
- `styles.css` – single shared stylesheet (motion from transitions.dev modal/toast snippets)
- `foods/` – product photos for all 41 items (credits/licenses in `foods/CREDITS.md`); manager-added items require a photo upload
- `logo.svg` – app logo and favicon
- `database/cafe_pos.sql` – users table + seed accounts
- `tests/totals.test.js` – `node tests/totals.test.js`
- `legacy/` – unused PHP dashboard prototypes

Menu, stock and sales are stored in the browser's localStorage (shared between the cashier and manager tabs on the same browser). "Reset menu" on the manager page restores defaults.

## Run (XAMPP, C:\xampp)
1. Link project into htdocs (once):
   `New-Item -ItemType Junction -Path C:\xampp\htdocs\cafepos -Target "<this folder>"`
2. Start Apache + MySQL (XAMPP Control Panel).
3. Import DB (once):
   `C:\xampp\mysql\bin\mysql.exe -uroot -e "CREATE DATABASE IF NOT EXISTS cafe_pos"`
   `cmd /c "C:\xampp\mysql\bin\mysql.exe -uroot cafe_pos < database\cafe_pos.sql"`
4. Open http://localhost/cafepos/login.html

Seed logins: `Manager` / `Manager123!`, `Cashier` / `Cashier123!` (plaintext in DB — demo only).

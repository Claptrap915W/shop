# NOVA shop

Django 5.2 + DRF API (`:8000`) and a Vite React storefront (`:5173`).

## Branches

- `main`: shop application, without the practice routes or learning projects.
- `learning`: shop application plus `library_demo/`, `trytry.py`, the React `/practice`
  page, and the `/api/v1/practice/product/` and `/api/v1/practice/echo/` endpoints.

Use `git switch learning` for exercises and `git switch main` for the shop.
Commit your current work before switching branches. Local environment files are
not versioned; the storefront's `frontend/.env` should contain
`VITE_API_URL=http://127.0.0.1:8000/api/v1`.

The `library_demo/` exercise is preserved as learning material. Its `shelf/`
application currently has no source files, so that separate project's Django
check fails with `ModuleNotFoundError: No module named 'shelf.urls'`.

## Interview demo (use this)

Show the **React storefront only**. Do not open Django template pages (`/`, `/products/`, `/carts/`, `/orders/checkout/`). Those templates are a leftover theme and are out of date with the API.

```bash
# terminal 1 — API
python manage.py runserver 127.0.0.1:8000

# terminal 2 — storefront
cd frontend
cp .env.example .env   # first time only
npm install
npm run dev
```

Open **http://127.0.0.1:5173**. If that port is already taken, Vite may be on **5174** — use the URL `npm run dev` prints. `config/settings.py` trusts both origins.

Walkthrough:

1. Register (or log in). The navbar should show **Orders** and **Logout**.
2. Shop → pick a colour and size → **Add to cart**. The cart badge should change.
3. `/cart` — change quantity or remove a line.
4. `/checkout` — fill shipping + card. Do **not** use a card whose last four digits are `0002` (that path is a simulated decline and creates no order).
5. After pay, you should see `order_no`, snapshot line items, and the card last four.
6. `/orders` lists **your** orders only.

If you open `/checkout` while logged out, you are sent to `/login?next=/checkout`.

Staff order tools stay at `/staff/orders` and are not in the customer nav.

## API notes

- Prefix: `/api/v1/`
- Auth: session + CSRF cookie. Profile is `GET /api/v1/profile/` (not `/me/`).
- Register: `POST /api/v1/auth/register/` with `username`, `email`, `password1`, `password2`.

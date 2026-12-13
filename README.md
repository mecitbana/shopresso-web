# shopresso.com

Static website for Shopresso® Coffee House.

- Edit texts and photos in the admin panel → **Website**. The page reads them from `https://shopresso-backend-production.up.railway.app/api/site` and falls back to `content.json`.
- Design changes: edit `src.html`, then run `python3 build.py` (inlines the logo SVGs into `index.html`).

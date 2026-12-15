# FreeQR

A static QR code generator. Text, URLs and optional logos stay in the browser. Each 1200 × 1200 PNG encodes its content directly, so there is no redirect service or expiration date.

## Local development

Use Bun 1.3 or newer.

- `bun install --frozen-lockfile` installs dependencies.
- `bun run dev` opens a development server.
- `bun run lint` checks the JavaScript.
- `bun run build` bundles the HTML, CSS and JavaScript into `dist/`.
- `bun run preview` serves the built page locally.

Test a download with a scanner before printing, especially when adding a logo. A linked page must remain available at the encoded URL.

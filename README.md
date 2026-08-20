# AquaWash Kensington website

The marketing and booking website for [aquawashservices.com.au](https://aquawashservices.com.au).

The site is built with TanStack Start, React, TypeScript, and Tailwind CSS. It provides a responsive service guide, a quote-request calculator, a two-step booking form, Google Places address autocomplete, and Resend booking-email notifications.

## Business profile

- **Business:** AquaWash Kensington
- **Tagline:** Fresh. Reliable. Professional.
- **Address:** 194 Bellair St, Kensington VIC 3031
- **Phone:** 0424 110 331
- **Email:** admin@aquawashservices.com.au
- **Website:** https://aquawashservices.com.au
- **Hours:** Monday–Saturday 8:00 am–6:00 pm; Sunday closes at 4:00 pm

Service prices, service areas, turnaround times, policy pages, and customer testimonials are intentionally marked as pending confirmation. Update those items before launch.

## Local development

Prerequisites: Node.js 22+ and npm.

```bash
git clone https://github.com/phanvinh0526/aquawash_laundry_web.git
cd aquawash_laundry_web
cp .env.example .env
npm ci
npm run dev
```

Open http://localhost:3000.

## Environment variables

| Variable              | Required                | Purpose                             |
| --------------------- | ----------------------- | ----------------------------------- |
| `RESEND_API_KEY`      | Yes, for booking emails | Resend API credential               |
| `GOOGLE_MAPS_API_KEY` | Yes, for autocomplete   | Google Places API credential        |
| `FROM_EMAIL`          | Recommended             | Verified Resend sender              |
| `ADMIN_EMAIL`         | Recommended             | Booking-notification inbox          |
| `PORT`                | Optional                | Local/server port; defaults to 3000 |

## Commands

```bash
npm run dev
npm run lint
npm run build
npm run preview
npm run format
```

## Deployment

Two VPS deployment paths are included:

- **Docker:** `docker-compose.yml`, placed behind Nginx Proxy Manager.
- **Native Node/systemd/nginx:** see [deploy-vps-no-docker/README.md](deploy-vps-no-docker/README.md).

Configure both `aquawashservices.com.au` and `www.aquawashservices.com.au` to reach the VPS before requesting TLS. Do not expose Resend or Google API keys in source control.

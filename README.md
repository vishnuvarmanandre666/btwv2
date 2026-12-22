# BeyondTheWeb v2 (cinematic 3D)

```bash
npm install
npm run dev     # http://localhost:3000
```

Before going live, copy `.env.example` to `.env.local` and set the real WhatsApp number.

- Service text: `src/lib/services.ts`
- 3D shapes (one per section): `src/components/shapes.ts`
- Page layout: `src/app/page.tsx` (`data-shape`, `data-x`, `data-dim` control the 3D scene)

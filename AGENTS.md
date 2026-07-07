# Iran Ofogh — OpenCode Guide

## Commands
```bash
npm run dev          # dev server on :3000
npm run build        # prebuild → next build → next-copy.mjs
npm run start        # node .next/standalone/server.js
npm run test:ci      # vitest run (~60 tests)
npm run test:e2e     # playwright test
npm run test:e2e:headed # playwright test --headed
npm run test:e2e:report  # open playwright html report
npm run lint         # eslint .
npm run db:push      # prisma db push (MySQL via env DATABASE_URL)
npm run db:generate  # prisma generate (also runs as prebuild)
```

## Search Button Visibility
- دکمه جستجو در هدر (`site-header.tsx:237`) فقط با کلاس `lg:hidden` کنترل می‌شود.
- در دسکتاپ (`lg` و بزرگتر) دیده نمی‌شود، در موبایل و تبلت نمایش داده می‌شود.
- باز شدن جستجو با دکمه موبایل و کلید `/` مدیریت می‌شود.

## Testing
- واحد: Vitest + RTL (jsdom)
- سرتاسری: Playwright (فایل‌ها در `tests/e2e/`)
- قبل از اجرای E2E: `npx playwright install --with-deps`

[English](README.md) | [O'zbekcha](README.uz.md) | [Русский](README.ru.md)

# Intizom: Qurilishi

**Система терпения, порядка и ежедневного роста** — современное, мультиязычное (`UZ | RU | EN`), offline-first **Progressive Web App (PWA)** для развития личной дисциплины с аналитикой в стиле торговых графиков, механизмом восстановления **Qazo**, необязательными напоминаниями с мягким звуком, синхронизацией **Supabase** между устройствами и кинематографичным **3D-садом тюльпанов на Three.js**.

> **© 2026 Siddiq Karimov — All Rights Reserved.** Подробнее: [LICENSE](./LICENSE).  
> **Онлайн-приложение:** [intizom-qurilishi.vercel.app](https://intizom-qurilishi.vercel.app/) · **[Инструкция по установке на ПК и телефон (PWA)](INSTALL.ru.md)**

---

## Возможности

- **Кинематографичный тёмный минимализм ("Sabr")** — глубокий обсидиановый фон (`#050505`), тёплые amber/crimson/rose акценты, glassmorphism карточки и адаптивный интерфейс для desktop и мобильных PWA.
- **Мультиязычность (`UZ | RU | EN`)** — мгновенное переключение всего интерфейса и цитат в шапке и в разделе Настроек (язык по умолчанию: узбекский).
- **Ежедневные привычки и строгий движок дисциплины**
  - Полный CRUD задач (создание, редактирование, удаление), дневная цель и индивидуальное время напоминания.
  - Ежедневные статусы: **Green (`+1`)**, **Yellow (`0`)**, **Red (`−1`)**.
  - Автоматический механизм конвертации **`2 Yellows = 1 Red`** для каждой задачи.
  - **Режим Qazo (восстановление долга)** активируется после **2 последовательных эффективных Red** (прямых или полученных из жёлтых) и требует восполнить 1 или 2 пропущенные сессии.
- **Торговая аналитика**
  - Общий индекс дисциплины и личные графики роста по каждой задаче (**Recharts**).
  - Переключение между режимами **Area/Line** и **OHLC Candlestick** за `7D / 14D / 30D / 90D`.
- **3D-сад тюльпанов и 10-дневный цикл цветения**
  - Процедурный тюльпан на **Three.js** с прожилками на лепестках, amber-rose контровым светом, парящими частицами и интерактивным вращением/зумом.
  - **1 полный тюльпан расцветает каждые 10 дисциплинированных дней** (расцветшие тюльпаны остаются в саду при начале нового цикла).
  - Неповторяющийся пул цитат **Shuffle Bag** (`green`, `yellow`, `red`) — открывается только по кнопке или при прямом взаимодействии с 3D-тюльпаном.
- **Необязательные напоминания и звук**
  - Браузерный `Notification` API (выключен по умолчанию) с защитой от повторов (`lastSent` раз в день).
  - Мягкий двухнотный **Web Audio API chime** (без внешних MP3-файлов) и **in-app toast fallback**, чтобы напоминания были видны даже при включённом Do Not Disturb.
- **Offline-first + Supabase Auth и Cloud Sync**
  - Работает на 100% локально через `localStorage` без интернета или без ключей окружения.
  - Опциональная облачная синхронизация **Supabase** (Email/Password Auth, PostgreSQL + RLS, ручной **Sync Now**, однократная загрузка локальных данных в облако).
- **Резервное копирование JSON и PWA**
  - В разделе **Настройки**: JSON Export / Import, загрузка Demo Data и сброс с `0` (с модалками подтверждения).
  - Готово к установке на Desktop, Android и iOS (`manifest.json`, `sw.js`, `vercel.json`).

---

## Технологии (Tech Stack)

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4
- **Charts:** Recharts (Area и кастомный OHLC Candlestick рендерер)
- **3D:** Three.js
- **Icons:** Lucide React
- **Backend / Sync (опционально):** Supabase (`@supabase/supabase-js`, PostgreSQL + Auth + RLS)
- **Hosting:** Vercel (SPA fallback и заголовки кэша Service Worker через `vercel.json`)

---

## Локальный запуск

1. **Установите зависимости:**
   ```bash
   npm install
   ```

2. **Настройте переменные окружения (для локального режима необязательно):**
   Скопируйте `.env.example` в `.env.local` и заполните ключи вашего проекта Supabase:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
   VITE_STORAGE_DRIVER=local
   ```
   - `VITE_STORAGE_DRIVER=local` — чистый офлайн-режим на `localStorage`.
   - `VITE_STORAGE_DRIVER=supabase` — облачная синхронизация между устройствами после входа.

3. **Запустите dev-сервер:**
   ```bash
   npm run dev
   ```

4. **Сборка для production:**
   ```bash
   npm run build
   npm run preview
   ```

---

## Настройка базы данных Supabase

1. Создайте бесплатный проект на [Supabase](https://supabase.com/).
2. Откройте **SQL Editor → New Query**.
3. Вставьте и выполните полный скрипт из [`supabase/schema.sql`](./supabase/schema.sql):
   - Создаёт таблицы `public.tasks`, `public.task_logs` и `public.user_settings` с внешним ключом `user_id` и автоматическим триггером `updated_at`.
   - Включает **Row Level Security (RLS)** на всех таблицах с политиками `auth.uid() = user_id`.
   - *(Если обновляете существующую базу Phase 2, выполните [`supabase/migration_phase3a_reminders.sql`](./supabase/migration_phase3a_reminders.sql).)*
4. В разделе **Authentication → Providers** включите провайдер **Email**.
5. Добавьте Project URL и Publishable Key в `.env.local` (никогда не коммитьте `.env.local`!).

---

## Деплой на Vercel

1. Запушьте этот репозиторий на GitHub (убедитесь, что `.env.local` игнорируется и не загружен).
2. Импортируйте репозиторий в [Vercel](https://vercel.com/).
3. Framework preset: **Vite** (build command: `npm run build`, output directory: `dist`).
4. В **Project Settings → Environment Variables** добавьте:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_STORAGE_DRIVER` (`supabase` или `local`)
5. Нажмите **Deploy**. `vercel.json` автоматически настроит SPA routing (`/(.*)` → `/index.html`) и обновление `/sw.js`.

---

## Структура проекта

```text
├── public/
│   ├── icons/                # App icons (any + maskable SVG)
│   ├── manifest.json         # PWA manifest
│   └── sw.js                 # Service Worker (offline cache + notification click)
├── src/
│   ├── components/           # UI, TradingChart, TulipGarden, Modals, SettingsView
│   ├── data/quotes.ts        # Localized Shuffle Bag quote pool (uz/ru/en)
│   ├── engine/               # Discipline rules, Qazo logic, 10-day tulip cycle
│   ├── hooks/                # useShuffleBag non-repeating quote hook
│   ├── i18n/translations.ts  # Full uz / ru / en dictionary
│   ├── lib/supabase.ts       # Safe singleton Supabase client initializer
│   ├── services/
│   │   ├── notifications.ts  # Browser Notification API + Web Audio chime
│   │   └── storage.ts        # LocalStorage + Supabase repositories
│   ├── types/                # TypeScript domain models
│   └── utils/date.ts         # Calendar date helpers
├── supabase/
│   ├── schema.sql            # Full PostgreSQL schema + RLS policies
│   └── migration_phase3a_reminders.sql
├── .env.example              # Safe template (no real keys)
├── LICENSE                   # All Rights Reserved — © 2026 Siddiq Karimov
└── vercel.json               # SPA fallback & SW cache headers
```

---

## Лицензия

All Rights Reserved — © 2026 **Siddiq Karimov**. Подробнее: [`LICENSE`](./LICENSE).

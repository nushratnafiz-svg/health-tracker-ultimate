
# Health Tracer Ultimate — Build Plan

A responsive PWA (works great on phone, tablet, laptop, desktop) styled like the uploaded logo: dark glassmorphism with blue→green neon gradients. Backed by Lovable Cloud (accounts + sync) and Lovable AI (coach + insights). Sensor-heavy native features are simulated/estimated using browser APIs where possible; everything else uses elegant manual logging + AI suggestions.

## Honest scope note
Lovable builds **web apps**, not native iOS/Android. Real smartwatch / Health Connect / Apple Health / barcode-scan / app-blocking / SOS-call APIs require a native wrapper. I'll architect the app cleanly so it can later be packaged with Capacitor, and use browser equivalents now:
- Geolocation API → distance, altitude (where supported), Qibla direction
- DeviceMotion / DeviceOrientation → step estimation, compass
- Notifications API → reminders (foreground)
- Camera (getUserMedia) → food photo capture (AI recognition via Lovable AI vision)
- Web Speech API → AI voice assistant (EN + Bangla TTS where the browser supports it)

Hardware-only items (real HR/SpO2, true sleep stages, blocking other apps, automatic crash detection that places phone calls) will be shown as **manual-entry + simulated demo** with a clear "Connect device" placeholder.

---

## Design system
- Theme: dark default + light toggle, glassmorphism cards, neon gradient (`#1E88FF → #22D3A4`) matching logo
- Fonts: Space Grotesk (display) + Inter (body)
- Motion: Framer Motion for page/widget transitions, progress-ring animations
- Fully responsive grid: 1-col mobile, 2-col tablet, 3–4-col desktop dashboard
- Components: shadcn/ui + custom GlassCard, GradientButton, ProgressRing, Sparkline
- Logo: import uploaded image as app asset, used in splash, sidebar, PWA icon

## App shell & navigation
- TanStack Start routes:
  - `/` landing (marketing + features + CTA to sign up)
  - `/auth` (email/password + Google)
  - `/_authenticated/dashboard` — customizable widget grid
  - `/_authenticated/health` — steps, HR, SpO2, weight, BMI, BP, body comp
  - `/_authenticated/nutrition` — calorie/macro calc, meal log, water, AI food scanner
  - `/_authenticated/sleep` — log + analysis + score
  - `/_authenticated/islamic` — prayers, Qibla, Tasbih, Hijri calendar, Ramadan/fasting
  - `/_authenticated/study` — Pomodoro, focus sounds, analytics
  - `/_authenticated/mind` — mood, journal, gratitude, breathing, meditation, "calm down" mode
  - `/_authenticated/goals` — goals, habits, streaks, achievements/XP
  - `/_authenticated/calendar` — workout/medication/event planner
  - `/_authenticated/insights` — AI daily/weekly/monthly reports + charts
  - `/_authenticated/emergency` — SOS, contacts, medical profile, allergies, blood group
  - `/_authenticated/settings` — theme, language (EN/BN/AR/HI), privacy, PIN lock, export
- Floating **AI Coach** button on every authenticated route → slide-over chat with avatar, voice in/out

## Dashboard (drag & drop)
Widgets (toggle + reorder, persisted): Steps · Calories Burned · Water · Sleep · Weight/BMI · Heart Rate · SpO2 · Study Time · Screen Time (manual) · Prayer Progress · Mood · Health Score · AI Suggestions · Weather · Next Prayer · Streaks. Library: `@dnd-kit`.

## Feature modules (MVP build order)

1. **Auth + profile** (Lovable Cloud) — email/password + Google; profile with age, height, weight, goal, gender, blood group, allergies, conditions, prayer-tracking on/off, language.
2. **Health tracking** — manual + sensor-estimated steps (DeviceMotion), distance (Geolocation), calories formula, HR/SpO2/BP manual log, weight history, BMI, body fat & muscle % (Navy/USC formulas).
3. **Nutrition** — calorie & macro calculator (Mifflin-St Jeor), meal logger (Breakfast/Lunch/Dinner/Snacks), water tracker with reminder, food search (Open Food Facts API), AI food photo → calorie estimate (Lovable AI vision).
4. **Sleep** — bedtime/wake log, duration, quality slider, smart bedtime reminder, sleep score.
5. **Islamic** — Aladhan API for prayer times by geolocation, Azan toggle, prayer completion + streak, Qibla compass (DeviceOrientation + bearing to Mecca), Tasbih counter, Hijri calendar, Ramadan/fasting tracker.
6. **Study & Focus** — Pomodoro, deep work timer, subjects, charts, ambient sound player (rain / lo-fi / white noise via royalty-free audio URLs), focus session log.
7. **Mind & Wellness** — mood (6 states) + stats, journal, gratitude, breathing animation (4-7-8, box), meditation timer, **Calm-Down Mode** for anger/stress (guided breath + sounds + mini-games).
8. **Goals · Habits · Achievements** — custom goals, habit streaks, badges (Step Master, Hydration Hero, Prayer Champion, Study Legend, Fitness Pro, Consistency King), XP + levels, weekly challenges.
9. **Charts & Insights** — Recharts (line/bar/pie/radial/heatmap) per category; AI Coach generates daily/weekly/monthly text reports via Lovable AI.
10. **Calendar & Reminders** — workout planner, medication routine, vaccination, weight check, prayer; in-app reminder list + browser notifications.
11. **Environment & advice** — Open-Meteo weather + altitude (from Geolocation); rule-based advice for low O2 / high altitude / extreme temp / poor air; "If I'm ill" symptom checker via AI coach.
12. **Emergency** — SOS screen with one-tap dialer link (`tel:`), emergency contacts list, sharable medical profile, fall/crash detection demo using accelerometer threshold (disclaimer: web-only proof of concept).
13. **Security & data** — PIN lock screen, export JSON/CSV, delete account.
14. **Mini-games hub (in-app)** — relaxation games: breathing bubble, color-tap focus, memory match, sound bath. Opens inside the app (no separate app).
15. **AI assistant** — floating icon, text + voice (Web Speech API), avatar, multilingual (EN/BN/AR/HI), context-aware suggestions, voice commands ("log 2 glasses water").
16. **PWA** — manifest + icons from logo, installable on phone/desktop; offline shell for last-viewed data.

## Data model (Lovable Cloud)
`profiles`, `health_logs` (type, value, unit, ts), `meals`, `water_logs`, `sleep_logs`, `prayer_logs`, `study_sessions`, `mood_logs`, `journal_entries`, `goals`, `habits`, `habit_completions`, `achievements`, `reminders`, `emergency_contacts`, `medications`, `ai_messages`, `dashboard_layout`. RLS scoped to `auth.uid()`; `user_roles` table with `has_role` for any admin features. Grants per template rules.

## Server functions
- `aiCoach` (Lovable AI streaming chat, system prompt = user profile snapshot)
- `analyzeFoodPhoto` (vision → JSON calories/macros)
- `generateReport` (daily/weekly/monthly summary)
- `fetchPrayerTimes` (Aladhan proxy, caches per day per coord)
- `fetchWeather` (Open-Meteo proxy)

## Out of scope for this first build (will note in UI)
- Real smartwatch / Health Connect / Apple Fit / Apple Health pairing
- True barcode scanning, true sleep-stage detection, true HR/SpO2/BP from phone
- Background app-blocking, real automatic emergency calling, family dashboards with live sync
- Pregnancy tracker, community leaderboard, workout videos library (placeholder cards only)

These can be added later, especially after wrapping with Capacitor.

## Technical notes
- Stack: TanStack Start + React + Tailwind + shadcn/ui + Framer Motion + Recharts + @dnd-kit + Lovable Cloud + Lovable AI Gateway (`google/gemini-3-flash-preview`)
- All AI calls in server functions; key never in client
- i18n via lightweight dictionary (EN/BN/AR/HI), RTL handling for Arabic
- Responsive layout auto-adapts mobile/tablet/desktop with Tailwind breakpoints
- Logo uploaded → stored as Lovable asset, used as favicon, PWA icon, splash, sidebar logo

---

**After you approve**, I'll build in this order: design system + landing → auth + profile → dashboard shell + widgets → health/nutrition/water/sleep → Islamic suite → study/focus → mind/mood/calm-down → goals/achievements → AI coach + reports → calendar/reminders → emergency → settings/i18n/PWA. I'll show progress at each major milestone.

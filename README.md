# DailyLog — Expenses & Protein

A fast, mobile-friendly local web app for tracking daily expenses (in ₹) and daily protein intake with manual meal logging and reminders.

## Features
- **Expenses:** Add daily expenses with just **Title**, **Amount (₹)**, and **Description / where spent** (plus editable date). Includes Day / 7D / 30D / All filters, search, edit/delete with undo, and CSV export.
- **Protein & Meals:**
  - Preloaded for **78 kg** body weight with a **120g** default daily goal (quick **110g** / **120g** buttons in Settings).
  - Preloaded **Daily Meal Checklist** staples (*5 Boiled Eggs — 31g*, *200g Cooked Chicken Breast — 62g*). Nothing is auto-logged — tap **Log** manually each day or edit/add your own staples.
  - **Manual Meal Entry** with optional auto-estimation for common foods (chicken breast, boiled eggs, whey, paneer, dal, curd, etc.) and full manual gram override.
  - Daily protein target ring & progress bar, plus CSV export.
- **Notes & Daily Goals:** Add daily checklist goals (repeating every day or one-time for a specific date) with per-day completion tracking and progress bar, plus notes with optional title, date, pin-to-top, search, All / Day / Pinned filters, and undoable delete. Both appear on **Overview**.
- **Daily Reminders:**
  - Configurable daily reminder times with toggle switches, in-app banners, and browser notifications (while the app is open).
  - **Download `.ics` Reminders** to add recurring daily alerts to Google Calendar, Apple Calendar, or Outlook so notifications fire even when your browser is closed.
- **Overview & Charts:** Daily totals, 7-day spending & protein bar charts (click any bar to jump to that date), dark/light theme, and full JSON backup/restore.

## How to Run
Start the lightweight local server (no `npm install` needed):

```powershell
node server.mjs
```

Then open `http://127.0.0.1:5173` in your browser.
(All data stays privately in your browser's `localStorage`.)

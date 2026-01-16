# Habit Tracking App (Expo + Appwrite)

A React Native habit tracker built with Expo Router and Appwrite.
Sign up / sign in, create habits, mark them complete, and track streaks.

## Demo

- Not deployed yet.

## Screenshots

![Auth screen](assets/images/first.png)
![Today's habits](assets/images/second.png)
![Add habit](assets/images/third.png)
![Habit list](assets/images/fourth.png)
![Streaks overview](assets/images/fifth.png)
![Streak details](assets/images/sixth.png)

## Features

- Email/password authentication with Appwrite.
- Create habits with a frequency (daily/weekly/monthly).
- Mark habits complete with a swipe gesture.
- Realtime updates (habits and completions) via Appwrite subscriptions.
- Streak tracking and rankings.

## Tech Stack

- Expo (React Native)
- Expo Router (file-based routing)
- TypeScript
- Appwrite (Auth + Database + Realtime)
- React Native Paper (UI)

## Project Structure

High-level folders you’ll touch most often:

- `app/` — routes and screens (Expo Router)
- `lib/` — Appwrite client + auth context
- `types/` — database types
- `assets/` — images and fonts

Key files:

- `lib/appwrite.ts` — Appwrite endpoint + project setup
- `lib/auth-context.tsx` — sign up / sign in / sign out + user session
- `app/_layout.tsx` — route guard (redirects unauthenticated users to `/auth`)

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- Expo CLI (comes with `npx expo …`)
- One of:
	- Expo Go app on your phone, or
	- Android Studio emulator, or
	- Xcode simulator (macOS)

### 1) Install dependencies

```bash
npm install
```

### 2) Configure Appwrite

This project currently uses hard-coded Appwrite IDs.
If you’re using your own Appwrite project, update these values:

- In `lib/appwrite.ts`:
	- `setEndpoint("...")`
	- `setProject("...")`
- In screens that write/read data (example: `app/(tabs)/index.tsx` and `app/(tabs)/add-habit.tsx`):
	- `DATABASE_ID`
	- `HABITS_COLLECTION_ID`
	- `COMPLETIONS_COLLECTION_ID`

Appwrite collections used by the app:

- **Habits**: `user_id`, `title`, `description`, `frequency`, `streak_count`, `last_completed`, `created_at`
- **Completions**: `habit_id`, `user_id`, `completed_at`

### 3) Run the app

```bash
npm run start
```

Then choose a target:

- Android: press `a` in the Expo terminal, or run:
	```bash
	npm run android
	```
- iOS (macOS only):
	```bash
	npm run ios
	```
- Web:
	```bash
	npm run web
	```

## Scripts

- `npm run start` — start Expo
- `npm run android` — open Android
- `npm run ios` — open iOS (macOS only)
- `npm run web` — run on web
- `npm run lint` — lint the project

## What I Learned

- How to build file-based navigation using Expo Router.
- How to implement session-based auth and route protection.
- How to model and query Appwrite documents (and subscribe to realtime changes).
- How to handle optimistic UI updates for a smoother UX.

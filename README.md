# Habit Tracking App (Expo + Appwrite)

A habit tracker built with Expo Router and Appwrite. Create habits, mark them complete with a swipe gesture, and track streaks in real time.

## Screenshots

![Todays Habits screen](assets/images/first.png)
![Streaks screen](assets/images/second.png)
![Add Habit screen](assets/images/third.png)
![Auth screen](assets/images/fourth.png)
![Habits list](assets/images/fifth.png)
![Streak details / ranking](assets/images/sixth.png)

## Features

- Email + password authentication (Appwrite)
- Create habits (daily / weekly / monthly)
- Swipe right to complete a habit for today
- Swipe left to delete a habit
- Streaks view with current / best / total completions
- Realtime updates via Appwrite subscriptions

## Tech Stack

- Expo + Expo Router
- React Native + TypeScript
- react-native-paper (UI)
- Appwrite (Auth, Database, Realtime)

## Run Locally

### Prerequisites

- Node.js (LTS recommended)
- An Expo runtime (Expo Go on a device, Android emulator, or iOS simulator)
- An Appwrite project with Email/Password auth enabled

### Install

1. Install dependencies:

	```bash
	npm install
	```

2. Start the Expo dev server:

	```bash
	npm run start
	```

3. Run on a target:

	```bash
	npm run android
	# or
	npm run ios
	# or
	npm run web
	```

## Appwrite Setup (Required)

This app currently uses hard-coded Appwrite IDs.

### 1) Configure endpoint + project

Update the client config in [lib/appwrite.ts](lib/appwrite.ts):

- `setEndpoint(...)`
- `setProject(...)`

### 2) Configure database + collections

These IDs are currently declared inside the screens:

- Todays Habits: [app/(tabs)/index.tsx](app/(tabs)/index.tsx)
- Add Habit: [app/(tabs)/add-habit.tsx](app/(tabs)/add-habit.tsx)
- Streaks: [app/(tabs)/Streaks.tsx](app/(tabs)/Streaks.tsx)

Create an Appwrite Database and two collections:

- **Habits** collection fields (suggested)
  - `user_id` (string)
  - `title` (string)
  - `description` (string)
  - `frequency` (string: `daily | weekly | monthly`)
  - `streak_count` (integer)
  - `last_completed` (datetime string)
  - `created_at` (datetime string)

- **Completions** collection fields (suggested)
  - `habit_id` (string)
  - `user_id` (string)
  - `completed_at` (datetime string)

Also ensure your collection permissions allow authenticated users to create/read/update/delete their own documents (or adjust the app logic accordingly).

## Scripts

- `npm run start`  start Expo
- `npm run android`  start + open Android
- `npm run ios`  start + open iOS
- `npm run web`  start web build
- `npm run lint`  lint the project

## Project Structure

- [app](app)  routes and screens (Expo Router)
- [lib](lib)  Appwrite client + auth context
- [types](types)  database types
- [assets](assets)  images and fonts

## What I Learned

- How to structure navigation with Expo Router (stack + tabs)
- Using Appwrite for authentication and database CRUD
- Realtime subscriptions to keep the UI in sync without manual refresh
- Implementing swipe gestures for quick actions (complete/delete)

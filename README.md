# TripMate

A trip planner and expense tracker for travel in India.

- **Plan:** choose real cities and dates, see the weather, and write a plan for each day yourself or with AI.
- **Book:** see what buses and trains usually cost, then open redBus, ConfirmTkt, Google Flights or Booking.com with your route and dates filled in. TripMate does not sell tickets.
- **Spend:** set a budget, add expenses, and see how much you can still spend each day.
- **Reports:** spending by month, category and trip, with a CSV download.

## Run it on your computer

You need Node.js 22.12 or newer (up to 24).

```
npm run setup
```

Copy `server/.env.example` to `server/.env` and fill in `JWT_SECRET`. The file says how. Then:

```
npm run dev:all
```

Open http://localhost:5173. This starts the website, the API and a local MongoDB. The first start downloads MongoDB.

Everything works without keys. These settings in `server/.env` add more:

| Setting | What it adds |
|---|---|
| `GEMINI_API_KEY` | The AI day plan and the assistant |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | Real "Forgot password" emails. Without them the link is shown in the terminal |
| `SERPAPI_KEY` | Flight and hotel prices inside the app |
| `RAILCORE_KEY` | Trains with their fares inside the app |

## Commands

| Command | What it does |
|---|---|
| `npm run dev:all` | Website, API and local database together |
| `npm test` | Tests of the website |
| `npm run test:server` | Tests of the API |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | Finds common mistakes |
| `npm run build` | Builds the website into `dist` |

## How it is built

- `src`: the website. React, TypeScript, Vite and Tailwind CSS. One folder for each feature in `src/features`.
- `server`: the API. Express, MongoDB with Mongoose, and Zod for checking input.
- Online both run on Vercel at one address: the website as files, the API as one function (`api/index.js`). `vercel.json` has the settings.

To put it online, see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) (in Gujarati, written in Latin letters).

Weather and city search come from [Open-Meteo](https://open-meteo.com/). Its free service is for non-commercial use.

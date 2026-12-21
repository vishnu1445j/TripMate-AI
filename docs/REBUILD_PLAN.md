# TripMate AI: Rebuild Plan

Tarikh: 21 Dec 2026. Audit local machine par thayu: app chalavi ne, API ne alag test database par test kari ne, ane code vanchi ne.

**Concept e j rahe chhe:** trip plan karo, budget banavo, kharcho track karo, AI ni madad lo.

**Nirnay:** frontend navu banavvu. Backend no payo (Express + MongoDB) rakhvo, pan auth, validation, expense ganatri ane AI fari thi lakhva.

---

## 1. Atyare shu tutelu chhe

"Test" = chalavi ne confirm karyu. "Code" = code vanchi ne joyu.

### Pehla fix karva jeva (security ane data)

| # | Problem | Kevi rite khabar padi |
|---|---|---|
| 1 | Koi pan vyakti **password vagar** bija na account ma ghusi shake. `/api/auth/google` fakt email mokalva thi login kari de chhe. | Test |
| 2 | MongoDB Atlas nu address astitva ma j nathi (DNS: non-existent domain). Server chupchap temporary memory database vapre chhe, etle **restart thay tyare badho data jato rahe**. | Test |
| 3 | `server/.env` ma database password ni jagyae haji `<db_password>` lakhelu chhe, etle sacha cluster sathe pan connection na thaat. (Pehla ahi lakhyu hatu ke asli password leak thayo chhe; e khotu hatu.) | Test |
| 4 | Login token no secret (`JWT_SECRET`) GitHub par mukela example file ma je chhe e j chhe. Ena thi koi pan nakli login token banavi shake. | Test |
| 5 | Login vagar `/api/research/latest` kholo to **bija user no trip plan** dekhay chhe. | Test |
| 6 | Trip update karti vakhte `user` field badli ne trip bija na account ma nakhi shakay chhe. | Test |
| 7 | "Continue with Google" asli nathi. Firebase demo key par chhe, etle badha ne ek j `traveler@gmail.com` account male. | Code |

### Feature bugs

| # | Problem | Kevi rite khabar padi |
|---|---|---|
| 8 | Page refresh pachhi ek expense delete karo to **list mathi badha gayab** thai jaay, ane server par ek pan delete na thay. Karan: server `_id` aape chhe, UI `id` shodhe chhe. | Test |
| 9 | Refresh pachhi Expenses ma search karo to **aakhu page safed (crash)**. | Test |
| 10 | Expense nu description kyarey save nathi thatu. UI `description` mokle chhe, server `note` rakhe chhe. | Test |
| 11 | Trip save kari ne refresh karo to Research page kayam mate "Recalculating…" par atke. | Test |
| 12 | Ek sathe 10 expense (₹100 x 10) umero to trip ma ₹1000 ne badle ₹200 dekhay. | Test |
| 13 | 2 divas nakho to plan 3 divas no bane. | Test |
| 14 | Pehli var aavnar ne pan "Your session expired" dekhay. | Test |
| 15 | Trip delete karo to ena expenses pachhal rahi jaay. | Test |
| 16 | Minus budget, start pehla ni end date, khoto email, "abc" amount: badhu swikarai jaay chhe. | Test |
| 17 | Trip save karta j bus nu bhadu "kharchai gayu" gani levay chhe, booking karya vagar. | Test |

### Khoto dekhav

| # | Problem | Kevi rite khabar padi |
|---|---|---|
| 18 | **Asli AI chhe j nahi.** "Gemini Copilot" fakt keyword match kare chhe ane vichartu hoy evo nakli delay mare chhe. | Code |
| 19 | "Xyzabad" jeva khota city no pan bus, hotel ane ₹18,910 na budget sathe plan bani jaay. | Test |
| 20 | Fakt 3 city no taiyar data chhe (Bhavnagar, Mumbai, Goa). Baki badhe generic lakhan. | Code |
| 21 | Dashboard no monthly graph fixed nakli aankda batave chhe. "+2 planned this quarter", "50K+ trips", "₹12Cr+" pan nakli. | Test + code |

### Frontend nu structure

- 17 route, pan `Transport`, `Hotels`, `Attractions`, `Itinerary`, `Budget` ek j page na alag naam chhe. Analytics ane Reports pan ek j chhe.
- Ek 800 line ni `AppContext` file badhu sambhale chhe.
- Data 3 jagyae sathe lakhay chhe: MongoDB, Firestore, localStorage. Etle mel nathi khato.
- Pehla load ma ek j 1.68 MB ni JavaScript file (gzip 481 KB).
- "Expedition", "Ledger", "Telemetry" jeva shabdo ghana chhe; sadi bhasha joie.
- Ek pan automated test nathi.

---

## 2. Navi app: screens

17 route ghatadi ne 7 mukhya screen:

| Screen | Shu kare |
|---|---|
| **Landing** | App shu chhe, asli product na screenshot, ek destination box. Nakli aankda nahi. |
| **Login / Signup** | Email-password. Google tyare j jyare asli key hoy. |
| **My Trips** (home) | Aagami, chalu ane puri thayeli trips. Khali hoy to "Pehli trip banavo". |
| **New Trip** | 3 step: kya ane kyare → ketla loko ane budget → pasand. City list mathi j pasand thay. |
| **Trip** | Ek trip nu badhu ek jagyae. Tabs: Overview, Itinerary, Travel & Stay, Budget, Expenses, Assistant. |
| **Reports** | Asli expenses parthi j graph. Data na hoy to saaf lakhvu. |
| **Profile** | Mahiti, home city, theme, account delete. |

**Mukhya sudharo:** atyare Research, Budget, Expenses ane AI alag alag page chhe ane ek bija thi chhuta padi jaay chhe. Navi app ma badhu ek trip ni andar rahe, URL `/trips/:id/expenses` jevu hoy, ane refresh karva thi kai na khovay.

### Design

- 5 color token (text, background, primary, secondary, accent), light ane dark banne.
- Ek heading font, ek body font. Mono font fakt paisa na aankda mate.
- Mobile pehla: niche 4 tab ane mota "Add expense" button. Trip ma loko phone j vapre chhe.
- Page badlati vakhte plane animation kadhi nakhvu, e dar vakhte rah jovdave chhe. Page dith vadhu ma vadhu 1-2 nani animation.
- Dar screen na 4 state: loading, khali, error, data.

---

## 3. Tech nirnay

| Vishay | Nirnay | Karan |
|---|---|---|
| Frontend | React + Vite rakhvu, navo code TypeScript ma | `_id`/`id` ane `note`/`description` jeva bug type check ma j pakday |
| Server data | TanStack Query | 800 line na context ni jagya le, refresh ane retry barobar kare |
| Forms | React Hook Form + Zod | Sudhri error sidhi field ni niche |
| Styling | Tailwind + potana nana components | Atyare moto bhag inline style ma chhe |
| Backend | Express + Mongoose (JavaScript) rakhvu | Payo barobar chhe, badlva no fayado nathi |
| Validation | Dar API input par Zod | Bug 6 ane 16 nu mul karan |
| Database | Fakt MongoDB. Firebase ane Firestore kadhi nakhva | Ek j jagyae sacho data |
| Google login | Google ID token server par verify karvo | Bug 1 ane 7 |
| AI | Gemini, **fakt server mathi** | Key browser ma na jaay. Project ma Gemini pehlethi pasand karelu chhe |
| City ane weather | Open-Meteo (key vagar) | Khota city atke, asli weather male |

**AI no niyam:** AI itinerary, jagya na suggestion ane jawab lakhe. **Paisa ni ganatri hamesha code kare, AI nahi.** Bhada ane hotel na bhav "andaj" tarike j dekhade ane IRCTC, redBus, booking site ni link aape. AI key na hoy to app chale, ane AI button "set up nathi" kahe. Nakli jawab kyarey nahi.

### Backend rachna

```
server/
  app.js            Express app (test ma sidhi vaprai)
  server.js         connect + listen
  config/env.js     jaruri env na hoy to server chalu j na thay
  models/           User, Trip, Expense, ChatMessage
  schemas/          Zod input schemas
  services/         budget, ai, geo, trips, expenses
  routes/           auth, trips, expenses, assistant, places, reports
  middleware/       auth, validate, errors
  test/
```

Mukhya niyam:
- `actualCost` save j na karvu; hamesha expenses no sarvalo karvo (bug 12 khatam).
- Darek query ma `user` filter. Bija ni trip mate 404.
- Response ma hamesha `id`.
- Trip delete thay to enu badhu sathe delete thay.
- Memory database fakt test ma. Asli database na male to server saaf error aapi ne band thay.
- Planned kharcho ane asli kharcho alag.

---

## 4. Kaam na phase

Darek phase na ante app chalti hovi joie.

**Phase 0: Suraksha ane backup** (puru, 21 Dec 2026)
- Atyarnu uncommitted kaam alag branch ma sachavvu. `.env.example` ma fakt placeholder rakhva.
- Navo `JWT_SECRET`.
- *Puru kyare:* repo ma ek pan asli secret nathi.

**Phase 1: Backend** (puru, 21 Dec 2026)
- Auth, trips, expenses, validation, error handling, automated tests.
- *Puru kyare:* upar na bug 1, 5, 6, 10, 12, 15, 16 mate ek ek test chhe ane pass thay chhe.

**Phase 2: Frontend no payo** (puru, 21 Dec 2026)
- Design tokens, components, layout, routing, login.
- *Puru kyare:* signup, login, refresh, logout phone ane desktop banne par chale.

**Phase 3: Trips ane expenses** (puru, 21 Dec 2026)
- My Trips, New Trip, Trip na Overview, Budget, Expenses.
- *Puru kyare:* trip banavo, 3 expense nakho, ek badlo, ek kadho, refresh karo, ane badha aankda sacha rahe.

**Phase 4: AI ane asli data** (puru, 21 Dec 2026)
- City search, weather, Gemini itinerary, Assistant.
- Mukhya AI model modu pade, busy hoy ke limit puri thay to backup models ne puchhay chhe (`GEMINI_BACKUP_MODELS`). Free plan ma `gemini-helium` na divas na 20 sawal j chhe.
- *Puru kyare:* khoto city na chale; key na hoy to pan app chale.

**Phase 4.5: Book tab** (puru, 21 Dec 2026)
- Bus (redBus), train (ConfirmTkt), flight ane hotel ni link e j route ane tarikh sathe khule chhe.
- `SERPAPI_KEY` hoy to flight ane hotel na bhaav app ma j dekhay.
- `RAILCORE_KEY` hoy to train, samay ane class pramane bhadu app ma j dekhay (free plan fakt ajmaish/angat vaparash mate).
- Bus nu ane key vagar train nu bhadu antar parthi andaje dekhay chhe (`server/lib/fares.js`). Live bus bhaav mate redBus partner karar joiye.
- Sheher, station ane airport ni yaadi: `server/lib/transportHubs.js`.

**Phase 5: Landing, Reports, Profile ane polish** (puru, 21 Dec 2026)
- Navu landing page; ema na udaharan `src/features/landing/sample.ts` ma chhe.
- Reports browser ma j ganay chhe (`src/features/reports/report.ts`), etle `/api/reports` kadhi nakhyu.
- Juna screens (`src/legacy`) ane `framer-motion`, `recharts`, `@vercel/analytics` kadhi nakhya.
- Accessibility, dark mode, page dith alag JavaScript. Pehlo load: landing 138 KB, login 173 KB, trips 184 KB (gzip JS ane CSS).
- *Puru kyare:* pehlo load gzip 200 KB thi ochho.

**Phase 6: Juno code kadhvo ane deploy** (live, 21 Dec 2026)
- Firebase ane `scratch/` kadhi nakhya. README ane `docs/DEPLOYMENT.md` nava.
- Vercel par juni site ni jagya e: website files, ane API ek function (`api/index.js`, `vercel.json`). Ek j address, etle CORS nathi.
- Limits (login, AI, email) database ma ganay chhe (`server/lib/limitStore.js`), karan ke Vercel par ek sathe ghani copy chale chhe.
- Forgot password: email Gmail thi jay chhe (`server/services/passwordReset.js`).
- 21 Dec 2026: https://trip-mate-ai-ashen.vercel.app par live.
- Hamna baju par: Forgot password na email mate Gmail no app password (`docs/DEPLOYMENT.md`, pagla 3).
- *Puru kyare:* live site par signup thi expense sudhi no aakho flow chale.

---

## 5. Tamari pase thi shu joie

| Shu | Kyare | Na hoy to |
|---|---|---|
| Navu MongoDB Atlas cluster no connection string (tame jate `server/.env` ma nakhjo) | Phase 6 pehla | Local database par kaam chalu rahe |
| SerpApi key (`server/.env` ma `SERPAPI_KEY`), marji hoy to | Flight/hotel na bhaav | Bhaav ne badle sachi link dekhay |
| RailCore key (`server/.env` ma `RAILCORE_KEY`), marji hoy to | Train na bhada | Andaje bhadu ane link dekhay |
| Gemini API key (`server/.env` ma `GEMINI_API_KEY`) | Phase 4 | AI button "set up nathi" kahe |
| Google login joie chhe ke nahi | Phase 2 | Email-password thi sharu |

## 6. Aa version ma nahi

Asli ticket ke hotel booking, live bhada, payment, group ma kharcho vahechvo, mobile app. Pehla mukhya flow majboot thay, pachhi aa vicharvu.

## 7. Local ma chalavvu

- `npm run dev:all`: frontend, local database ane backend trane sathe chale. Database no data `server/.data` ma rahe chhe.
- `npm run test:server`: backend na badha test.
- `npm test`: frontend na test. `npm run typecheck`: TypeScript ni bhulo.

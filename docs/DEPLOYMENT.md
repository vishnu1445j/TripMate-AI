# TripMate live karvani guide

Website ane API banne **Vercel** par chale chhe, database **MongoDB Atlas** par. Banne na free plan chale.

**21 Dec 2026 thi live:** https://trip-mate-ai-ashen.vercel.app (Vercel project `trip-mate-ai`, database `tripmate`, Mumbai). Pagla 1 ane 2 thai gaya chhe; pagla 3 (Gmail) baki chhe.

Password, connection string ke API key koi ne moklavo nahi, chat ma pan nahi.

## 1. Database

1. https://vercel.com par tamaro project kholo.
2. **Storage > Create Database > MongoDB Atlas** pasand karo ane sharato vanchi ne manjur karo.
3. **Free** ($0) plan ane region **Mumbai** lo.
4. Database ne aa project sathe jodo (**Connect Project**), ane **Production** par tick rakho.

Atlas jate `MONGODB_URI` setting banave chhe. Password copy karvani jarur nathi.

Vercel nu address badlatu rahe chhe, etle Atlas badha address (`0.0.0.0/0`) ne aavva de chhe. Database fakt lamba, jate banela password thi surakshit chhe, etle e password kyay lakhvo nahi.

## 2. Settings

Project ma **Settings > Environment Variables** kholo ane **Production** mate aa umero:

| Name | Value |
|---|---|
| `JWT_SECRET` | Niche nu command navi secret banavi ne clipboard ma muke chhe; sidhi paste karo |
| `GEMINI_API_KEY` | Tamari Gemini key (`server/.env` ma chhe) |
| `GMAIL_USER` | Je Gmail thi email moklva hoy te |
| `GMAIL_APP_PASSWORD` | Pagla 3 no 16 akshar no password |

```powershell
node -e "process.stdout.write(require('crypto').randomBytes(48).toString('hex'))" | Set-Clipboard
```

**Automatically expose System Environment Variables** par tick hovi joie. E na hoy to email ni link bani na shake.

## 3. Forgot password mate Gmail

Alag navu Gmail account vaparo to saru: loko ne enu address dekhay chhe, ane app password thi e account na badha email vanchi shakay chhe.

1. E Gmail ma **2-Step Verification** chalu karo.
2. https://myaccount.google.com/apppasswords par "TripMate" naam no app password banavo.
3. E pagla 2 ma `GMAIL_APP_PASSWORD` ma nakho.

Aa vagar pan site chale chhe; fakt Forgot password kahe chhe ke hamna email moklata nathi. Pahela `server/.env` ma nakhi local ma tapaso, pachhi Vercel ma.

## 4. Live karvu

1. `rebuild` branch push karo. Vercel ek alag preview site banave chhe; badhu tya tapaso. Preview ane live site ek j database vapre chhe.
2. `main` ma push karo ane Vercel ma **Deployments** par **Ready** thay tya sudhi raho.
3. E deployment kholo, **... > Promote** dabavo. Aa vagar juni version j live rahe chhe, karan ke **Settings > Environments > Production** ma **Auto-assign Custom Production Domains** bandh chhe.

Setting badlo to e pan navi deployment pachhi j lagu pade chhe: **Redeploy**, pachhi **Promote**.

## 5. Tapaso

- `/api/health` par `"status":"ok"` dekhavu joie.
- Navu account, ek trip ane ek expense banavo. Page refresh karo; badhu rahevu joie.
- Forgot password thi email aave chhe ke nahi te juo.
- Mobile par kholi juo.

Kai khotu lage to Vercel > **Deployments** ma juna version par **Instant Rollback** karo; juni site turant pachhi aave chhe.

## 6. Free plan ni maryada

- **Vercel Hobby** fakt angat, non-commercial vaprash mate chhe. Kamani karvi hoy to Pro joie.
- **Atlas:** 512 MB jagya. 30 divas koi vaprash na hoy to pause thay chhe; pahela email aave chhe.
- **Gemini:** `gemini-helium` divas na 20 sawal. Pachhi backup models vaparay chhe.
- **Gmail:** divas na lagbhag 500 email.
- **Open-Meteo** (weather ane city search): fakt non-commercial vaprash mate free.

## Taklif aave to

Vercel > project > **Logs** ma juo.

| Shu dekhay | Shu karvu |
|---|---|
| `Server settings are not valid` | Je setting nu naam lakhyu hoy te pagla 2 ma tapaso, pachhi **Redeploy** |
| `Cannot connect to MongoDB` | Atlas cluster pause to nathi? Network Access ma `0.0.0.0/0` chhe? |
| `Emails are not set up` | Gmail ni be setting ane System Environment Variables tapaso, pachhi **Redeploy** |
| `Gmail refused` | `GMAIL_APP_PASSWORD` ma Google no 16 akshar no app password joie, Gmail no roj no password nahi chale |

---

Mahiti: [Atlas ane Vercel](https://www.mongodb.com/docs/atlas/reference/partner-integrations/vercel/), [Vercel settings](https://vercel.com/docs/environment-variables/system-environment-variables), [Vercel limits](https://vercel.com/docs/functions/limitations)

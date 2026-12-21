# TripMate live karvani guide

Be free service joie: **MongoDB Atlas** (database) ane **Render** (website ane server). Banne ma account tamare jate banavvu.

Password, connection string ke API key koi ne moklavo nahi, chat ma pan nahi. E fakt Render na page par nakhvana chhe.

## 1. Database: MongoDB Atlas

1. https://cloud.mongodb.com par login karo.
2. Navu **Free** cluster banavo. Region **Mumbai** ke **Singapore** lo.
3. **Database user** banavo. Password "Autogenerate" thi lo ane sachavi rakho. Aa user ne fakt "Read and write to any database" ni chhut aapo.
4. **Connect > Drivers** ma thi connection string copy karo. E `mongodb+srv://` thi sharu thay chhe.
5. String ma be vastu badlo:
   - `<db_password>` ni jagya e sacho password.
   - `.net/` pachhi database nu naam `tripmate`. Udaharan: `...mongodb.net/tripmate?retryWrites=true`
6. **Network Access** pagla 3 ma goothvashu, karan ke tyare Render na address male chhe.

## 2. Code GitHub par

Render code GitHub ni `main` branch mathi le chhe. Etle `rebuild` branch `main` ma merge thayeli hovi joie.

## 3. Website: Render

1. https://render.com par GitHub thi login karo.
2. **New > Blueprint** dabavo ane `TripMate-AI` repo pasand karo. Baki nu setup `render.yaml` mathi aave chhe.
3. Render be value mangshe:
   - `MONGODB_URI`: pagla 1 ni connection string.
   - `GEMINI_API_KEY`: tamari Gemini key. AI na joitu hoy to khali rakho.
4. Pehlo deploy kadach fail thashe, karan ke Atlas haji Render ne andar aava detu nathi. E barabar chhe.
5. Render ma service kholo, **Connect > Outbound** ma je IP address dekhay te badha Atlas na **Network Access** ma umero. `0.0.0.0/0` na nakho: ena thi aakhi duniya database na darvaja sudhi pahonche chhe.
6. Render ma **Manual Deploy > Deploy latest commit** dabavo.

`JWT_SECRET` Render jate banave chhe. Ene badalsho to badha loko logout thai jashe.

## 4. Live thaya pachhi tapaso

- `https://TAMARU-NAAM.onrender.com/api/health` par `"status":"ok"` dekhavu joie.
- Navu account, ek trip ane ek expense banavo. Page refresh karo; badhu rahevu joie.
- Mobile par pan kholi juo.
- **Login limit:** server ek address parthi 15 minute ma 20 khota login sudhi j chalave chhe. Render ni vachche na proxy ni sankhya khoti hoy to badha visitors ek j address ganay. E `PROXY_HOPS` setting thi sudhre chhe (atyare 1). Live thaya pachhi aa ek var tapasvu jaruri chhe.

## 5. Free plan ni maryada

- **Render:** 15 minute koi na aave to server sui jay chhe. Pachhi pehla visitor ne lagbhag 1 minute rah jovi pade.
- **Atlas:** 512 MB jagya. 30 divas koi vaprash na hoy to cluster pause thay chhe; Atlas par jai ne pachhu chalu karvu pade. Email 7 divas pahela aave chhe.
- **Gemini:** `gemini-helium` divas na 20 sawal. Pachhi backup models vaparay chhe.
- **Open-Meteo** (weather ane city search): free service fakt non-commercial vaprash mate chhe.

## 6. Pachhi thi ferfar

`main` ma navu commit push thay etle Render jate navu version chadhave chhe. Navu version barabar sharu na thay to junu chalu rahe chhe.

## Taklif aave to

| Shu dekhay | Shu karvu |
|---|---|
| Log ma `Cannot connect to MongoDB` | Atlas Network Access ma Render na IP chhe? Password sacho chhe? Cluster pause to nathi? |
| Log ma `MONGODB_URI still contains a <placeholder>` | Connection string ma `<db_password>` badalvanu rahi gayu |
| Log ma `The website is not built` | Render nu Build Command `render.yaml` pramane chhe ke nahi te juo |
| AI kahe `AI is not set up` | Render > Environment ma `GEMINI_API_KEY` nakho |

---

Mahiti: [Render free plan](https://render.com/docs/free), [Render outbound IP](https://render.com/docs/outbound-ip-addresses), [Render Blueprint](https://render.com/docs/blueprint-spec), [Atlas pause](https://www.mongodb.com/docs/atlas/pause-terminate-cluster/)

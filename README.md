# Shatably 

Frontend web application for **Shatably**, a home finishing and renovation platform. Built with React and Vite.

---

## 🔗 Backend & API Documentation

* **Backend repository:** [Mo-Ahmed2004/Shatably_api](https://github.com/Mo-Ahmed2004/Shatably_api)
* **Live API Docs (Swagger):** [View Swagger UI](https://mo-ahmed2004.github.io/Shatably_api/#/) *(auto-updated)*

---

## Run it

Needs Node 20.11 or newer.

```bash
npm install
npm run dev
```

The dev server forwards `/api` to the backend, so login cookies work on localhost.

| Variable (in `.env`) | Used for |
| --- | --- |
| `VITE_API_BASE_URL` | The backend address, for example `https://shatably-api-bice.vercel.app`. Built into production; also the dev target. |
| `API_PROXY_TARGET` | Optional, development only. Set it to `http://localhost:3000` to use a backend on your machine. |

`npm run build` writes the production site to `dist/`. The host must serve `index.html` for every path, because emails and notifications link straight to pages such as `/contracts/:id`. The site's address must also be in the backend's `CORS_ORIGINS`.

## Where things are

```
src/
  App.jsx          Routes and who can open them
  index.css        Colours, type, motion
  lib/             API client, session, languages, formatting, labels
  components/      Shared UI; records.jsx shows jobs, people, offers and stages
  pages/           One file per area; admin/ and auth/ have their own folders
```

Every piece of text is written in both languages where it is used: `t("My jobs", "مشاريعي")`. Buttons for actions such as accepting an offer follow the `permissions` the backend sends with each record.

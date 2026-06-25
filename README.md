# ThesisOS frontend — MVP 1.0

Next.js writing workspace for ThesisOS, calling the FastAPI backend you already
deployed on Render.

## Pages

- `/` — list of projects, create new
- `/new` — steps 1–2: create project, select methodology
- `/project/[id]` — the workspace, with three tabs:
  - **Write** — step 6/7: generate a paragraph, click any sentence to see its exact source
  - **Search papers** — step 3: real OpenAlex search, no LLM recall
  - **Evidence library** — steps 4/5: upload PDFs, see chunked evidence

## Local setup

```bash
npm install
cp .env.local.example .env.local   # then point it at your Render backend URL
npm run dev
```

Visit `http://localhost:3000`.

## Deploying to Vercel (free)

1. Push this `frontend/` folder to its own GitHub repo (or a subfolder of one).
2. On [vercel.com](https://vercel.com), import the repo as a new project.
3. If it's a subfolder, set the **Root Directory** to `frontend` in the project settings.
4. Add the environment variable `NEXT_PUBLIC_API_URL` set to your Render backend URL
   (e.g. `https://thesisosbackend.onrender.com`).
5. Deploy.

## Design notes

- Serif (Source Serif 4) for the generated paragraph itself — it should read like
  the thesis text it is. Sans (Inter) for everything else — controls, labels, metadata.
- Clicking a sentence expands its source **inline**, directly beneath it, rather than
  opening a separate panel — evidence is part of the writing, not split off from it.
- Verified sentences underline in green; unverified/uncertain ones in amber. No red —
  this isn't an alarm, it's a "needs a look" signal.

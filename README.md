# StudentOne

Developer: **Danish Mehr**

StudentOne is a mobile-first student support platform. The main website is a static HTML application; the AI Tutor runs through a secure Vercel serverless function.

## Deployment architecture

- **Frontend and AI API:** Vercel (recommended single deployment).
- **Source control:** GitHub repository `DanishMehr/Student1`.
- **AI provider:** OpenAI Responses API.
- **Student data tools:** Local browser storage; backup files remain on the user's device.
- **No Cloudflare Worker is required.**

## Deploy StudentOne

1. Sign in to Vercel using the GitHub account that owns `DanishMehr/Student1`.
2. Select **Add New → Project** and import `DanishMehr/Student1`.
3. Keep the project root at the repository root. Select **Other** if Vercel asks for a framework; leave the build command empty.
4. Deploy. Vercel serves `index.html` and the `/api` serverless functions from this repository.
5. Open the generated `.vercel.app` URL and test the site.

## Configure the OpenAI AI Tutor

1. Create an API key in the OpenAI Platform project for StudentOne. API usage is billed separately from a ChatGPT subscription.
2. In Vercel, open the project **Settings → Environment Variables**.
3. Add `OPENAI_API_KEY` with the API key as its value. Mark it sensitive/encrypted where the interface offers that option.
4. Add `OPENAI_MODEL` with `gpt-4.1-mini` (or another model enabled for the API project).
5. Add `SITE_ORIGINS` with the exact public website origins, comma-separated if required. Include the generated Vercel URL, e.g. `https://your-project.vercel.app`. The GitHub Pages origin `https://danishmehr.github.io` is included by default.
6. Redeploy after changing environment variables.
7. Open `https://your-project.vercel.app/api/health`; it should return JSON with `ok: true` and `configured: true`.
8. Open the site, select AI Tutor and ask a test question.

**Never** put the OpenAI API key in `index.html`, JavaScript, local storage, GitHub commits, or a public file. Do not share the key in chat.

## New local study tools

The enhancement module adds:
- Study-session recording and consecutive-day streak statistics.
- Weekly and cumulative study-minute summaries.
- JSON export and restore of StudentOne-related browser data.
- Adjustable text size.

These tools store data only in the current browser. They do not synchronise across devices or create a cloud account.

## Security and limitations

- The AI endpoint validates input, checks allowed website origins, limits request size, and applies a lightweight per-instance request throttle. Serverless in-memory throttling is best-effort, not a substitute for a durable abuse-prevention service.
- OpenAI API usage incurs separate charges. Set project budgets and monitor usage.
- Do not use the AI Tutor as the authoritative source for recruitment or admission decisions. Verify notices, deadlines and eligibility with the issuing authority.
- GitHub Pages can remain as a static fallback, but its origin does not host the `/api` functions. Use the Vercel deployment URL for the fully working AI Tutor.

# StudentOne

Developer: **Danish Mehr**

StudentOne is a mobile-first student support platform for learners and examination aspirants, with particular attention to Jammu and Kashmir.

## Hosting and operating model

- **Hosting:** GitHub Pages; no paid hosting is required.
- **Source repository:** `DanishMehr/Student1`.
- **AI options:** An optional open-source model running locally in a compatible browser, plus a link to ChatGPT.
- **Student data tools:** Browser-local storage. Backups remain on the user's device.
- **No Claude, Cloudflare Worker, Vercel deployment, or OpenAI API key is required.**

## Publish the website

The GitHub Actions workflow publishes the static website from the `main` branch to `gh-pages` whenever a commit is pushed to `main`.

Website: https://danishmehr.github.io/Student1/

## AI Tutor: two access methods

### 1. Free on-device AI

1. Open StudentOne and select **AI Tutor**.
2. Select **Enable free on-device AI**.
3. Keep the page open while the AI library and model are downloaded.
4. When the status indicates that the model is ready, ask a question.

The browser model uses WebLLM and the Qwen2.5 0.5B instruction model. Model files may require several hundred megabytes of storage and data. This feature requires a compatible browser with WebGPU and sufficient available memory. It may not work on every Android device. After the initial download, inference runs locally; prompts are not sent to an OpenAI API.

### 2. ChatGPT

Select **Open ChatGPT** to open https://chatgpt.com/ in a new tab or the ChatGPT app, depending on the device. Students can sign in with their existing ChatGPT account.

This opens ChatGPT separately; it does not embed a ChatGPT conversation inside StudentOne or automatically transfer StudentOne chat history. A ChatGPT subscription does not provide an API key for third-party websites.

## Limitations and verification

- The on-device model does not perform live web searches. Use ChatGPT for current information and web research.
- The local model's answers can be inaccurate. Verify recruitment notices, vacancies, eligibility, deadlines, results and examination dates against the issuing authority's official website.
- Browser-local study records do not synchronise between devices unless the student exports and restores a backup.
- StudentOne does not require paid AI API usage or a paid backend for the two AI access methods described above.

## Local study tools

The Study Insights module provides:
- Study-session recording and consecutive-day streak statistics.
- Weekly and cumulative study-minute summaries.
- JSON export and restore of StudentOne-related browser data.
- Adjustable text size.

These tools store data only in the current browser.

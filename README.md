# DeckMate — Maritime English

A dark, responsive study companion for maritime English.

## Features
- Dashboard with local study statistics
- PDF Library (browser-local IndexedDB storage)
- Maritime vocabulary and custom terms
- Flashcards
- Maritime English quiz
- AI PDF Analyzer powered by a Cloudflare Worker and OpenAI Responses API

## Enable the AI PDF Analyzer

The website is hosted on GitHub Pages. The OpenAI API key must **never** be placed in `index.html`, browser JavaScript, or any public repository file.

1. Create the Cloudflare Worker named `deckmate-pdf-analyzer`.
2. Paste the contents of `worker.js` into the Worker editor and deploy.
3. In Worker Settings → Variables and Secrets, add a secret named `OPENAI_API_KEY`.
4. In Worker Settings → Bindings → Rate Limiting, create a binding named `ANALYSIS_LIMITER` with a conservative per-IP limit (for example, 5 requests per minute). The Worker uses this binding when configured.
5. Confirm the Worker URL in `index.html` matches your deployed Worker URL.
6. Commit/publish the updated site through GitHub Pages.

The Worker accepts PDF uploads up to 15 MB and supports:
- Summarize a lecture/document
- Explain difficult topics for a first-year navigation cadet
- Generate a 10-question quiz
- Extract maritime English vocabulary
- Answer a question grounded in the PDF

The Worker sends the PDF to OpenAI for processing and does not save it itself. The request uses `store: false`; this is not a promise that no provider-side processing occurs. Review the provider's current API data controls and terms before uploading sensitive or personal documents.

## Costs and abuse protection

OpenAI API usage is billed separately from a ChatGPT subscription. PDF processing can consume significant input tokens because PDF text and page images may both be processed. Set a billing limit/usage alert in the OpenAI Platform and configure Cloudflare rate limiting before sharing the site publicly.

The browser's CORS restriction is not authentication. Rate limiting is important because a public endpoint can be called outside the website too.

## Local data
The PDF Library and vocabulary are stored in the current browser. They do not automatically sync between devices.

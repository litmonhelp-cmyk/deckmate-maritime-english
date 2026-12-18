# DeckMate — Maritime English

A dark, responsive study companion for maritime English.

## Features
- Dashboard with local study statistics
- PDF Library (browser-local IndexedDB storage)
- Maritime vocabulary and custom terms
- Flashcards
- Maritime English quiz
- AI PDF Analyzer (requires a Cloudflare Worker and OpenAI API key)

## Enable the AI PDF Analyzer

The website is hosted on GitHub Pages, so the OpenAI key must **never** be placed in `index.html` or any public repository file.

1. Create a Cloudflare Worker.
2. Copy the contents of `worker.js` into the Worker editor and deploy it.
3. In Worker Settings → Variables and Secrets, add a secret named `OPENAI_API_KEY` with your OpenAI API key.
4. Copy the deployed Worker URL.
5. In `index.html`, replace `PASTE_YOUR_CLOUDFLARE_WORKER_URL_HERE` with that URL.
6. Commit the updated `index.html` to GitHub. GitHub Pages will publish it.

The Worker accepts PDF uploads up to 15 MB and supports:
- Summary
- Explain difficult topics
- Generate a quiz
- Extract maritime vocabulary
- Ask a question about the PDF

Files are processed for the request and are not stored by this Worker. The OpenAI API may process uploaded content according to the account's API data controls and applicable terms. Check the provider's current data policy before uploading sensitive material.

## Local data
The PDF Library and vocabulary are stored in the current browser. They do not automatically sync between devices.

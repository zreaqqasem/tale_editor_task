# Tale Editor

A one-paragraph tale editor with OpenAI-powered AI suggestions. Write a short tale, get editorial suggestions, approve or reject them, and submit your polished work.

## Setup

```bash
# Copy env and add your OpenAI API key
cp packages/server/.env.example packages/server/.env
# Edit packages/server/.env and set OPENAI_API_KEY

# Install dependencies
npm install

# Run both server + client concurrently
npm run dev

# Run tests
npm run test
```

- Vite dev server: http://localhost:5173
- API server: http://localhost:3001

## Features

- Single-paragraph editor with 1000 character limit
- AI-powered editorial suggestions (clarity, tone, originality evaluation)
- Approve/reject suggestions with keyboard navigation (arrows, Enter, Esc)
- Idempotent apply logic
- Iteration tracking

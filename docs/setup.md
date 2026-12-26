# TextDoctor – Setup Guide

## 1. Local development

```bash
cd frontend
npx serve -p 3000
```

Open http://localhost:3000

## 2. Supabase project

1. Create project at supabase.com
2. Enable Email auth
3. Copy Project URL + anon key
4. Set them via Netlify env vars or inject:

```html
<script>
  window.__ENV__ = {
    SUPABASE_URL: '...',
    SUPABASE_ANON_KEY: '...'
  };
</script>
```

## 3. Database migrations

Run SQL files in `supabase/migrations/` in order via Supabase SQL editor or CLI.

## 4. Edge Functions

```bash
supabase functions deploy ai-check-text
# ... deploy other functions
```

Set secrets:

```bash
supabase secrets set AI_PROVIDER_API_KEY=sk-...
```

## 5. Netlify

- Connect GitHub repo
- Publish directory: `frontend`
- Add env vars (SUPABASE_URL, SUPABASE_ANON_KEY)
- Deploy

## Security notes

- Never put service-role key or AI keys in frontend code.
- Enable RLS on all tables.
- Validate all inputs on Edge Functions.

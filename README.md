# TextDoctor

**Your Text. Perfected by AI.**  
**Matningizni mukammallashtiring.**

AI-powered multilingual writing assistant supporting **Uzbek (Latin & Cyrillic)**, **English**, and **Russian**.

## Current Status (Phase 1–3 foundation)

✅ Project structure  
✅ Design system (Dark / Light themes)  
✅ Landing page (i18n: uz / en / ru)  
✅ Authentication pages (login / register) + Supabase-ready auth module  
✅ Main text checker with Uzbek Latin/Cyrillic rule engine  
✅ Correction cards, apply/ignore, stats  
✅ Responsive layout + sidebar  

🔄 Next phases: full AI Edge Functions, document processing, admin panel, history, deployment.

## Tech Stack

- Frontend: HTML5, CSS3, Vanilla JS (ES modules)
- Backend: Supabase (Auth, PostgreSQL, Edge Functions, Storage)
- Deploy: Netlify + GitHub

## Quick Start (local)

1. Open `frontend/` with any static server, e.g.:

```bash
cd frontend
npx serve .
# or
python -m http.server 3000
```

2. Visit `http://localhost:3000`

Demo auth works without Supabase (stores user in localStorage).

## Configure Supabase

1. Create a project at https://supabase.com
2. Copy URL and anon key into environment / `window.__ENV__`
3. Apply migrations from `supabase/migrations/`
4. Deploy Edge Functions from `supabase/functions/`

See `docs/setup.md` for full instructions.

## Project Structure

See the master prompt / `docs/` for the complete architecture.

## License

Proprietary – TextDoctor project.

# Hobby Barbershop

React, TypeScript, Vite, Tailwind CSS v4, Supabase.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build
```

Copy `.env.example` to `.env.local` when Supabase is added in Phase 3. Only the
public anon key goes in the frontend. Never add the service-role key.

## Build phases

1. Foundation and layout shell (this phase)
2. Landing page sections
3. Supabase schema, Row Level Security, typed client
4. Dynamic services and gallery
5. Authentication, profiles, role-based routes
6. Online booking with conflict prevention
7. Customer dashboard
8. Admin dashboard
9. Services, About, Gallery, Visit pages, accessibility and performance pass

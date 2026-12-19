# Nos Noces — plateforme de sites de mariage

Next.js 15 + Supabase (base, comptes, règles d'accès) + Cloudflare R2 (photos).

## Ce qu'il y a dedans
- `/{slug}` : le site public d'un mariage, 4 concepts (cinéma, magazine, embarquement, wax)
- `/admin` : espace admin (super-admin = josuekristo5@gmail.com, mariés, organisateurs)
- RSVP par code invité personnel (lien `/{slug}?code=XXXX`), export CSV, envoi WhatsApp
- `/demo` : mariage d'exemple (code invité de test : `DEMO2027`)

## Mise en ligne (Vercel)
1. Pousser ce dossier sur un dépôt GitHub, puis Vercel > Add New > Project > importer le dépôt.
2. Ajouter les variables R2 de `.env.example` dans Vercel (Settings > Environment Variables).
3. Déployer.

## Supabase : à régler une fois
Dashboard Supabase > Authentication > URL Configuration :
- Site URL : l'adresse Vercel (ex. `https://nos-noces.vercel.app`)
- Redirect URLs : `https://nos-noces.vercel.app/**`

## Cloudflare R2 : bucket du cousin
1. R2 > Create bucket (ex. `mariage-photos`).
2. Settings > Public access : activer l'URL `r2.dev` (ou brancher un domaine) → c'est `R2_PUBLIC_URL`.
3. R2 > Manage API tokens > Create token, permission *Object Read & Write* limitée à ce bucket
   → `R2_ACCESS_KEY_ID` et `R2_SECRET_ACCESS_KEY`. L'Account ID est affiché sur la page R2.
4. Settings > CORS policy du bucket :
```json
[{ "AllowedOrigins": ["https://nos-noces.vercel.app", "http://localhost:3000"],
   "AllowedMethods": ["PUT", "GET"], "AllowedHeaders": ["Content-Type"], "MaxAgeSeconds": 3600 }]
```

## Premier lancement
1. Aller sur `/admin/login` > Créer un compte avec josuekristo5@gmail.com, confirmer l'email → super-admin.
2. `+ Nouveau mariage`, remplir les onglets, passer en « Publié ».
3. Les mariés créent leur compte, puis onglet Accès > ajouter leur email.

## Développement local
```
npm install
npm run dev
```

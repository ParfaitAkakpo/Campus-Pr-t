# CampusPrêt

Application Web de gestion des prêts de matériel informatique du cégep.
Projet de synthèse du cours Programmation avancée (420-VA9-LP).

## Technologies

- Next.js 16 (App Router) avec React et TypeScript
- Tailwind CSS 4
- Prisma 7 avec une base PostgreSQL hébergée (Prisma Postgres)
- GitHub et Vercel

## Lancer le projet en local

Prérequis : Node.js 20 ou plus récent, npm et une base PostgreSQL (par exemple Prisma Postgres).

1. Installer les dépendances (le client Prisma est généré automatiquement) :

   ```bash
   npm install
   ```

2. Créer un fichier `.env` à la racine avec l'adresse de la base :

   ```
   DATABASE_URL="postgres://utilisateur:motdepasse@hote:5432/base"
   ```

   Ce fichier contient un secret : il est ignoré par Git et ne doit jamais être publié.

3. Créer les tables, puis ajouter les données de départ :

   ```bash
   npx prisma migrate deploy --config prisma7.config.ts
   npx prisma db seed --config prisma7.config.ts
   ```

4. Lancer le serveur de développement :

   ```bash
   npm run dev
   ```

   Ouvrir ensuite http://localhost:3000 dans le navigateur.

## Pages

| Route | Contenu |
|---|---|
| `/` | Catalogue du matériel et disponibilité |
| `/equipements` | Gestion des équipements (ajout, modification, suppression) |
| `/emprunts` | Gestion des emprunts et des retours |
| `/apropos` | Développeur et technologies |

## Organisation du code

- `app/` : pages (composants serveur) et composants React (`app/components/`)
- `app/actions.ts` : Server Actions (création, modification, suppression, prêt, retour)
- `prisma/schema.prisma` : modèles Equipement et Emprunt (relation 1:n)
- `prisma/migrations/` : migrations de la base
- `prisma/seed.ts` : données de départ
- `prisma7.config.ts` : configuration des commandes Prisma
- `lib/prisma.ts` : connexion à la base
- `lib/requetes.ts` : lectures dans la base
- `lib/regles.ts` : règles de gestion RG-01 à RG-08 (disponibilité, validations)
- `lib/types.ts` : types utilisés par les composants
- `docs/` : analyse (Analyse_CampusPret.pdf), croquis, document de synthèse (CampusPret_Document_synthese.pdf) et captures des tests (`docs/captures/`)

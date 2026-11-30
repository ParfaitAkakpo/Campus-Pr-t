// Connexion unique à la base de données, utilisée par tout le site.
// L'adresse de la base vient de la variable d'environnement DATABASE_URL
// (fichier .env en local, réglages du projet sur Vercel).
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

// L'adresse fournie par Prisma Postgres se termine par sslmode=require.
// La bibliothèque pg traite déjà « require » comme « verify-full » (connexion chiffrée
// et certificat vérifié), mais affiche un avertissement car ce sens changera.
// On écrit donc verify-full directement : même sécurité, sans avertissement.
const adresse = (process.env.DATABASE_URL ?? "").replace("sslmode=require", "sslmode=verify-full");

const adapter = new PrismaPg({ connectionString: adresse });

export const prisma = new PrismaClient({ adapter });

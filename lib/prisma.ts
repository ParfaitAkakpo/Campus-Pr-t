// Connexion unique à la base de données, utilisée par tout le site.
// L'adresse de la base vient de la variable d'environnement DATABASE_URL
// (fichier .env en local, réglages du projet sur Vercel).
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL ?? "" });

export const prisma = new PrismaClient({ adapter });

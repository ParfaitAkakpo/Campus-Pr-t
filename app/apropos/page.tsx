import type { Metadata } from "next";

export const metadata: Metadata = { title: "À propos - CampusPrêt" };

const technologies = [
  { nom: "Next.js (App Router)", role: "Pages, navigation et composants serveur" },
  { nom: "React et TypeScript", role: "Composants, props, état et formulaires" },
  { nom: "Tailwind CSS", role: "Mise en forme et affichage adaptable" },
  { nom: "Prisma et PostgreSQL", role: "Accès à la base de données hébergée (Server Actions)" },
  { nom: "GitHub et Vercel", role: "Code source et mise en ligne" },
];

export default function APropos() {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <h1 className="text-3xl font-bold">À propos</h1>
      <p className="text-gray-700">
        CampusPrêt est une application Web de gestion des prêts de matériel informatique pour le service de prêt du
        cégep. Elle a été réalisée dans le cadre du projet de synthèse du cours Programmation avancée (420-VA9-LP).
      </p>
      <p>
        <span className="font-semibold">Développeur :</span> Irénée Parfait Akakpo
      </p>
      <div>
        <h2 className="mb-3 text-xl font-semibold">Technologies utilisées</h2>
        <ul className="flex flex-col gap-2">
          {technologies.map((t) => (
            <li key={t.nom} className="rounded-md border border-gray-200 bg-white p-3">
              <span className="font-medium">{t.nom}</span> : {t.role}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

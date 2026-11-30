"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Barre de navigation affichée sur toutes les pages (placée dans layout.tsx).
// Composant client : usePathname() donne l'adresse de la page affichée,
// ce qui permet de mettre en évidence le lien actif.
const liens = [
  { href: "/", texte: "Catalogue" },
  { href: "/equipements", texte: "Équipements" },
  { href: "/emprunts", texte: "Emprunts" },
  { href: "/apropos", texte: "À propos" },
];

export default function Navigation() {
  const cheminActuel = usePathname();

  return (
    <header className="bg-blue-900 text-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <Link href="/" className="text-xl font-bold">
          CampusPrêt
        </Link>
        <ul className="flex flex-wrap gap-2">
          {liens.map((lien) => {
            const actif = cheminActuel === lien.href;
            return (
              <li key={lien.href}>
                <Link
                  href={lien.href}
                  aria-current={actif ? "page" : undefined}
                  className={
                    actif
                      ? "rounded-md bg-white px-3 py-1 font-semibold text-blue-900"
                      : "rounded-md px-3 py-1 hover:bg-blue-800"
                  }
                >
                  {lien.texte}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}

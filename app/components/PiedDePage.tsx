import Link from "next/link";

// Pied de page affiché sur toutes les pages (placé dans layout.tsx).
const liens = [
  { href: "/", texte: "Catalogue" },
  { href: "/equipements", texte: "Équipements" },
  { href: "/emprunts", texte: "Emprunts" },
  { href: "/apropos", texte: "À propos" },
];

export default function PiedDePage() {
  return (
    <footer className="mt-8 bg-blue-900 text-blue-100">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-white">CampusPrêt</p>
          <p className="mt-1 text-sm">Service de prêt de matériel informatique du Cégep de La Pocatière.</p>
        </div>

        <nav aria-label="Pied de page">
          <p className="font-semibold text-white">Pages</p>
          <ul className="mt-2 flex flex-col gap-1 text-sm">
            {liens.map((lien) => (
              <li key={lien.href}>
                <Link href={lien.href} className="hover:text-white hover:underline">
                  {lien.texte}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="text-sm">
          <p className="font-semibold text-white">Projet de synthèse</p>
          <p className="mt-2">Programmation avancée (420-VA9-LP)</p>
          <p>Réalisé par Irénée Parfait Akakpo</p>
        </div>
      </div>
      <p className="border-t border-white/15 py-3 text-center text-xs">
        © {new Date().getFullYear()} CampusPrêt - Cégep de La Pocatière
      </p>
    </footer>
  );
}

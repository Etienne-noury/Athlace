import type { ReactNode } from 'react';
import { peoplePhoto } from '@/lib/photos';

/** Gabarit des pages Connexion / Inscription : photo + accroche à gauche, formulaire sur crème à droite. */
export function AuthShell({ children }: { children: ReactNode }) {
  const photo = peoplePhoto('connexion');
  return (
    <section className="grid min-h-[calc(100svh-5rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="relative hidden overflow-hidden bg-bleu-athlace lg:block">
        {photo && <img src={photo.src} alt="" className="absolute inset-0 h-full w-full object-cover" />}
        <div className="absolute inset-0 bg-bleu-athlace/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-bleu-athlace/90 via-transparent to-transparent" />
        <img src="/logos/wordmark-creme.png" alt="Athlace" className="absolute left-12 top-12 h-8 w-auto" />
        <div className="absolute bottom-14 left-12 right-12 text-creme">
          <p className="font-black leading-none tracking-[-0.02em] text-5xl xl:text-6xl mb-5">Trouve ta place.</p>
          <p className="max-w-[40ch] text-lg">Tes clubs favoris, tes demandes d’essai et tes alertes, au même endroit.</p>
        </div>
      </div>
      <div className="flex items-center justify-center bg-creme px-4 py-12 lg:px-16">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </section>
  );
}

/** Champ mot de passe avec bouton afficher / masquer. */
export { PasswordField } from './PasswordField';

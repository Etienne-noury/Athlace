import { Link } from 'react-router-dom';
import { JOURNAL_TUTORIALS, isTutorialPublished, type JournalTutorial } from '@/data/journal';
import { useIsAdmin } from '@/hooks/useIsAdmin';

/**
 * « Prise en main » : tutos d'utilisation d'Athlace, dans un cadre au titre posé sur le trait.
 * Un tuto non produit (sans vidéo ni article) n'apparaît qu'aux admins, avec son emplacement à remplir.
 */
export function OnboardingTutorials({ audience }: { audience?: JournalTutorial['audience'] }) {
  const isAdmin = useIsAdmin();
  const tutorials = JOURNAL_TUTORIALS.filter((t) => (!audience || t.audience === audience) && (isAdmin || isTutorialPublished(t)));
  if (tutorials.length === 0) return null;

  return (
    <section className="bg-nuit text-creme border-t border-creme/10 py-16 lg:py-24">
      <div className="container mx-auto px-4">
        <div className="relative border-2 border-creme/40 px-5 pb-8 pt-12 lg:px-10 lg:pb-12 lg:pt-16">
          <h2 className="absolute -top-[0.6em] left-4 bg-nuit px-3 font-black leading-none text-[length:var(--text-section)] lg:left-8">
            Prise en main
          </h2>
          <p className="max-w-[52ch] text-lg text-creme/80">
            Les pas à pas pour bien utiliser Athlace et faire vivre la fiche de ton club.
          </p>
          <ul className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {tutorials.map((tuto) => {
              const published = isTutorialPublished(tuto);
              const to = tuto.articleId ? `/blog/${tuto.articleId}/` : tuto.href;
              return (
                <li key={tuto.id}>
                  {tuto.videoUrl ? (
                    <div className="aspect-video overflow-hidden rounded-md bg-nuit">
                      <iframe src={tuto.videoUrl} title={tuto.title} className="h-full w-full" loading="lazy" allowFullScreen />
                    </div>
                  ) : (
                    <div className="flex aspect-video items-center justify-center rounded-md border-2 border-dashed border-creme/40 p-4 text-center text-sm text-creme/70">
                      Emplacement vidéo ou capture (16:9), à produire
                    </div>
                  )}
                  <p className="mt-4 flex flex-wrap items-center gap-2 text-sm font-bold text-lime">
                    {tuto.audience === 'Club' ? 'Pour les clubs' : 'Pour les sportifs'}
                    {tuto.soon && <span className="rounded-md bg-lime px-2 py-0.5 text-xs text-nuit">Bientôt</span>}
                    {!published && <span className="rounded-md bg-creme px-2 py-0.5 text-xs text-nuit">Admin</span>}
                  </p>
                  <h3 className="mt-1 font-black text-xl leading-snug">{tuto.title}</h3>
                  <Link to={to} className="mt-3 inline-block text-sm font-bold underline decoration-lime decoration-2 underline-offset-4 hover:text-lime">
                    {tuto.action}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

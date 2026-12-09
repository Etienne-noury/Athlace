import { Link } from 'react-router-dom';
import { useState, type ReactNode } from 'react';
import { PageTitle } from '@/components/PageTitle';
import {
  JOURNAL_ARTICLES,
  JOURNAL_CATEGORIES,
  JOURNAL_TUTORIALS,
  filterJournalArticles,
  isTutorialPublished,
  type JournalArticle,
} from '@/data/journal';
import { getPopularDisciplines } from '@/data/disciplines';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { useIsAdmin } from '@/hooks/useIsAdmin';
import { sportCover } from '@/lib/photos';
import { cn } from '@/lib/utils';

/** Numéro d'entrée du carnet : l'ordre des articles du journal (hors guides). */
const STORIES = JOURNAL_ARTICLES.filter((a) => !a.guide);
const entryNumber = (post: JournalArticle) => String(STORIES.findIndex((a) => a.id === post.id) + 1).padStart(2, '0');

const SPORTS_TO_UNDERSTAND = getPopularDisciplines(12)
  .map((d) => ({ id: d.id, name: d.name, photo: sportCover(d.id) }))
  .filter((d) => d.photo);

/** Bloc encore vide : visible uniquement des admins, avec un cadre pointillé et une mention. */
function AdminDraft({ isAdmin, children, note }: { isAdmin: boolean; children: ReactNode; note: string }) {
  if (!isAdmin) return null;
  return (
    <div className="relative outline-dashed outline-2 outline-offset-[-10px] outline-lime">
      <p className="absolute right-4 top-4 z-10 rounded-md bg-lime px-3 py-1 text-xs font-bold text-nuit">
        Visible par les admins : {note}
      </p>
      {children}
    </div>
  );
}

/** Emplacement d'image ou de vidéo à remplir (vue admin). */
function Slot({ label, className }: { label: string; className?: string }) {
  return (
    <div className={cn('flex items-center justify-center rounded-md border-2 border-dashed border-current p-4 text-center text-sm opacity-60', className)}>
      {label}
    </div>
  );
}

function EntryMeta({ post, className }: { post: JournalArticle; className?: string }) {
  return (
    <div className={className}>
      <span className="block text-sm font-bold">{post.category}</span>
      {post.date && <time className="block text-sm text-nuit/70">{post.date}</time>}
    </div>
  );
}

export default function Blog() {
  const isAdmin = useIsAdmin();
  const [category, setCategory] = useState<typeof JOURNAL_CATEGORIES[number]>('Tous');
  const posts = filterJournalArticles(category);
  const stories = posts.filter((p) => !p.guide);
  const guides = posts.filter((p) => p.guide);
  const [lead, ...others] = stories;
  const side = others.slice(0, 2);
  const rest = others.slice(2);
  const everything = category === 'Tous';
  const tutorials = JOURNAL_TUTORIALS.filter((t) => isAdmin || isTutorialPublished(t));

  return (
    <Layout>
      <PageTitle title="Le journal d'Athlace" description="Actualités, guides et conseils autour de la pratique sportive en club." />

      {/* Ouverture : le carnet, sur le bleu de la marque, avec le « A » d'Atlas en filigrane */}
      <section className="relative overflow-hidden bg-bleu-athlace text-creme">
        <img
          src="/brand/motif-A-filigrane.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 right-[-4%] h-[130%] w-auto opacity-[0.18] select-none"
        />
        <div className="relative container mx-auto px-4 pt-16 pb-14 lg:pt-24 lg:pb-20">
          <h1 className="font-black leading-[0.98] tracking-[-0.025em] text-[length:var(--text-display)] max-w-[11ch]">
            Le journal d’Athlace
          </h1>
          <p className="mt-6 max-w-[44ch] text-[length:var(--text-lead)] leading-relaxed text-creme/90">
            Actualités, guides et conseils autour de la pratique sportive en club.
          </p>
        </div>

        {/* Sommaire : les rubriques comme une table des matières */}
        <div className="relative border-t border-creme/20">
          <nav aria-label="Rubriques du journal" className="container mx-auto px-4">
            <ul className="-mb-px flex gap-6 overflow-x-auto lg:gap-10">
              {JOURNAL_CATEGORIES.map((rubrique) => {
                const count = filterJournalArticles(rubrique).length;
                const active = category === rubrique;
                return (
                  <li key={rubrique} className="shrink-0">
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCategory(rubrique)}
                      className={cn(
                        'flex items-baseline gap-2 border-b-[3px] py-4 text-[15px] transition-colors',
                        active ? 'border-lime font-bold text-creme' : 'border-transparent font-light text-creme/80 hover:border-creme/50 hover:text-creme',
                      )}
                    >
                      {rubrique}
                      <span className="text-xs text-creme/60">{count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </section>

      {/* À la une : un chapitre ouvert en grand, deux entrées en marge */}
      <section className="bg-creme py-14 lg:py-20">
        <div className="container mx-auto px-4">
          {lead ? (
            <div className="grid gap-10 border-t-2 border-nuit pt-8 lg:grid-cols-12 lg:gap-8 lg:pt-10">
              <article className={side.length ? 'lg:col-span-7' : 'lg:col-span-12'}>
                <div className="flex items-end gap-6">
                  <span aria-hidden className="font-black leading-none text-bleu-athlace text-[length:var(--text-display)]">{entryNumber(lead)}</span>
                  <EntryMeta post={lead} className="pb-2" />
                </div>
                <h2 className="mt-6 font-black leading-[1.05] tracking-[-0.015em] text-[length:var(--text-section)] max-w-[18ch]">
                  <Link to={`/blog/${lead.id}/`} className="hover:text-bleu-athlace transition-colors">{lead.title}</Link>
                </h2>
                <p className="mt-5 max-w-[52ch] text-[length:var(--text-lead)] leading-relaxed text-nuit/80">{lead.excerpt}</p>
                <Button asChild size="lg" className="mt-8 !rounded-md">
                  <Link to={`/blog/${lead.id}/`}>Lire l’article</Link>
                </Button>
              </article>

              {side.length > 0 && (
                <ul className="lg:col-span-4 lg:col-start-9 lg:border-l lg:border-nuit/20 lg:pl-8">
                  {side.map((post) => (
                    <li key={post.id} className="border-t border-nuit/20 first:border-t-0">
                      <Link to={`/blog/${post.id}/`} className="group block py-6">
                        <span aria-hidden className="font-black text-2xl text-nuit/25 group-hover:text-bleu-athlace transition-colors">{entryNumber(post)}</span>
                        <span className="mt-2 block font-black text-xl leading-snug group-hover:text-bleu-athlace transition-colors">{post.title}</span>
                        <EntryMeta post={post} className="mt-3" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            guides.length === 0 && (
              <p role="status" className="border-t-2 border-nuit py-16 text-lg text-nuit/75">Bientôt de nouveaux articles dans cette rubrique.</p>
            )
          )}
        </div>
      </section>

      {/* Prise en main d'Athlace : un cadre façon carnet, le titre posé sur le trait */}
      {everything && tutorials.length > 0 && (
        <section className="bg-creme pb-14 pt-6 lg:pb-20">
          <div className="container mx-auto px-4">
            <div className="relative border-2 border-nuit px-5 pb-8 pt-12 lg:px-10 lg:pb-12 lg:pt-16">
              <h2 className="absolute -top-[0.6em] left-4 bg-creme px-3 font-black leading-none text-[length:var(--text-section)] lg:left-8">
                Prise en main
              </h2>
              <p className="max-w-[52ch] text-lg text-nuit/80">
                Les pas à pas pour bien utiliser Athlace, que tu cherches un club ou que tu en gères un.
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
                        <Slot label="Emplacement vidéo ou capture (16:9), à produire" className="aspect-video text-nuit" />
                      )}
                      <p className="mt-4 flex flex-wrap items-center gap-2 text-sm font-bold text-bleu-athlace">
                        {tuto.audience === 'Club' ? 'Pour les clubs' : 'Pour les sportifs'}
                        {tuto.soon && <span className="rounded-md bg-lime px-2 py-0.5 text-xs text-nuit">Bientôt</span>}
                        {!published && <span className="rounded-md bg-nuit px-2 py-0.5 text-xs text-creme">Admin</span>}
                      </p>
                      <h3 className="mt-1 font-black text-xl leading-snug">{tuto.title}</h3>
                      <Link to={to} className="mt-3 inline-block text-sm font-bold text-nuit underline decoration-bleu-athlace decoration-2 underline-offset-4 hover:text-bleu-athlace">
                        {tuto.action}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Les autres entrées du carnet */}
      {rest.length > 0 && (
        <section className="bg-creme pb-14 lg:pb-20">
          <div className="container mx-auto px-4">
            <ol className="border-t border-nuit/20">
              {rest.map((post) => (
                <li key={post.id} className="border-b border-nuit/20">
                  <Link to={`/blog/${post.id}/`} className="group grid gap-2 py-7 sm:grid-cols-12 sm:gap-8 lg:py-9">
                    <span aria-hidden className="font-black text-3xl leading-none text-nuit/25 transition-colors group-hover:text-bleu-athlace sm:col-span-2">
                      {entryNumber(post)}
                    </span>
                    <EntryMeta post={post} className="sm:col-span-3" />
                    <span className="sm:col-span-7">
                      <span className="block font-black text-xl leading-snug lg:text-2xl group-hover:text-bleu-athlace transition-colors">{post.title}</span>
                      <span className="mt-2 block max-w-[60ch] text-nuit/75">{post.excerpt}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Comprendre un sport : une bande qui défile à la main, vers les fiches de chaque sport */}
      {everything && (
        <section className="bg-blanc py-14 lg:py-20">
          <div className="container mx-auto px-4">
            <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <h2 className="font-black leading-[1.05] text-[length:var(--text-section)] max-w-[14ch]">Comprendre un sport</h2>
              <p className="max-w-[40ch] text-nuit/75">Le principe, les règles et le matériel, sport par sport.</p>
            </div>
            <ul className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4">
              {SPORTS_TO_UNDERSTAND.map((sport) => (
                <li key={sport.id} className="w-44 shrink-0 snap-start sm:w-56">
                  <Link to={`/sports/${sport.id}/#comprendre`} className="group block">
                    <div className="aspect-[3/4] overflow-hidden rounded-md bg-nuit">
                      <img src={sport.photo!.src} alt="" loading="lazy" className="h-full w-full object-cover transition-opacity group-hover:opacity-85" />
                    </div>
                    <span className="mt-3 block font-black text-lg group-hover:text-bleu-athlace transition-colors">{sport.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Les guides : les repères à garder sous la main */}
      {guides.length > 0 && (
        <section className="bg-nuit py-14 text-creme lg:py-20">
          <div className="container mx-auto px-4">
            <h2 className="font-black leading-[1.05] text-[length:var(--text-section)] mb-10 max-w-[14ch]">Les guides</h2>
            <ul className="grid gap-px overflow-hidden rounded-md bg-creme/15 md:grid-cols-3">
              {guides.map((guide) => (
                <li key={guide.id} className="bg-nuit">
                  <Link to={`/blog/${guide.id}/`} className="group flex h-full flex-col p-6 transition-colors hover:bg-creme/5 lg:p-8">
                    <span className="text-sm font-bold text-lime">{guide.category}</span>
                    <span className="mt-6 font-black text-2xl leading-tight group-hover:underline decoration-lime decoration-2 underline-offset-4">{guide.title}</span>
                    <span className="mt-3 text-creme/80">{guide.excerpt}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Propositions de rubriques, en attente de contenu : vue admin uniquement */}
      {everything && (
        <>
          <AdminDraft isAdmin={isAdmin} note="rubrique à alimenter (articles avec photo)">
            <section className="bg-bleu-athlace py-14 text-creme lg:py-20">
              <div className="container mx-auto px-4">
                <h2 className="font-black leading-[1.05] text-[length:var(--text-section)] mb-10">Récits de clubs</h2>
                <div className="grid gap-10 md:grid-cols-2">
                  {[1, 2].map((n) => (
                    <div key={n} className="grid gap-5 border-b border-creme/30 pb-10 sm:grid-cols-2">
                      <Slot label="Photo du club (3:2)" className="aspect-[3/2] text-creme" />
                      <div>
                        <p className="font-black text-xl">Titre du récit</p>
                        <p className="mt-2 text-creme/80">Un club raconte sa saison, son équipe, ses bénévoles.</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </AdminDraft>

          <AdminDraft isAdmin={isAdmin} note="rubrique à alimenter (vidéos)">
            <section className="bg-creme py-14 lg:py-20">
              <div className="container mx-auto px-4">
                <div className="mb-10 flex items-end gap-6">
                  <h2 className="shrink-0 font-black leading-[1.05] text-[length:var(--text-section)]">En images</h2>
                  <span aria-hidden className="mb-3 h-0.5 flex-1 bg-nuit" />
                </div>
                <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)] lg:grid-rows-2">
                  <Slot label="Vidéo principale (16:9)" className="aspect-video text-nuit lg:row-span-2 lg:aspect-auto" />
                  {[1, 2, 3, 4].map((n) => <Slot key={n} label="Vidéo (16:9)" className="aspect-video text-nuit" />)}
                </div>
              </div>
            </section>
          </AdminDraft>
        </>
      )}

      {/* Fin de lecture : passer de la page au terrain */}
      <section className="bg-creme py-14 lg:py-20">
        <div className="container mx-auto flex flex-col items-start justify-between gap-6 px-4 md:flex-row md:items-end">
          <h2 className="font-black leading-[1.05] text-[length:var(--text-section)] max-w-[16ch]">Le reste s’écrit sur le terrain.</h2>
          <Button asChild size="lg" variant="secondary" className="!rounded-md">
            <Link to="/clubs/">Trouver un club</Link>
          </Button>
        </div>
      </section>
    </Layout>
  );
}

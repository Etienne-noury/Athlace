import { Link } from 'react-router-dom';
import { useState } from 'react';
import { PageTitle } from '@/components/PageTitle';
import { JOURNAL_ARTICLES, JOURNAL_CATEGORIES, filterJournalArticles, type JournalArticle } from '@/data/journal';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/** Numéro d'entrée du carnet : l'ordre du journal, toutes rubriques confondues. */
const STORIES = JOURNAL_ARTICLES.filter((a) => !a.guide);
const entryNumber = (post: JournalArticle) =>
  String(STORIES.findIndex((a) => a.id === post.id) + 1).padStart(2, '0');

export default function Blog() {
  const [category, setCategory] = useState<typeof JOURNAL_CATEGORIES[number]>('Tous');
  const posts = filterJournalArticles(category);
  const stories = posts.filter((p) => !p.guide);
  const guides = posts.filter((p) => p.guide);
  const [lead, ...rest] = stories;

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

        {/* Sommaire : les rubriques comme une table des matières, à plat, soulignées */}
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

      {/* Le carnet de route : la première entrée ouverte en grand, les suivantes en lignes */}
      <section className="bg-creme py-14 lg:py-20">
        <div className="container mx-auto px-4">
          {lead && (
            <article className="grid gap-6 border-t-2 border-nuit pt-8 lg:grid-cols-12 lg:gap-8 lg:pt-10">
              <div className="lg:col-span-3">
                <span aria-hidden className="block font-black leading-none text-bleu-athlace text-[length:var(--text-display)]">
                  {entryNumber(lead)}
                </span>
                <p className="mt-4 text-sm font-bold text-nuit">{lead.category}</p>
                {lead.date && <p className="text-sm text-nuit/70"><time>{lead.date}</time></p>}
              </div>
              <div className="lg:col-span-8 lg:col-start-5">
                <h2 className="font-black leading-[1.05] tracking-[-0.015em] text-[length:var(--text-section)]">
                  <Link to={`/blog/${lead.id}/`} className="hover:text-bleu-athlace transition-colors">{lead.title}</Link>
                </h2>
                <p className="mt-5 max-w-[56ch] text-[length:var(--text-lead)] leading-relaxed text-nuit/80">{lead.excerpt}</p>
                <Button asChild size="lg" className="mt-8 !rounded-md">
                  <Link to={`/blog/${lead.id}/`}>Lire l’article</Link>
                </Button>
              </div>
            </article>
          )}

          {rest.length > 0 && (
            <ol className="mt-14 border-t border-nuit/20 lg:mt-20">
              {rest.map((post) => (
                <li key={post.id} className="border-b border-nuit/20">
                  <Link
                    to={`/blog/${post.id}/`}
                    className="group grid gap-2 py-7 sm:grid-cols-12 sm:gap-8 lg:py-9"
                  >
                    <span aria-hidden className="font-black text-3xl leading-none text-nuit/25 transition-colors group-hover:text-bleu-athlace sm:col-span-2">
                      {entryNumber(post)}
                    </span>
                    <span className="sm:col-span-3">
                      <span className="block text-sm font-bold">{post.category}</span>
                      {post.date && <time className="block text-sm text-nuit/70">{post.date}</time>}
                    </span>
                    <span className="sm:col-span-7">
                      <span className="block font-black text-xl leading-snug lg:text-2xl group-hover:text-bleu-athlace transition-colors">{post.title}</span>
                      <span className="mt-2 block max-w-[60ch] text-nuit/75">{post.excerpt}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}

          {posts.length === 0 && (
            <p role="status" className="border-t-2 border-nuit py-16 text-lg text-nuit/75">Bientôt de nouveaux articles dans cette rubrique.</p>
          )}
        </div>
      </section>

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

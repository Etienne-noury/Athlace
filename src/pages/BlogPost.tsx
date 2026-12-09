import { Link, useParams } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { ArrowLeft } from 'lucide-react';
import { PageTitle } from '@/components/PageTitle';
import { JOURNAL_ARTICLES, getJournalArticle } from '@/data/journal';
import { JournalGuide } from '@/components/journal/JournalGuide';
import { FurtherReading } from '@/components/journal/FurtherReading';

export default function BlogPost() {
  const { id } = useParams<{ id: string }>();
  const post = getJournalArticle(id);
  if (post?.guide) return <JournalGuide slug={post.id} />;
  const index = post ? JOURNAL_ARTICLES.filter((a) => !a.guide).findIndex((a) => a.id === post.id) : -1;

  return (
    <Layout>
      <PageTitle title={post?.title ?? 'Article'} />
      {/* Ouverture de chapitre : numéro d'entrée, rubrique et date en marge, titre en grand */}
      <section className="bg-creme">
        <div className="container mx-auto px-4 pt-8 pb-12 lg:pt-10 lg:pb-16">
          <Link to="/blog/" className="inline-flex items-center gap-2 text-sm font-bold text-nuit hover:text-bleu-athlace">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Retour au journal
          </Link>
          <div className="mt-10 grid gap-6 border-t-2 border-nuit pt-8 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-3">
              {index >= 0 && (
                <span aria-hidden className="block font-black leading-none text-bleu-athlace text-[length:var(--text-display)]">
                  {String(index + 1).padStart(2, '0')}
                </span>
              )}
              {post && <p className="mt-4 text-sm font-bold">{post.category}</p>}
              {post?.date && <p className="text-sm text-nuit/70"><time>{post.date}</time></p>}
            </div>
            <h1 className="lg:col-span-8 lg:col-start-5 font-black leading-[1.02] tracking-[-0.02em] text-[length:var(--text-display)] min-w-0">
              {post?.title || 'Article'}
            </h1>
          </div>
        </div>
      </section>
      <section className="container mx-auto px-4 py-12 lg:py-16">
        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7 lg:col-start-5">
            {post?.excerpt && <p className="text-[length:var(--text-lead)] font-bold leading-relaxed mb-8">{post.excerpt}</p>}
            <p className="text-lg leading-[1.75] text-nuit/85">
              {post?.content || 'Cet article sera bientôt disponible.'}
            </p>
            {post && <FurtherReading link={post.further} />}
          </div>
        </div>
      </section>
    </Layout>
  );
}

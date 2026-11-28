import { cn } from '@/lib/utils';
import { useState } from 'react';
import { useAvailableDisciplines } from '@/hooks/useAvailableDisciplines';
import { sportCover } from '@/lib/photos';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { SearchAutocomplete } from '@/components/search/SearchAutocomplete';
import { DisciplineFilter } from '@/components/filters/DisciplineFilter';
import { getParentDisciplines, getPopularDisciplines } from '@/data/disciplines';

type HeroPhoto = { id: string; name: string; photo?: { src: string } };

function PhotoRow({ items, reverse }: { items: HeroPhoto[]; reverse?: boolean }) {
  return (
    <div className={cn('flex h-full w-max gap-3 athlace-marquee', reverse && 'athlace-marquee--reverse')}>
      {[...items, ...items].map((d, i) => (
        <div key={`${d.id}-${i}`} className="relative h-full w-[46vw] sm:w-[34vw] lg:w-[22vw] shrink-0 overflow-hidden rounded-2xl">
          <img src={d.photo!.src} alt="" loading={i < 4 ? 'eager' : 'lazy'} className="h-full w-full object-cover" />
          <span className="absolute bottom-3 left-3 rounded-pill bg-nuit/50 px-3 py-1 text-xs font-bold text-creme backdrop-blur-sm">
            {d.name}
          </span>
        </div>
      ))}
    </div>
  );
}

// Sports illustrés dans le carrousel (liste fixe, indépendante des clubs publiés : ce sont des photos d'ambiance).
const HERO_PHOTOS: HeroPhoto[] = getPopularDisciplines(24)
  .map((d) => ({ id: d.id, name: d.name, photo: sportCover(d.id) }))
  .filter((d) => d.photo)
  .slice(0, 16);
const ROW_A = HERO_PHOTOS.filter((_, i) => i % 2 === 0);
const ROW_B = HERO_PHOTOS.filter((_, i) => i % 2 === 1);

export function HeroSection() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDiscipline, setSelectedDiscipline] = useState('all');
  const [selectedSub, setSelectedSub] = useState('all');
  const [aroundMe, setAroundMe] = useState(false);

  // Get parent disciplines organized by category
  const parentDisciplines = getParentDisciplines();
  const avail = useAvailableDisciplines();

  // Les 5 sports disponibles avec le plus de clubs ; repli sur l'ordre de l'arborescence tant que les données ne sont pas chargées.
  const ranked = parentDisciplines
    .map((d) => ({ id: d.id, clubs: avail.sportCount(d.id) }))
    .filter((d) => d.clubs > 0)
    .sort((a, b) => b.clubs - a.clubs)
    .map((d) => parentDisciplines.find((p) => p.id === d.id)!);
  const popularSports = (ranked.length ? ranked : parentDisciplines).slice(0, 5);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (aroundMe) params.set('autour', '1');
    else if (searchQuery) params.set('q', searchQuery);
    if (selectedDiscipline !== 'all') params.set('discipline', selectedDiscipline);
    if (selectedSub !== 'all') params.set('sous-discipline', selectedSub);
    navigate(`/clubs/?${params.toString()}`);
  };


  return (
    <section className="relative overflow-hidden bg-bleu-athlace">
      {/* Carrousel de photos en continu */}
      <div aria-hidden="true" className="absolute inset-0 flex flex-col gap-3 py-3">
        <div className="h-1/2 min-h-0"><PhotoRow items={ROW_A} /></div>
        <div className="h-1/2 min-h-0"><PhotoRow items={ROW_B} reverse /></div>
      </div>
      {/* Dégradé bleu par-dessus */}
      <div className="absolute inset-0 bg-gradient-to-b from-bleu-athlace/80 via-bleu-athlace/65 to-bleu-athlace/50" />

      <div className="hero-compact relative container mx-auto px-4 py-20 lg:py-32 min-h-[560px] lg:min-h-[640px] flex items-center">
        <div className="w-full max-w-4xl mx-auto text-center">
          <h1 className="font-sans text-heading-1 md:text-display font-black text-creme mb-8 animate-fade-up">
            Trouve ton club en 2&nbsp;minutes
          </h1>

          <form onSubmit={handleSearch} className="relative z-20 animate-fade-up" style={{ animationDelay: '0.1s' }}>
            <div className="bg-blanc rounded-2xl p-3 shadow-lg">
              <div className="flex flex-col lg:flex-row gap-3">
                <SearchAutocomplete
                  onLocate={() => { setSearchQuery(''); setAroundMe(true); }}
                  aroundActive={aroundMe}
                  onClearAround={() => setAroundMe(false)}
                  className="flex-1 min-w-0 lg:min-w-[220px]"
                  value={searchQuery}
                  onChange={(value) => { setSearchQuery(value); if (value.trim()) setAroundMe(false); }}
                  onPickSport={(id) => { setSelectedDiscipline(id); setSelectedSub('all'); }}
                  placeholder="Ta ville, ton sport ou un club…"
                  inputClassName="pl-12 h-14 text-base border-0 bg-muted focus-visible:ring-primary"
                />
                <DisciplineFilter
                  sport={selectedDiscipline}
                  sub={selectedSub}
                  onSportChange={setSelectedDiscipline}
                  onSubChange={setSelectedSub}
                  showLabels={false}
                  showSub={false}
                  layout="inline"
                  className="w-full lg:w-auto"
                  triggerClassName="h-14 w-full lg:w-64 border-0 bg-muted"
                  contentClassName="z-[2000]"
                />
                <Button type="submit" size="lg" className="h-14 px-8 text-lg font-bold">
                  Rechercher
                </Button>
              </div>
            </div>
          </form>

          {/* Suggestions */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 animate-fade-up" style={{ animationDelay: '0.2s' }}>
            {popularSports.map((d) => {
              const ok = avail.isSportAvailable(d.id);
              return (
                <button
                  key={d.id}
                  type="button"
                  disabled={!ok}
                  onClick={() => ok && navigate(`/clubs/?discipline=${d.id}`)}
                  className={cn(
                    'px-3 py-1.5 rounded-pill bg-nuit/40 backdrop-blur-sm text-creme text-sm font-bold hover:bg-nuit/60 transition-colors',
                    !ok && 'opacity-50 cursor-not-allowed',
                  )}
                >
                  {d.icon} {d.name}
                  {avail.isReady && !ok && <span className="ml-1 opacity-80">· Bientôt</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

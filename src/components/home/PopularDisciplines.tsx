import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { getPopularDisciplines } from '@/data/disciplines';
import { SportsTypoIndex } from '@/components/sports/SportsTypoIndex';

export function PopularDisciplines() {
  const disciplines = getPopularDisciplines(8);

  return (
    <section className="py-16 md:py-24 lg:py-32 bg-blanc">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-10">
          <h2 className="font-sans font-black text-foreground leading-[1.05] text-[length:var(--text-section)]">
            Le sport qui te fait envie.
          </h2>
          <Button asChild variant="outline" className="gap-2">
            <Link to="/sports/">
              Tous les sports
            </Link>
          </Button>
        </div>
        <SportsTypoIndex items={disciplines.map((d) => ({ id: d.id, name: d.name }))} />
      </div>
    </section>
  );
}

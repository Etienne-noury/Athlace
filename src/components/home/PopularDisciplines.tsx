import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getPopularDisciplines } from '@/data/disciplines';
import { SportsTypoIndex } from '@/components/sports/SportsTypoIndex';

export function PopularDisciplines() {
  const disciplines = getPopularDisciplines(8);

  return (
    <section className="py-16 lg:py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-10">
          <h2 className="font-sans text-3xl lg:text-4xl font-black text-foreground">
            Le sport qui te fait envie.
          </h2>
          <Button asChild variant="outline" className="gap-2">
            <Link to="/sports/">
              Tous les sports
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
        <SportsTypoIndex items={disciplines.map((d) => ({ id: d.id, name: d.name }))} />
      </div>
    </section>
  );
}

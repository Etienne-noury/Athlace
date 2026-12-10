import { Layout } from '@/components/layout/Layout';
import { PageTitle } from '@/components/PageTitle';
import { HeroSection } from '@/components/home/HeroSection';
import { HowItWorks } from '@/components/home/HowItWorks';
import { PopularDisciplines } from '@/components/home/PopularDisciplines';
import { FeaturedClubs } from '@/components/home/FeaturedClubs';
import { StatsSection } from '@/components/home/StatsSection';
import { CTASection } from '@/components/home/CTASection';
import { useSiteStats } from '@/hooks/useSiteStats';
import { formatCount } from '@/lib/format-stats';


const Index = () => {
  const { stats, isReady } = useSiteStats();

  return (
    <Layout>
      <PageTitle
        description={
          isReady
            ? `Trouve et compare ${formatCount(stats.clubs)} clubs sportifs en France, issus de ${stats.federations_covered} fédérations sportives agréées, et bientôt inscris-toi en ligne.`
            : 'Trouve et compare les clubs sportifs de France, toutes fédérations agréées confondues, et bientôt inscris-toi en ligne.'
        }
      />
      <HeroSection />
      <HowItWorks />
      <PopularDisciplines />
      <StatsSection />
      <FeaturedClubs />
      <CTASection />
    </Layout>
  );
};


export default Index;

import { Link } from 'react-router-dom';
import { clubFormPath } from '@/lib/club-form-access';
import { Button } from '@/components/ui/button';

export function CTASection() {
  return (
    <section className="py-16 md:py-24 lg:py-32 bg-blanc">
      <div className="container mx-auto px-4">
        <div className="divide-y divide-nuit/15 border-y border-nuit/15">
          <div className="grid gap-6 py-12 lg:grid-cols-12 lg:gap-8 lg:py-16">
            <h2 className="lg:col-span-5 font-sans font-black leading-[1.05] text-[length:var(--text-section)]">
              Vous êtes sportif&nbsp;?
            </h2>
            <div className="lg:col-span-6 lg:col-start-7 space-y-6">
              <p className="text-nuit/75 text-[length:var(--text-lead)] leading-relaxed">
                Créez votre compte gratuit pour enregistrer vos clubs favoris et retrouver en un clic leur lien d’inscription.
              </p>
              <Button asChild size="lg">
                <Link to="/compte/inscription/">Créer mon compte</Link>
              </Button>
            </div>
          </div>

          <div className="grid gap-6 py-12 lg:grid-cols-12 lg:gap-8 lg:py-16">
            <h2 className="lg:col-span-5 font-sans font-black leading-[1.05] text-[length:var(--text-section)]">
              Vous gérez un club&nbsp;?
            </h2>
            <div className="lg:col-span-6 lg:col-start-7 space-y-6">
              <p className="text-nuit/75 text-[length:var(--text-lead)] leading-relaxed">
                Votre fiche existe déjà grâce aux données de votre fédération. Complétez-la gratuitement pour qu’elle soit à
                jour, et découvrez bientôt Athlace Club pour gérer et animer votre club.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link to={clubFormPath()}>Compléter ma fiche</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/pour-les-clubs/">Découvrir l’offre club</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

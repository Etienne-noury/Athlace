import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useClubMediaUrl } from '@/hooks/useClubMediaUrl';
import type { EnrichedClub } from '@/lib/api/enriched-clubs';
import { sportCover } from '@/lib/photos';
import { slugifyDiscipline } from '@/data/disciplines';

/**
 * Visuel d'une carte club, par ordre de préférence :
 * 1. la 1re photo du club (avec son logo en pastille s'il existe) ;
 * 2. sinon son logo, centré proprement sur fond blanc ;
 * 3. sinon une photo d'illustration du sport, signalée comme telle.
 */
export function ClubCardVisual({ club, className, children }: { club: EnrichedClub; className?: string; children?: React.ReactNode }) {
  const [broken, setBroken] = useState(false);
  const [photoBroken, setPhotoBroken] = useState(false);
  const [logoSize, setLogoSize] = useState<{ w: number; h: number } | null>(null);
  const logoUrl = useClubMediaUrl(club.logoUrl ?? null);
  const clubPhotoUrl = useClubMediaUrl(club.row?.photo_urls?.[0] ?? null);
  const logo = logoUrl && !broken ? logoUrl : null;
  const clubPhoto = clubPhotoUrl && !photoBroken ? clubPhotoUrl : null;
  const illustration = clubPhoto || logo ? undefined : sportCover(club.discipline ? slugifyDiscipline(club.discipline) : null);
  return (
    <div className={cn('relative overflow-hidden', logo && !clubPhoto ? 'bg-blanc' : 'bg-creme', className)}>
      {clubPhoto ? (
        <img src={clubPhoto} onError={() => setPhotoBroken(true)} alt={`Photo de ${club.name}`} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      ) : logo ? (
        <div className="absolute inset-0 flex items-center justify-center p-[10%]">
          {/* Fond gris ou blanc des logos fédéraux fondu dans la carte (multiply) ; jamais agrandi
              au-delà de 2× sa taille réelle, pour rester net. */}
          <img src={logo} onError={() => setBroken(true)} alt={`Logo de ${club.name}`} loading="lazy" decoding="async"
            onLoad={(e) => setLogoSize({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
            style={logoSize ? { width: logoSize.w * 2, height: logoSize.h * 2 } : undefined}
            className="max-h-full max-w-full object-contain mix-blend-multiply [filter:brightness(1.08)_contrast(1.08)]" />
        </div>
      ) : illustration ? (
        <>
          <img src={illustration.src} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-bleu-athlace/50 to-transparent" />
          <span className="absolute bottom-2 right-2 rounded-pill bg-nuit/50 px-2 py-0.5 text-[10px] text-creme">Illustration</span>
        </>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-3xl font-black text-bleu-athlace/40" aria-hidden>{club.disciplineName}</span>
        </div>
      )}
      {logo && clubPhoto && (
        <div className="absolute bottom-2 left-2 h-12 w-12 rounded-xl bg-blanc p-1 shadow-sm">
          <img src={logo} onError={() => setBroken(true)} alt={`Logo de ${club.name}`} loading="lazy" className="h-full w-full object-contain" />
        </div>
      )}
      {children}
    </div>
  );
}

/** Texte d'une carte club : sport + fédération, nom, ville + département, badges réels. */
export function ClubCardBody({ club }: { club: EnrichedClub }) {
  const place = [club.city, club.departmentCode ? `(${club.departmentCode})` : null].filter(Boolean).join(' ');
  return (
    <>
      <div className="flex items-center gap-2 mb-1 flex-wrap">
        <p className="text-sm text-primary font-bold">{club.disciplineName}</p>
        {club.federationCode && (
          <Badge variant="outline" className="text-micro px-1.5 py-0">{club.federationCode}</Badge>
        )}
      </div>
      <h3 className="font-sans font-bold text-lg text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
        {club.name}
      </h3>
      {place && (
        <div className="flex items-center gap-1 text-muted-foreground text-sm">
          <MapPin className="w-4 h-4 shrink-0" />
          <span>{place}</span>
        </div>
      )}
      {club.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {club.tags.map((t) => (
            <Badge key={t} variant="secondary" className="text-xs font-light">{t}</Badge>
          ))}
        </div>
      )}
    </>
  );
}

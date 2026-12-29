// Vraies photos du club (jamais d'illustration ici) : mosaïque, puis visionneuse au clic.
import { useState } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useClubMediaUrl } from '@/hooks/useClubMediaUrl';
import { cn } from '@/lib/utils';
import { Section } from './sections';

function Photo({ path, alt, className }: { path: string; alt: string; className?: string }) {
  const src = useClubMediaUrl(path);
  return src ? <img src={src} alt={alt} loading="lazy" className={className} /> : <span className={cn('block bg-creme', className)} aria-hidden />;
}

export function GallerySection({ photos, videos, clubName }: { photos: string[]; videos: string[]; clubName: string }) {
  const [open, setOpen] = useState<number | null>(null);
  if (!photos.length && !videos.length) return null;
  const move = (step: number) => setOpen((i) => (i === null ? i : (i + step + photos.length) % photos.length));
  return (
    <Section id="photos" title={photos.length ? 'Photos' : 'Vidéos'}>
      {photos.length > 0 && (
        <div className={cn('grid gap-2 overflow-hidden rounded-2xl', photos.length === 1 ? 'grid-cols-1' : 'grid-cols-2 sm:grid-cols-3')}>
          {photos.slice(0, 6).map((p, i) => (
            <button key={p} type="button" onClick={() => setOpen(i)} aria-label={`Agrandir la photo ${i + 1}`}
              className={cn('relative overflow-hidden focus-visible:outline-offset-[-4px]', photos.length === 1 ? 'aspect-[16/9]' : 'aspect-[4/3]')}>
              <Photo path={p} alt={`Photo ${i + 1} de ${clubName}`} className="h-full w-full object-cover" />
              {i === 5 && photos.length > 6 && <span className="absolute inset-0 flex items-center justify-center bg-nuit/60 text-xl font-bold text-creme">+ {photos.length - 6}</span>}
            </button>
          ))}
        </div>
      )}
      {videos.length > 0 && (
        <p className={cn('flex flex-wrap gap-x-6', photos.length > 0 && 'mt-4')}>
          {videos.map((v, i) => (
            <a key={v} href={v} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-primary underline-offset-4 hover:underline">
              <Play className="h-4 w-4" aria-hidden />Voir la vidéo{videos.length > 1 ? ` ${i + 1}` : ''}
            </a>
          ))}
        </p>
      )}
      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-5xl border-0 bg-nuit p-3 text-creme sm:p-4"
          onKeyDown={(e) => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1); }}>
          <DialogTitle className="pr-10 text-base font-bold">{clubName}</DialogTitle>
          <DialogDescription className="text-sm text-creme/80">Photo {(open ?? 0) + 1} sur {photos.length}</DialogDescription>
          {open !== null && <Photo path={photos[open]} alt={`Photo ${open + 1} de ${clubName}`} className="max-h-[75vh] min-h-[200px] w-full rounded-xl object-contain" />}
          {photos.length > 1 && (
            <div className="flex justify-center gap-3">
              {([[-1, ChevronLeft, 'Photo précédente'], [1, ChevronRight, 'Photo suivante']] as const).map(([step, Icon, label]) => (
                <button key={label} type="button" aria-label={label} onClick={() => move(step)} className="flex h-11 w-11 items-center justify-center rounded-pill bg-creme text-nuit"><Icon className="h-5 w-5" /></button>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Section>
  );
}

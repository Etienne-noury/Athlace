import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { safeExternalUrl } from '@/lib/safe-url';
import type { DisciplineGuide, GuideSource, SportGuide } from '@/data/sport-guides';
import type { DisciplineFiche } from '@/data/discipline-fiches';
import { PHOTO_CREDITS } from '@/data/photo-credits';
import { usePublishedFederations } from '@/hooks/usePublishedFederations';
import { getProgression } from '@/data/sport-progression';
import { getSportPhoto, PHOTO_SLOT_SUBJECT, type PhotoSlot } from './sport-media';
import { getSportSchema } from './sport-schema-media';
import '@/styles/sport-guide.css';

/**
 * Fiches des pages /sports/:sportId/, format validé le 12/12/2026 (maquette « Carnet de match ») :
 * principe, comment ça se joue, matériel, bienfaits, pour qui, progression, façons de pratiquer,
 * puis la recherche de club et les sources (rendues par la page). La page enveloppe le tout dans
 * <div className="sf"> pour que le sommaire reste collant jusqu'aux clubs ; styles dans src/styles/sport-guide.css. Photos : src/assets/sport-photos (voir docs/PHOTOS-ET-SCHEMAS.md).
 */

/** Matériel du sport, même référentiel que l'étape 4 du questionnaire club (src/data/club-form-catalog.ts). */
export interface SportEquipment { provided: string[]; toBuy: string[] }

/** Une façon de pratiquer (sous-discipline) affichée en bas de fiche. */
export interface Practice { id: string; name: string; count: number; accroche?: string; href?: string; hasFiche?: boolean }

const sentences = (t: string) => t.split(/(?<=[.!])\s+(?=[A-ZÀ-Ý])/).map((x) => x.trim()).filter(Boolean);
const BUDGET_LABEL = ['', 'Accessible', 'Modéré', 'Élevé'];

/**
 * Première photo trouvée, emplacement par emplacement (la fiche, puis le sport parent) : une
 * sous-discipline n'a qu'une photo « principe », déjà en en-tête, donc on prend d'abord celles du parent.
 */
function findPhoto(ids: string[], slots: PhotoSlot[]): { id: string; slot: PhotoSlot; src: string } | undefined {
  for (const slot of slots) for (const id of ids) {
    const src = getSportPhoto(id, slot);
    if (src) return { id, slot, src };
  }
  return undefined;
}

/** Crédit obligatoire pour les photos sous licence CC BY / CC BY-SA. */
function PhotoCredit({ id, slot }: { id: string; slot: PhotoSlot }) {
  const credit = PHOTO_CREDITS[`${id}/${slot}`];
  if (!credit) return null;
  const href = safeExternalUrl(credit.url);
  const text = `Photo : ${credit.author} (${credit.license})`;
  return href ? (
    <a className="credit" href={href} target="_blank" rel="noopener noreferrer">{text}</a>
  ) : (
    <span className="credit">{text}</span>
  );
}

function Photo({ ids, slots, name }: { ids: string[]; slots: PhotoSlot[]; name: string }) {
  const p = findPhoto(ids, slots);
  if (!p) return <div className="photo" aria-hidden><div className="pat" /></div>;
  return (
    <div className="photo">
      <img src={p.src} alt={`${name} : ${PHOTO_SLOT_SUBJECT[p.slot]}`} loading="lazy" decoding="async" />
      <PhotoCredit id={p.id} slot={p.slot} />
    </div>
  );
}

function Head({ n, label, title, lead, dark }: { n: number; label: string; title: string; lead?: string; dark?: boolean }) {
  return (
    <div className="head">
      <span className={`kicker${dark ? ' dark' : ''}`}>{String(n).padStart(2, '0')} · {label}</span>
      <h2>{title}</h2>
      {lead && <p className="lead">{lead}</p>}
    </div>
  );
}

/** Étapes du jeu (sans numéro : seuls les repères du schéma sont numérotés), avec le schéma à côté quand il existe. */
function Steps({ items, schemaKey }: { items: string[]; schemaKey: string | null }) {
  const schema = getSportSchema(schemaKey);
  const list = (
    <ol className={`steps${schema ? '' : ' grid2'}`}>
      {items.map((t, i) => {
        // « Le hors-jeu : … » → le début s'affiche en gras quand la phrase a un intitulé court.
        const m = t.match(/^([^:]{3,48})\s:\s(.+)$/);
        return (
          <li key={i}>
            <span>{m ? <><b>{m[1]}</b> : {m[2]}</> : t}</span>
          </li>
        );
      })}
    </ol>
  );
  if (!schema) return list;
  return (
    <div className="jeu">
      <figure className={`schema${schema.src ? ' img' : ''}`}>
        {/* SVG du dépôt (src/assets/sport-schemas), sans contenu utilisateur */}
        {schema.src ? (
          <img src={schema.src} alt={schema.cap} width={1464} height={798} loading="lazy" decoding="async" />
        ) : (
          <div dangerouslySetInnerHTML={{ __html: schema.svg ?? '' }} />
        )}
        <figcaption>
          <b>{schema.cap}</b>
          <ol>{schema.legend.map((l, i) => <li key={i}>{l}</li>)}</ol>
        </figcaption>
      </figure>
      {list}
    </div>
  );
}

function Materiel({ n, ids, name, text, equipment }: { n: number; ids: string[]; name: string; text: string; equipment?: SportEquipment }) {
  const toBuy = equipment?.toBuy ?? [];
  const provided = equipment?.provided ?? [];
  return (
    <section className="sec" id="sf-materiel">
      <div className="container mx-auto px-4 col wide">
        <Head n={n} label="Matériel" title="Ce qu'il te faut pour commencer" />
        <div className="split">
        <Photo ids={ids} slots={['materiel', 'galerie-3', 'principe']} name={name} />
        <div className="col">
          <p className="body">{text}</p>
          {(toBuy.length > 0 || provided.length > 0) && (
            <div className="equip">
              {toBuy.length > 0 && (
                <div className="card"><b>À prévoir toi-même</b><ul>{toBuy.map((x) => <li key={x}>{x}</li>)}</ul></div>
              )}
              {provided.length > 0 && (
                <div className="card blue"><b>Souvent fourni par le club</b><ul>{provided.map((x) => <li key={x}>{x}</li>)}</ul></div>
              )}
            </div>
          )}
        </div>
        </div>
      </div>
    </section>
  );
}

function Bienfaits({ n, guide, title }: { n: number; guide: Pick<SportGuide, 'bienfaits' | 'budget'>; title: string }) {
  const lvl = guide.budget.niveau;
  return (
    <section className="sec band lime" id="sf-bienfaits">
      <div className="container mx-auto px-4 split top">
        <div className="col">
          <Head n={n} label="Bienfaits" title={title} dark />
          <div className="budget">
            <span className="lbl">Budget</span>
            <span className="val">{'€'.repeat(lvl)} · {BUDGET_LABEL[lvl]}</span>
            <p>{guide.budget.texte}</p>
            <small>Les tarifs varient d'un club à l'autre : demande-les directement au club.</small>
          </div>
        </div>
        <ul className="benef">
          {guide.bienfaits.map((b) => <li key={b}>{b}</li>)}
        </ul>
      </div>
    </section>
  );
}

function PourQui({ n, ids, name, title, text, tags }: { n: number; ids: string[]; name: string; title: string; text: string; tags: string[] }) {
  return (
    <section className="sec" id="sf-pourqui">
      <div className="container mx-auto px-4 col wide">
        <Head n={n} label="Pour qui" title={title} />
        <div className="split">
        <div className="col">
          <p className="lead">{text}</p>
          {tags.length > 0 && (
            <div className="tags">{tags.map((t, i) => <span key={t} className={i === 0 ? 'dark' : undefined}>{t}</span>)}</div>
          )}
        </div>
        <Photo ids={ids} slots={['galerie-1', 'galerie-3', 'principe']} name={name} />
        </div>
      </div>
    </section>
  );
}

interface ProgressionData { marches: string[]; aCote?: string[]; libre?: boolean }

function Progresser({ n, niveaux, progression }: { n: number; niveaux: string[]; progression: ProgressionData }) {
  const { marches, aCote = [], libre = false } = progression;
  const stairs = marches.length > 1;
  const list = stairs ? aCote : [...marches, ...aCote];
  const last = marches.length - 1;
  const tone = (i: number) => (i === last ? 'top' : i === last - 1 ? 'blue' : i === last - 2 && last >= 3 ? 'line' : '');
  return (
    <section className="sec" id="sf-progresser">
      <div className="container mx-auto px-4 col wide">
        <Head
          n={n}
          label="Progresser"
          title={stairs ? 'Monte les marches, à ton rythme' : libre ? 'Progresse à ton rythme' : 'Si tu veux te mesurer aux autres'}
          lead={stairs
            ? "La compétition commence près de chez toi. Tu t'arrêtes à la marche qui te plaît : beaucoup pratiquent toute leur vie en loisir."
            : libre
              ? 'Ici, pas de course aux titres : on progresse pour soi et avec les autres.'
              : "La compétition n'est jamais obligatoire. Si l'envie te prend, voici ce qui existe."}
        />
        {niveaux.length > 0 && (
          <ol className="levels">{niveaux.map((lv, i) => <li key={i}><span className="num">{i + 1}</span><span>{lv}</span></li>)}</ol>
        )}
        {stairs && (
          <ol className="stairs" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(${marches.length > 4 ? 170 : 210}px, 100%), 1fr))` }}>
            {marches.map((c, i) => (
              <li key={i} className={tone(i)} style={{ minHeight: `${110 + (110 * i) / last}px` }}>
                <small>{i === 0 ? 'Pour commencer' : i === last ? 'Le sommet' : `Marche ${i + 1}`}</small>
                <span>{c}</span>
              </li>
            ))}
          </ol>
        )}
        {list.length > 0 && (
          <div className="aside">
            {stairs && <span className="lbl">Et aussi, en parallèle</span>}
            <ul>{list.map((c) => <li key={c}>{c}</li>)}</ul>
          </div>
        )}
      </div>
    </section>
  );
}

function Practices({ n, practices, label, title, lead }: { n: number; practices: Practice[]; label: string; title: string; lead: string }) {
  if (!practices.length) return null;
  return (
    <section className="sec" id="sf-formats">
      <div className="container mx-auto px-4 col wide">
        <Head n={n} label={label} title={title} lead={lead} />
        <div className="formats">
          {practices.map((p) => (
            <Link key={p.id} to={p.href ?? `/sports/${p.id}/`} className="card">
              <span className="pill">{p.count > 0 ? `${p.count} club${p.count > 1 ? 's' : ''}` : 'Bientôt sur Athlace'}</span>
              <b>{p.name}</b>
              {p.accroche && <span className="txt">{p.accroche}</span>}
              <span className="go">{p.hasFiche === false ? 'Voir les clubs sur la carte' : 'Voir la fiche'}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Hauteur occupée en haut d'écran par l'en-tête du site et le sommaire collant. */
function stickyOffset(nav: HTMLElement | null) {
  if (!nav) return document.querySelector<HTMLElement>('header.sticky')?.offsetHeight ?? 0;
  // Position collée du sommaire (sous l'en-tête) + sa hauteur = bas du sommaire une fois collé.
  return (parseFloat(getComputedStyle(nav).top) || 0) + nav.offsetHeight;
}

/** Écart entre le bas du sommaire et le numéro de la partie (« 04 · Bienfaits ») à l'arrivée. */
const ARRIVAL_GAP = 20;

/**
 * Sommaire collant, avec la section visible surlignée (version « mise en avant » validée le 16/12/2026).
 * Un clic amène le numéro de la partie à ARRIVAL_GAP px sous le sommaire et estompe les autres parties
 * (classe .dim) jusqu'à ce que la personne fasse défiler elle-même. Décalage mesuré (en-tête + sommaire),
 * puis recalage une fois le défilement fini si une image chargée en route a décalé la page.
 */
function SubNav({ items, clubsUrl }: { items: [string, string][]; clubsUrl?: string }) {
  const [active, setActive] = useState(items[0]?.[0]);
  const navRef = useRef<HTMLElement>(null);
  const jumping = useRef(false);
  const cancelJump = useRef<(() => void) | null>(null);
  const ids = items.map(([id]) => id).join(',');
  // L'estompage est posé sur des blocs partagés avec la page (dont #clubs) : on le retire toujours en partant.
  const clearDim = () => document.querySelectorAll('.sf .dim').forEach((el) => el.classList.remove('dim'));

  useEffect(() => {
    const nav = navRef.current;
    const root = nav?.closest<HTMLElement>('.sf');
    if (!nav || !root) return;
    const publish = () => {
      // Hauteur réelle de l'en-tête (bordure comprise) : le sommaire se colle juste dessous, quel que soit l'écran.
      const header = document.querySelector<HTMLElement>('header.sticky');
      if (header) root.style.setProperty('--sf-header', `${header.getBoundingClientRect().height}px`);
      root.style.setProperty('--sf-offset', `${stickyOffset(nav)}px`);
    };
    publish();
    const ro = new ResizeObserver(publish);
    ro.observe(nav);
    const header = document.querySelector<HTMLElement>('header.sticky');
    if (header) ro.observe(header);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const els = ids.split(',').map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        if (jumping.current) return;
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-35% 0px -55% 0px' },
    );
    els.forEach((e) => io.observe(e));
    // Revenu en haut de page (au-dessus de la première section) : on resurligne la première entrée.
    const onScroll = () => {
      if (!jumping.current && els[0] && els[0].getBoundingClientRect().top > window.innerHeight * 0.45) setActive(els[0].id);
    };
    // Geste de la personne (molette, pavé tactile, doigt, clavier, clic, barre de défilement) :
    // les parties estompées se rallument et on arrête de recaler la page.
    const manual = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    const onManual = (e: Event) => {
      if (e.type === 'pointerdown' && navRef.current?.contains(e.target as Node)) return;
      cancelJump.current?.();
      clearDim();
    };
    const onAnyScroll = () => { onScroll(); if (!jumping.current) clearDim(); };
    window.addEventListener('scroll', onAnyScroll, { passive: true });
    manual.forEach((t) => window.addEventListener(t, onManual, { passive: true }));
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onAnyScroll);
      manual.forEach((t) => window.removeEventListener(t, onManual));
      cancelJump.current?.();
      clearDim();
    };
  }, [ids]);

  // L'onglet actif reste visible dans la barre (mobile : la barre défile à l'horizontale).
  useEffect(() => {
    navRef.current?.querySelector<HTMLElement>('a.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [active]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById(id);
    const root = navRef.current?.closest('.sf');
    if (!el || !root) return;
    const mark = el.querySelector<HTMLElement>('.kicker') ?? el;
    const target = () => Math.max(0, mark.getBoundingClientRect().top + window.scrollY - stickyOffset(navRef.current) - ARRIVAL_GAP);
    cancelJump.current?.();
    jumping.current = true;
    setActive(id);
    root.querySelectorAll<HTMLElement>('.sec').forEach((s) => s.classList.toggle('dim', s !== el));
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: target(), behavior: smooth ? 'smooth' : 'auto' });
    // Recalage : tant que la page bouge (images, polices, schémas chargés en route, autre écran ou zoom),
    // on remet la partie à sa place, pendant 2 s après l'arrivée ou jusqu'au premier geste de la personne.
    let arrived = false;
    let stopTimer = 0;
    const realign = () => { if (arrived && Math.abs(window.scrollY - target()) > 1) window.scrollTo({ top: target(), behavior: 'auto' }); };
    const ro = new ResizeObserver(realign);
    const stop = () => {
      window.removeEventListener('scrollend', settle);
      window.clearTimeout(fallback);
      window.clearTimeout(stopTimer);
      ro.disconnect();
      cancelJump.current = null;
      window.setTimeout(() => { jumping.current = false; }, 120);
    };
    const settle = () => {
      if (arrived) return;
      arrived = true;
      realign();
      ro.observe(root);
      stopTimer = window.setTimeout(stop, 2000);
    };
    window.addEventListener('scrollend', settle);
    const fallback = window.setTimeout(settle, smooth ? 1200 : 60); // navigateurs sans « scrollend »
    cancelJump.current = stop;
  };

  return (
    <nav ref={navRef} className="subnav" aria-label="Sommaire de la fiche">
      <div className="container mx-auto px-4 bar">
        {items.map(([id, label], i) => (
          <a key={id} href={`#${id}`} className={active === id ? 'on' : undefined} aria-current={active === id ? 'true' : undefined} onClick={go(id)}>
            {i + 1} · {label}
          </a>
        ))}
        {clubsUrl && <Link to={clubsUrl} className="cta">Trouver un club</Link>}
      </div>
    </nav>
  );
}

export function GuideSources({ sources, verifiedOn, note }: { sources: GuideSource[]; verifiedOn: string; note?: string }) {
  // Sources sur le site d'une fédération sans accord écrit : citées en texte, sans lien.
  const { canLink } = usePublishedFederations();
  const links = sources
    .map((s) => ({ ...s, href: safeExternalUrl(s.url) }))
    .filter((s): s is GuideSource & { href: string } => !!s.href);
  if (!links.length) return null;
  return (
    <section className="srcs">
      <div className="container mx-auto px-4">
        <p>
          Informations vérifiées auprès des fédérations le {verifiedOn}
          {note ? `. ${note}` : ''}. Les règlements évoluent : le site fédéral fait foi.
        </p>
        <ul>
          {links.map((s) => (
            <li key={s.href}>{canLink(s.href) ? <a href={s.href} target="_blank" rel="noopener noreferrer">{s.label} ↗</a> : <span>{s.label}</span>}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Les trois repères du principe (format, lieu, âge), le dernier sur fond nuit. */
function KeyCards({ items }: { items: [string, string][] }) {
  const shown = items.filter(([, v]) => v && v !== '—');
  if (!shown.length) return null;
  return (
    <div className="keys">
      {shown.map(([k, v], i) => (
        <div key={k} className={`card${i === shown.length - 1 ? ' dark' : ''}`}><small>{k}</small><b>{v}</b></div>
      ))}
    </div>
  );
}

export function SportGuideSection({
  id, name, guide, equipment, practices = [], clubsUrl,
}: {
  id: string; name: string; guide: SportGuide; equipment?: SportEquipment; practices?: Practice[]; clubsUrl?: string;
}) {
  const r = guide.repere;
  const ids = [id];
  const tags = [r?.age ?? '', ...guide.offres, ...guide.handi.map((o) => `Handisport : ${o}`)].filter(Boolean);
  const nav: [string, string][] = [
    ['sf-principe', 'Le principe'],
    ['sf-jeu', 'Comment ça se joue'],
    ['sf-materiel', 'Matériel'],
    ['sf-bienfaits', 'Bienfaits'],
    ['sf-pourqui', 'Pour qui'],
    ['sf-progresser', 'Progresser'],
    ...(practices.length ? [['sf-formats', 'Les façons de pratiquer'] as [string, string]] : []),
  ];
  return (
    <>
      <SubNav items={nav} clubsUrl={clubsUrl} />

      <section className="sec" id="sf-principe">
        <div className="container mx-auto px-4 split top">
          <div className="col">
            <Head n={1} label="Le principe" title="Le principe en 30 secondes" />
            <p className="lead">{guide.principe}</p>
          </div>
          <KeyCards items={[['Format', r?.format ?? ''], ['Où', r?.lieu ?? ''], ['Âge', r?.age ?? '']]} />
        </div>
      </section>

      <section className="sec" id="sf-jeu">
        <div className="container mx-auto px-4 col wide">
          <Head
            n={2}
            label="Comment ça se joue"
            title="L'essentiel, étape par étape"
            lead={guide.schema ? 'Les règles à connaître pour ta première séance, et le terrain en un coup d’œil.' : 'Les règles à connaître pour ta première séance.'}
          />
          <Steps items={guide.jeu} schemaKey={guide.schema} />
        </div>
      </section>

      <Materiel n={3} ids={ids} name={name} text={guide.materiel} equipment={equipment} />
      <Bienfaits n={4} guide={guide} title="Ce que ce sport t'apporte" />
      <PourQui n={5} ids={ids} name={name} title="À qui s'adresse ce sport ?" text={guide.pourQui} tags={tags} />
      <Progresser n={6} niveaux={guide.niveaux} progression={getProgression(id, guide.competitions)} />
      <Practices
        n={7}
        practices={practices}
        label="Les façons de pratiquer"
        title="Plusieurs façons de pratiquer"
        lead="Selon ton âge, ton envie et ton temps, choisis la formule qui te ressemble, puis ouvre sa fiche."
      />
    </>
  );
}

export function DisciplineGuideSection({
  id, parentId, name, parentName, guide, parentGuide, fiche, equipment, clubsUrl,
}: {
  id: string; parentId: string; name: string; parentName: string; guide: DisciplineGuide; parentGuide?: SportGuide;
  fiche?: DisciplineFiche; equipment?: SportEquipment; clubsUrl?: string;
}) {
  // Photos : en-tête = photo propre (dans la page) ; Matériel et Pour qui reprennent celles du sport parent.
  const ids = [id, parentId];
  const benef = fiche ?? parentGuide;
  const nav: [string, string][] = [
    ['sf-principe', 'Le principe'],
    ['sf-jeu', 'Comment ça se pratique'],
    ['sf-materiel', 'Matériel'],
    ...(benef ? [['sf-bienfaits', 'Bienfaits'] as [string, string]] : []),
    ['sf-pourqui', 'Pour qui'],
    ...(fiche ? [['sf-progresser', 'Progresser'] as [string, string]] : []),
  ];
  let n = 3;
  return (
    <>
      <SubNav items={nav} clubsUrl={clubsUrl} />

      <section className="sec" id="sf-principe">
        <div className="container mx-auto px-4 split top">
          <div className="col">
            <Head n={1} label="Le principe" title="Le principe en 30 secondes" />
            <p className="lead">{guide.principe}</p>
          </div>
          <KeyCards items={[['Format', guide.format], ['Où', guide.lieu], ['Âge', guide.age]]} />
        </div>
      </section>

      <section className="sec" id="sf-jeu">
        <div className="container mx-auto px-4 col wide">
          <Head n={2} label="Comment ça se pratique" title="L'essentiel, étape par étape" />
          <Steps items={fiche?.jeu ?? guide.pratique} schemaKey={guide.schema} />
        </div>
      </section>

      <Materiel
        n={n++}
        ids={ids}
        name={name}
        text={guide.materiel}
        equipment={fiche ? { toBuy: fiche.toBuy, provided: fiche.provided } : equipment}
      />
      {benef && <Bienfaits n={n++} guide={benef} title="Ce que cette pratique t'apporte" />}
      <PourQui n={n++} ids={ids} name={name} title="À qui s'adresse cette pratique ?" text={guide.pourQui} tags={[guide.age, ...guide.tags]} />
      {fiche && <Progresser n={n++} niveaux={fiche.niveaux} progression={fiche.progression} />}
    </>
  );
}

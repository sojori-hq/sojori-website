'use client';

import { useRef, useState } from 'react';
import { ChampPays } from '@/components/refonte/ChampPays';
import { EMAIL, paysInitial } from '@/lib/refonte/identiteDemande';
import { dialDeIso, formaterNumero } from '@/lib/refonte/pays';
import { normalizeDemoBackendResponse } from '@/lib/demoApiResponse';
import { enTetesDemande } from '@/lib/demoTest';
import { useHydrate } from '@/lib/useHydrate';

/** Les fréquences acceptées par srv-crm (`LABS_FREQUENCES`) : la valeur part telle quelle, le libellé vient des textes. */
export const FREQUENCES = ['plusieurs_fois_par_jour', 'quotidienne', 'hebdomadaire', 'mensuelle', 'ponctuelle'] as const;

type Champ = { lab: string; ph: string };
export type TextesFormulaireLabs = {
  titre: string; texte: string;
  nom: Champ; hotel: Champ; ville: Champ; email: Champ; tel: Champ; indicatif: string;
  tache: Champ; outil: Champ;
  frequence: { lab: string; choisir: string; valeurs: Record<(typeof FREQUENCES)[number], string> };
  contact: string; envoyer: string; envoi: string; mention: string;
  erreurs: { nom: string; hotel: string; tache: string; contact: string; email: string; envoi: string };
  merci: { titre: string; texte: string; autre: string };
  paysTextes: { search: string; none: string; close: string };
};

type Valeurs = { nom: string; hotel: string; ville: string; email: string; tel: string; dialIso: string; tache: string; outil: string; frequence: string; siteWeb: string };
type Erreurs = Partial<Record<'nom' | 'hotel' | 'tache' | 'contact' | 'email', string>>;

/** Mêmes bornes que srv-crm (`SCHEMA_DEMANDE_SITE`) : on prévient ici, le CRM revérifie. */
function verifier(v: Valeurs, e: TextesFormulaireLabs['erreurs']): Erreurs {
  const r: Erreurs = {};
  if (v.nom.trim().length < 2) r.nom = e.nom;
  if (v.hotel.trim().length < 2) r.hotel = e.hotel;
  if (v.tache.trim().length < 10) r.tache = e.tache;
  const email = v.email.trim();
  if (email && !EMAIL.test(email)) r.email = e.email;
  if (!email && v.tel.replace(/\D/g, '').length < 6) r.contact = e.contact;
  return r;
}

/**
 * Le formulaire de la page « Sojori Labs » : qui, quel hôtel, la tâche, l'outil d'aujourd'hui, la fréquence. L'envoi crée un lead
 * `labs` dans le CRM (POST /api/v1/demo/labs → srv-crm). Un champ caché (`siteWeb`) piège les robots. `?test=1` : mode test.
 */
export function FormulaireLabs({ textes, locale }: { textes: TextesFormulaireLabs; locale: string }) {
  const hydrate = useHydrate();
  const [v, setV] = useState<Valeurs>(() => ({
    nom: '', hotel: '', ville: '', email: '', tel: '', dialIso: paysInitial(locale), tache: '', outil: '', frequence: '', siteWeb: '',
  }));
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [erreurEnvoi, setErreurEnvoi] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [recue, setRecue] = useState(false);
  const titreMerci = useRef<HTMLHeadingElement>(null);
  const formulaire = useRef<HTMLFormElement>(null);

  const changer = (k: keyof Valeurs) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const val = e.target.value;
    setV((x) => ({ ...x, [k]: k === 'tel' ? formaterNumero(val, x.dialIso) : val }));
  };

  const envoyer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (envoi) return;
    const err = verifier(v, textes.erreurs);
    setErreurs(err);
    setErreurEnvoi('');
    if (Object.keys(err).length) {
      // Le curseur va au premier champ à corriger.
      const premier = formulaire.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      premier?.focus();
      return;
    }
    setEnvoi(true);
    const source = new URLSearchParams(window.location.search).get('source')?.slice(0, 60) || 'website';
    const tel = v.tel.replace(/\D/g, '').replace(/^0+/, '');
    try {
      const res = await fetch('/api/v1/demo/labs', {
        method: 'POST',
        headers: enTetesDemande({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          nom: v.nom.trim(),
          hotel: v.hotel.trim(),
          ville: v.ville.trim(),
          email: v.email.trim(),
          telephone: tel,
          indicatif: tel ? dialDeIso(v.dialIso) : '',
          tache: v.tache.trim(),
          outilActuel: v.outil.trim(),
          frequence: v.frequence,
          langue: locale,
          source,
          siteWeb: v.siteWeb,
        }),
      });
      const data = normalizeDemoBackendResponse(await res.json()) as { success?: boolean };
      if (data.success !== true) throw new Error('refus');
      setRecue(true);
      requestAnimationFrame(() => titreMerci.current?.focus());
    } catch {
      setErreurEnvoi(textes.erreurs.envoi);
    } finally {
      setEnvoi(false);
    }
  };

  const autre = () => {
    setV((x) => ({ ...x, tache: '', outil: '', frequence: '' }));
    setRecue(false);
  };

  if (recue) {
    return (
      <div className="labs-form labs-merci" role="status">
        <p className="labs-coche" aria-hidden="true">✓</p>
        <h2 ref={titreMerci} tabIndex={-1}>{textes.merci.titre}</h2>
        <p className="lead">{textes.merci.texte}</p>
        <button type="button" className="btn btn--ligne" onClick={autre}>{textes.merci.autre}</button>
      </div>
    );
  }

  const invalide = (k: keyof Erreurs) => (erreurs[k] ? true : undefined);
  const decrit = (k: keyof Erreurs) => (erreurs[k] ? `labs-err-${k}` : undefined);
  const erreur = (k: keyof Erreurs) => (erreurs[k] ? <p className="err" id={`labs-err-${k}`}>{erreurs[k]}</p> : null);

  return (
    <form ref={formulaire} className="labs-form" onSubmit={envoyer} noValidate>
      <div className="tete">
        <h2 className="sec-titre">{textes.titre}</h2>
        <p className="lead">{textes.texte}</p>
      </div>

      <div className="labs-grille">
        <div className="labs-champ">
          <label htmlFor="labs-nom">{textes.nom.lab}</label>
          <input id="labs-nom" autoComplete="name" placeholder={textes.nom.ph} value={v.nom} onChange={changer('nom')}
            aria-invalid={invalide('nom')} aria-describedby={decrit('nom')} required />
          {erreur('nom')}
        </div>
        <div className="labs-champ">
          <label htmlFor="labs-hotel">{textes.hotel.lab}</label>
          <input id="labs-hotel" autoComplete="organization" placeholder={textes.hotel.ph} value={v.hotel} onChange={changer('hotel')}
            aria-invalid={invalide('hotel')} aria-describedby={decrit('hotel')} required />
          {erreur('hotel')}
        </div>
        <div className="labs-champ">
          <label htmlFor="labs-ville">{textes.ville.lab}</label>
          <input id="labs-ville" autoComplete="address-level2" placeholder={textes.ville.ph} value={v.ville} onChange={changer('ville')} />
        </div>
        <div className="labs-champ">
          <label htmlFor="labs-email">{textes.email.lab}</label>
          <input id="labs-email" type="email" autoComplete="email" placeholder={textes.email.ph} value={v.email} onChange={changer('email')}
            aria-invalid={invalide('email') ?? invalide('contact')} aria-describedby={decrit('email') ?? decrit('contact')} />
          {erreur('email')}
        </div>
        <div className="labs-champ labs-champ--large">
          <label htmlFor="labs-tel">{textes.tel.lab}</label>
          <div className="row-tel">
            <ChampPays id="labs-indicatif" valeur={v.dialIso} locale={locale} affichage="indicatif" libelle={textes.indicatif} textes={textes.paysTextes}
              onChoisir={(iso) => setV((x) => ({ ...x, dialIso: iso, tel: formaterNumero(x.tel, iso) }))} />
            <input id="labs-tel" type="tel" inputMode="tel" autoComplete="tel-national" placeholder={textes.tel.ph} value={v.tel} onChange={changer('tel')}
              aria-invalid={invalide('contact')} aria-describedby={decrit('contact') ?? 'labs-contact'} />
          </div>
          <p className="small" id="labs-contact">{textes.contact}</p>
          {erreur('contact')}
        </div>
        <div className="labs-champ labs-champ--large">
          <label htmlFor="labs-tache">{textes.tache.lab}</label>
          <textarea id="labs-tache" rows={5} maxLength={3000} placeholder={textes.tache.ph} value={v.tache} onChange={changer('tache')}
            aria-invalid={invalide('tache')} aria-describedby={decrit('tache')} required />
          {erreur('tache')}
        </div>
        <div className="labs-champ">
          <label htmlFor="labs-outil">{textes.outil.lab}</label>
          <input id="labs-outil" maxLength={300} placeholder={textes.outil.ph} value={v.outil} onChange={changer('outil')} />
        </div>
        <div className="labs-champ">
          <label htmlFor="labs-frequence">{textes.frequence.lab}</label>
          <select id="labs-frequence" value={v.frequence} onChange={changer('frequence')}>
            <option value="">{textes.frequence.choisir}</option>
            {FREQUENCES.map((f) => <option key={f} value={f}>{textes.frequence.valeurs[f]}</option>)}
          </select>
        </div>
        {/* Piège à robots : invisible et hors du parcours clavier ; un humain le laisse vide. */}
        <div className="labs-piege" aria-hidden="true">
          <label htmlFor="labs-siteweb">Site web</label>
          <input id="labs-siteweb" tabIndex={-1} autoComplete="off" value={v.siteWeb} onChange={changer('siteWeb')} />
        </div>
      </div>

      <div className="labs-envoi">
        <button type="submit" className="btn btn--grand" disabled={envoi || !hydrate}>{envoi ? textes.envoi : textes.envoyer}</button>
        <p className="small">{textes.mention}</p>
        <p className="err" role="alert">{erreurEnvoi}</p>
      </div>
    </form>
  );
}

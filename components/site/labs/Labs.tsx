import { getTranslations } from 'next-intl/server';
import { Bouton, Etiquette, Section, TeteSection } from '../ui';
import { FormulaireLabs, type TextesFormulaireLabs } from './FormulaireLabs';

type Etape = { t: string; d: string };

/**
 * « Sojori Labs » — From customer request to code factory. Le client demande depuis son espace Sojori la fonction qui
 * manque à son équipe ; les agents Sojori l'analysent et lui répondent ; acceptée, la code factory la construit et la met
 * à disposition de tous les clients. Page marketing : l'accroche, un exemple de demande (ticket), le process en quatre
 * étapes, un seul exemple détaillé (l'App staff pour les absences), puis le formulaire (lead `labs` dans le CRM). Aucun prix.
 */
export async function Labs({ locale }: { locale: string }) {
  const t = await getTranslations('site.labs');
  const s = await getTranslations('site.salon');
  const c = await getTranslations('site.commun');
  const etapes = t.raw('chaine.etapes') as Etape[];
  const statuts = t.raw('ticket.etapes') as string[];
  const fonctions = t.raw('exemple.liste') as Etape[];
  const textes = {
    ...(t.raw('formulaire') as Omit<TextesFormulaireLabs, 'paysTextes'>),
    paysTextes: s.raw('paysTextes') as TextesFormulaireLabs['paysTextes'],
  };

  return (
    <>
      <section className="sec labs-hero">
        <div className="wrap labs-hero-grille">
          <div className="tete">
            <p className="eyebrow">{t('surtitre')}</p>
            <h1>{t('titre')}</h1>
            <p className="lead">{t('texte')}</p>
            <div className="labs-actions">
              <a className="btn btn--grand" href="#demande">{t('cta')}</a>
              <Bouton href="/demo" variante="ligne">{c('demander')}</Bouton>
            </div>
          </div>
          <aside className="labs-ticket" aria-label={t('ticket.titre')}>
            <div className="labs-ticket-tete">
              <Etiquette type="sojori">{t('ticket.titre')}</Etiquette>
              <span className="labs-ticket-client">{t('ticket.client')}</span>
            </div>
            <div className="labs-ticket-ligne">
              <p className="labs-ticket-lib">{t('ticket.demandeLib')}</p>
              <p className="labs-ticket-demande">{t('ticket.demande')}</p>
            </div>
            <ol className="labs-ticket-statuts">
              {statuts.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ol>
          </aside>
        </div>
      </section>

      <Section alt>
        <TeteSection surtitre={t('chaine.surtitre')} titre={t('chaine.titre')} />
        <ol className="grille grille--4 labs-chaine">
          {etapes.map((e, k) => (
            <li key={e.t} className="carte">
              <span className="labs-num" aria-hidden="true">{k + 1}</span>
              <h3>{e.t}</h3>
              <p>{e.d}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section>
        <TeteSection surtitre={t('exemple.surtitre')} titre={t('exemple.titre')} texte={t('exemple.texte')} />
        <ul className="grille grille--3 labs-exemple">
          {fonctions.map((f) => (
            <li key={f.t} className="carte">
              <h3>{f.t}</h3>
              <p>{f.d}</p>
            </li>
          ))}
        </ul>
        <p className="labs-dispo">{t('exemple.dispo')}</p>
      </Section>

      <Section id="demande" className="labs-demande">
        <FormulaireLabs textes={textes} locale={locale} />
        <div className="start labs-client">
          <Etiquette type="ia">{t('client.titre')}</Etiquette>
          <p>{t('client.texte')}</p>
        </div>
      </Section>
    </>
  );
}

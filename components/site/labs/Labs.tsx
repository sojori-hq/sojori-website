import { getTranslations } from 'next-intl/server';
import { Bouton, Carte, Etiquette, Section, TeteSection } from '../ui';
import { FormulaireLabs, type TextesFormulaireLabs } from './FormulaireLabs';

type Etape = { t: string; d: string };
type Exemple = { titre: string; texte: string; avant: string; apres: string };
type Preuve = { titre: string; demande: string; delai: string; detail: string };
type Fonction = { titre: string; texte: string };

/**
 * « Sojori Labs » — From customer request to code factory : un hôtel décrit ce qui fait perdre du temps à son équipe,
 * Sojori livre l'outil en quelques jours ; chaque outil devient une brique activable par les autres hôtels. Page marketing :
 * l'accroche, une vraie demande (ticket), la chaîne en quatre étapes, la preuve (deux demandes réelles d'un hôtel client,
 * anonyme, avec leur délai, puis ses 24 fonctions déjà intégrées), ce qu'on peut demander, puis le formulaire (lead `labs` dans le CRM). Aucun prix.
 */
export async function Labs({ locale }: { locale: string }) {
  const t = await getTranslations('site.labs');
  const s = await getTranslations('site.salon');
  const c = await getTranslations('site.commun');
  const etapes = t.raw('chaine.etapes') as Etape[];
  const preuves = t.raw('preuve.liste') as Preuve[];
  const fonctions = t.raw('preuve.fonctions') as Fonction[];
  const exemples = t.raw('exemples.liste') as Exemple[];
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
            <div className="labs-ticket-ligne labs-ticket-ligne--ok">
              <p className="labs-ticket-lib">✓ {t('ticket.livreLib')}</p>
            </div>
            <div className="labs-ticket-delai">
              <span>{t('ticket.delaiLib')}</span>
              <strong>{t('ticket.delai')}</strong>
            </div>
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
        <TeteSection surtitre={t('preuve.surtitre')} titre={t('preuve.titre')} texte={t('preuve.texte')} />
        <ul className="labs-preuves">
          {preuves.map((p) => (
            <li key={p.titre} className="labs-preuve">
              <div className="labs-preuve-delai"><strong>{p.delai}</strong></div>
              <div className="labs-preuve-corps">
                <h3>{p.titre}</h3>
                <p className="labs-preuve-integre">{t('preuve.integre')}</p>
                <p className="labs-preuve-demande"><span>{t('preuve.demandeLib')}</span> {p.demande}</p>
                <p className="labs-preuve-detail">{p.detail}</p>
              </div>
            </li>
          ))}
        </ul>
        <h3 className="labs-fonctions-titre">{t('preuve.fonctionsTitre')}</h3>
        <ul className="labs-fonctions">
          {fonctions.map((f) => (
            <li key={f.titre} className="labs-fonction">
              <strong>{f.titre}</strong>
              <span>{f.texte}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section alt>
        <TeteSection surtitre={t('exemples.surtitre')} titre={t('exemples.titre')} />
        <div className="grille grille--cartes">
          {exemples.map((x) => (
            <Carte key={x.titre}>
              <h3>{x.titre}</h3>
              <p>{x.texte}</p>
              <div className="labs-avant-apres">
                <p><Etiquette type="equipe">{t('exemples.avant')}</Etiquette> {x.avant}</p>
                <p><Etiquette type="sojori">{t('exemples.apres')}</Etiquette> {x.apres}</p>
              </div>
            </Carte>
          ))}
        </div>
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

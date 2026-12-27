import { getTranslations } from 'next-intl/server';
import { Bouton, Carte, Etiquette, Section, TeteSection } from '../ui';
import { FormulaireLabs, type TextesFormulaireLabs } from './FormulaireLabs';

type Etape = { t: string; d: string };
type Exemple = { titre: string; texte: string; avant: string; apres: string };

/**
 * « Sojori Labs » : un hôtel décrit la tâche qui fait perdre du temps à son équipe, Sojori construit l'outil ou l'agent ;
 * chaque outil devient une brique activable par les autres hôtels. Le principe, des exemples d'hôtellerie, puis le formulaire
 * (lead `labs` dans le CRM). Aucun prix sur cette page.
 */
export async function Labs({ locale }: { locale: string }) {
  const t = await getTranslations('site.labs');
  const s = await getTranslations('site.salon');
  const c = await getTranslations('site.commun');
  const etapes = t.raw('principe.etapes') as Etape[];
  const exemples = t.raw('exemples.liste') as Exemple[];
  const brief = t.raw('brief.lignes') as { k: string; v: string }[];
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
          <aside className="labs-brief" aria-label={t('brief.titre')}>
            <Etiquette type="sojori">{t('brief.titre')}</Etiquette>
            <dl>
              {brief.map((l) => (
                <div key={l.k}>
                  <dt>{l.k}</dt>
                  <dd>{l.v}</dd>
                </div>
              ))}
            </dl>
            <p className="note">{c('illustratif')}</p>
          </aside>
        </div>
      </section>

      <Section alt>
        <TeteSection surtitre={t('principe.surtitre')} titre={t('principe.titre')} />
        <ol className="grille grille--3 labs-etapes">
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

      <Section alt id="demande" className="labs-demande">
        <FormulaireLabs textes={textes} locale={locale} />
        <div className="start labs-client">
          <Etiquette type="ia">{t('client.titre')}</Etiquette>
          <p>{t('client.texte')}</p>
        </div>
      </Section>
    </>
  );
}

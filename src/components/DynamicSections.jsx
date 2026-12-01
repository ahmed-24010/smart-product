import { IntroBlock, AudienceBlock, BenefitsBlock, TextBlock, ClimateBlock } from './sections/SimpleBlocks.jsx';
import AccordionBlock, { AdventureBlock } from './sections/AccordionBlock.jsx';
import SizesBlock from './sections/SizesBlock.jsx';
import CompositionBlock from './sections/CompositionBlock.jsx';
import CareBlock from './sections/CareBlock.jsx';

// Associe chaque type de section (décidé par le profil) à un composant d'affichage.
const RENDERERS = {
  intro: IntroBlock,
  audience: AudienceBlock,
  benefits: BenefitsBlock,
  accordion: ({ section }) => <AccordionBlock items={section.items} />,
  adventure: AdventureBlock,
  sizes: SizesBlock,
  composition: CompositionBlock,
  care: CareBlock,
  text: TextBlock,
  climate: ClimateBlock,
};

/** Fonctionnalité 3 : sections construites selon la catégorie et les données disponibles. */
export default function DynamicSections({ sections, profile, model, size, onSize }) {
  return (
    <div className="sections">
      {sections.map((s, i) => {
        const Renderer = RENDERERS[s.type];
        if (!Renderer) return null;
        const Icon = s.icon;
        return (
          <section key={s.id} id={s.id} className={`block section section-${s.type}`} aria-labelledby={`${s.id}-title`}>
            <div className="section-head">
              <span className="section-index" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              {Icon && (
                <span className="smart-icon" aria-hidden="true">
                  <Icon size={20} />
                </span>
              )}
              <h2 id={`${s.id}-title`}>{s.title}</h2>
            </div>
            <Renderer section={s} profile={profile} model={model} size={size} onSize={onSize} />
          </section>
        );
      })}
    </div>
  );
}

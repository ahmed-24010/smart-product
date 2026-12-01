// Couche d'analyse : convertit le JSON brut Decathlon en un modèle produit normalisé,
// indépendant de la catégorie. Aucune donnée n'est inventée : un champ absent reste null / [].
import { parseFunctionalityText } from './textParser.js';
import { parseNumber, uniq } from './format.js';

const IRRELEVANT = /^non concern/i;

function parseComposition(str) {
  if (!str) return null;
  const idx = str.indexOf(':');
  const part = idx > -1 ? str.slice(0, idx).trim() : null;
  const rest = idx > -1 ? str.slice(idx + 1) : str;
  const materials = rest
    .split(',')
    .map((s) => {
      const m = s.trim().match(/^([\d.,]+)\s*%\s*(.+)$/);
      return m ? { name: m[2].trim(), pct: parseNumber(m[1]) } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.pct - a.pct);
  return materials.length ? { part, materials } : null;
}

function normalizeSku(s) {
  const channels = s.channels || [];
  const deliveries = s.minimumDeliveryCosts || [];
  const home = deliveries.find((d) => d.fulfillmentType === 'USER_DELIVERY');
  const pickup = deliveries.find((d) => d.fulfillmentType === 'EXTERNAL_PICKUP');
  const group = s.sizeGroups?.[0];
  const toDelivery = (d) => (d ? { cost: d.deliveryCost, days: Math.max(1, Math.round(d.durationFromMinutes / 1440)) } : null);
  return {
    id: s.skuId,
    size: s.sizeValueLabel || s.size || null,
    sortOrder: parseNumber(s.sizeValueSortOrder) ?? 0,
    sizeGroupLabel: group?.label || null,
    sizeItems: (group?.sizeGroupItems || []).map((i) => i.label),
    available: Boolean(s.availability),
    online: Boolean(s.availability && s.availableOnline && channels.some((c) => c.startsWith('WEB'))),
    storeCount: (s.availableInStores || []).length,
    price: parseNumber(s.price),
    previousPrice: parseNumber(s.previousPrice),
    discountRate: parseNumber(s.discountRate),
    discountEnd: s.discountEndDate || null,
    currency: s.currency || 'EUR',
    pricePerUnit: parseNumber(s.pricePerUnit),
    quantity: parseNumber(s.itemQuantity),
    weightKg: parseNumber(s.weight?.value),
    sticker: s.stickers?.[0]?.display?.[0]?.text || null,
    homeDelivery: toDelivery(home),
    pickup: toDelivery(pickup),
  };
}

function normalizeModel(m) {
  const color = m.colors?.[0];
  return {
    id: m.modelId,
    label: m.webLabel,
    color: color ? { label: color.colorLabel, hex: color.colorHexa } : null,
    composition: parseComposition(m.composition),
    images: (m.medias?.images?.product || []).map((i) => i.url).filter(Boolean),
    available: Boolean(m.isModelAvailable),
    skus: (m.skus || []).map(normalizeSku).sort((a, b) => a.sortOrder - b.sortOrder),
  };
}

/** Choisit le chemin de catégorie le plus pertinent : celui dont les rubriques
 *  sont citées dans l'accroche / la cible du produit, puis le plus précis. */
function pickBreadcrumb(paths = [], context = '') {
  const sport = paths.filter((p) => p[0] === 'Tous les sports');
  const ctx = context.toLowerCase();
  const score = (p) => p.slice(1).filter((c) => ctx.includes(c.toLowerCase().split(/\s+/)[0])).length;
  return (sport.length ? sport : paths).reduce(
    (best, p) => (score(p) > score(best) || (score(p) === score(best) && p.length > best.length) ? p : best),
    [],
  );
}

export function analyzeProduct(raw) {
  const models = (raw.models || []).map(normalizeModel);
  const defaultModel =
    models.find((m) => m.available && m.skus.some((s) => s.online)) || models.find((m) => m.available) || models[0];

  const [gYears, ...gRest] = String(raw.guarantee ?? '').split('\n');
  const climate = raw.climateImpactKgCO2e
    ? {
        total: parseNumber(raw.climateImpactKgCO2e.total),
        parts: ['production', 'transport', 'use', 'endOfLife']
          .map((k) => ({ key: k, value: parseNumber(raw.climateImpactKgCO2e[k]) }))
          .filter((p) => p.value != null),
      }
    : null;

  return {
    id: raw.supermodelId,
    name: raw.webLabel || models[0]?.label || 'Produit',
    brand: raw.brandLabel || null,
    brandLogo: raw.brandLogoUrl || null,
    nature: raw.natureLabel || null,
    commercialNature: raw.commercialProductNature?.label || null,
    family: raw.productNatureGroupLevel1?.label || null,
    subFamily: raw.productNatureGroupLevel2?.label || null,
    parentNature: raw.parentProductNatureLabel || null,
    breadcrumb: pickBreadcrumb(raw.categoriesNames, `${raw.catchline || ''} ${raw.designedFor || ''} ${raw.natureLabel || ''}`),
    catchline: raw.catchline?.trim() || null,
    designedFor: raw.designedFor?.trim() || null,
    reviews: raw.reviews ? { rating: parseNumber(raw.reviews.notation), count: raw.reviews.count } : null,
    guarantee: raw.guarantee != null ? { years: parseNumber(gYears), details: gRest.join(' ').trim() || null } : null,
    benefits: (raw.productBenefits || []).map((b) => ({ label: b.productBenefitLabel, value: b.productBenefitValue })),
    functionalities: (raw.functionalities || []).map((f, i) => ({
      id: `f${i}`,
      title: (f.functionalityTitle || '').trim(),
      text: f.functionalityValue || '',
      parsed: parseFunctionalityText(f.functionalityValue || ''),
    })),
    attributes: (raw.structurationValues || [])
      .filter((s) => s.structurationValueLabel && !IRRELEVANT.test(s.structurationValueLabel.trim()))
      .map((s) => ({ key: s.structurationTypeLabel, value: s.structurationValueLabel.trim() })),
    sports: uniq(
      (raw.sportDisciplines || []).length
        ? raw.sportDisciplines.map((s) => s.name)
        : (raw.sports || []).map((s) => s.sportLabel),
    ),
    genders: uniq((raw.genderSuitabilities || []).map((g) => g.name)),
    care: {
      symbols: (raw.careSymbols || []).map((c) => c.careSymbolLabel).filter(Boolean),
      instructions: uniq((raw.careInstructions || []).map((c) => c.name)),
      maintenance: raw.maintenanceAdv?.trim() || null,
      storage: raw.storageAdv?.trim() || null,
    },
    labTests: raw.labTests ? parseFunctionalityText(raw.labTests) : null,
    usageRestriction: raw.usageRestriction || null,
    notice: raw.notice || null,
    climate,
    composition: models.find((m) => m.composition)?.composition || null,
    models,
    defaultModelId: defaultModel?.id ?? null,
    updatedAt: raw.freshness?.loaderUpdateDate || null,
  };
}

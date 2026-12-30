// Local category illustrations extracted from the approved RJ Agri Mart category asset sheet.
// Keyed by category slug (live catalog) and display tile key.
const ART = {
  'shade-net': '/images/categories/shade-nets.png',
  'shade-nets': '/images/categories/shade-nets.png',
  'drip-irrigation': '/images/categories/drip-irrigation.png',
  'equipment': '/images/categories/sprayers.png',
  'sprayers': '/images/categories/sprayers.png',
  'mulching': '/images/categories/mulching-film.png',
  'mulching-film': '/images/categories/mulching-film.png',
  'pvc-pipes-fittings': '/images/categories/pvc-fittings.png',
  'pvc-fittings': '/images/categories/pvc-fittings.png',
  'weed-mate': '/images/categories/weed-mats.png',
  'weed-mats': '/images/categories/weed-mats.png',
  'threads': '/images/categories/crop-threads.png',
  'crop-threads': '/images/categories/crop-threads.png',
  'twines': '/images/categories/crop-threads.png',
  'fiber-sticks': '/images/categories/fiber-sticks.png',
  'plant-trays': '/images/categories/plant-trays.png',
  'grow-bags': '/images/categories/grow-bags.png',
  'pipes-hoses': '/images/categories/pipes-hoses.png',
  'fertilizers': '/images/categories/fertilizers.png',
  'pesticides': '/images/categories/pesticides.png',
  'seeds': '/images/categories/seeds.png',
  'plant-nutrients': '/images/categories/plant-nutrients.png',
  'garden-tools': '/images/categories/garden-tools.png',
  'irrigation-accessories': '/images/categories/irrigation-accessories.png',
  'farm-machinery': '/images/categories/farm-machinery.png',
  'machinery': '/images/categories/irrigation-accessories.png',
  'crop-covers': '/images/categories/protective-covers.png',
  'protective-covers': '/images/categories/protective-covers.png',
  'wires': '/images/categories/pipes-hoses.png',
  'protection': '/images/categories/pesticides.png',
  'products': '/images/categories/garden-tools.png',
  'all-categories': '/images/categories/all-categories.png',
}

export function getCategoryArt(category) {
  if (!category) return ''
  const key = category.artKey || category.slug
  return ART[key] || ''
}

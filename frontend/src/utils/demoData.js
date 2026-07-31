export const DEMO_PRODUCTS = [
  // Seeds
  { id: 1, name: 'Syngenta Rio Seeds (10g)', price: 450, mrp: 600, slug: 'seeds-1', rankTag: 'Top Rated', brand: 'Syngenta', urgencyTag: 'Selling Fast', category_slug: 'seeds', image: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&q=80&w=800' },
  { id: 2, name: 'Bayer Confidor Insecticide', price: 890, mrp: 1200, slug: 'bayer-1', rankTag: 'Farmer Choice', brand: 'Bayer', category_slug: 'protection', image: 'https://images.unsplash.com/photo-1592982537447-6f2a6a0c3c1b?auto=format&fit=crop&q=80&w=800' },
  { id: 3, name: 'FMC Coragen Protection', price: 1560, mrp: 2100, slug: 'fmc-1', rankTag: 'Best Result', brand: 'FMC', urgencyTag: 'Limited Stock', category_slug: 'protection', image: 'https://images.unsplash.com/photo-1622383563227-04401ab4e5ea?auto=format&fit=crop&q=80&w=800' },
  { id: 4, name: 'UPL Saaf Fungicide (500g)', price: 320, mrp: 450, slug: 'upl-1', rankTag: 'High Yield', brand: 'UPL', category_slug: 'protection', image: 'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&q=80&w=800' },
  { id: 5, name: 'Power Sprayer 16L', price: 2400, mrp: 3500, slug: 'sprayer-1', rankTag: 'Durable', brand: 'Aspee', category_slug: 'machinery', image: 'https://images.unsplash.com/photo-1595113316349-9fa4ee24f884?auto=format&fit=crop&q=80&w=800' },
  
  // Mulching
  { id: 101, name: 'Kaveri Mulching (600m, 3.3ft, 25 Micron)', price: 2500, mrp: 3200, slug: 'km-1', brand: 'Kaveri', urgencyTag: 'Best Seller', category_slug: 'mulching', image: 'https://images.unsplash.com/photo-1595113316349-9fa4ee24f884?auto=format&fit=crop&q=80&w=800' },
  { id: 102, name: 'Suraksha Mulching (600m, 4ft, 25 Micron)', price: 3450, mrp: 4500, slug: 'sm-1', brand: 'Suraksha', urgencyTag: 'Premium Quality', category_slug: 'mulching', image: 'https://images.unsplash.com/photo-1595113316349-9fa4ee24f884?auto=format&fit=crop&q=80&w=800' },
  { id: 103, name: 'Arka Mulching (1000m, 40cm, 0.2)', price: 1900, mrp: 2600, slug: 'am-1', brand: 'Arka', category_slug: 'mulching', image: 'https://images.unsplash.com/photo-1595113316349-9fa4ee24f884?auto=format&fit=crop&q=80&w=800' },
  { id: 104, name: 'Kaveri Mulching 30 Micron (3.3ft)', price: 220, mrp: 280, slug: 'km-2', brand: 'Kaveri', variantLabel: 'per kg', category_slug: 'mulching', image: 'https://images.unsplash.com/photo-1595113316349-9fa4ee24f884?auto=format&fit=crop&q=80&w=800' },
  { id: 105, name: 'Suraksha Mulching 30 Micron (4ft)', price: 220, mrp: 280, slug: 'sm-2', brand: 'Suraksha', variantLabel: 'per kg', category_slug: 'mulching', image: 'https://images.unsplash.com/photo-1595113316349-9fa4ee24f884?auto=format&fit=crop&q=80&w=800' },
  
  // Drip
  { id: 201, name: '16mm Inline Gold Drip (400m, 30cm)', price: 1900, mrp: 2400, slug: 'dg-1', brand: 'RJ Gold', urgencyTag: 'High Demand', category_slug: 'drip-irrigation', image: 'https://images.unsplash.com/photo-1592982537447-6f2a6a0c3c1b?auto=format&fit=crop&q=80&w=800' },
  { id: 202, name: '16mm Inline Silver Drip (15cm)', price: 1850, mrp: 2300, slug: 'ds-1', brand: 'RJ Silver', category_slug: 'drip-irrigation', image: 'https://images.unsplash.com/photo-1592982537447-6f2a6a0c3c1b?auto=format&fit=crop&q=80&w=800' },
  { id: 203, name: 'Flat Drip (900m, 15cm)', price: 2000, mrp: 2800, slug: 'fd-1', brand: 'Arka', category_slug: 'drip-irrigation', image: 'https://images.unsplash.com/photo-1592982537447-6f2a6a0c3c1b?auto=format&fit=crop&q=80&w=800' },
  { id: 204, name: 'Plain Platinum Drip (300m)', price: 1550, mrp: 2100, slug: 'dp-1', brand: 'Platinum', category_slug: 'drip-irrigation', image: 'https://images.unsplash.com/photo-1592982537447-6f2a6a0c3c1b?auto=format&fit=crop&q=80&w=800' },
  { id: 205, name: '16mm Inline Silver Drip (30cm)', price: 1650, mrp: 2100, slug: 'ds-2', brand: 'RJ Silver', category_slug: 'drip-irrigation', image: 'https://images.unsplash.com/photo-1592982537447-6f2a6a0c3c1b?auto=format&fit=crop&q=80&w=800' },
  
  // Essentials
  { id: 301, name: 'Complete CCTV Security System', price: 9500, mrp: 15000, slug: 'cc-1', brand: 'Security', urgencyTag: 'Safety First', category_slug: 'equipment', image: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&q=80&w=800' },
  { id: 302, name: 'Bamboo Stick (Quality 1)', price: 58, mrp: 75, slug: 'bs-1', brand: 'Premium', variantLabel: 'per piece', category_slug: 'bamboo-sticks', image: 'https://images.unsplash.com/photo-1584346133934-a3afd2a33c4c?auto=format&fit=crop&q=80&w=800' },
  { id: 303, name: 'Shade Net 50% (Tape Net)', price: 22, mrp: 35, slug: 'sn-1', brand: 'Shade', variantLabel: 'per meter', category_slug: 'shade-net', image: 'https://images.unsplash.com/photo-1595113316349-9fa4ee24f884?auto=format&fit=crop&q=80&w=800' },
  { id: 304, name: 'Insect Net (32/meter)', price: 32, mrp: 50, slug: 'in-1', brand: 'Protection', variantLabel: 'per meter', category_slug: 'protection', image: 'https://images.unsplash.com/photo-1595113316349-9fa4ee24f884?auto=format&fit=crop&q=80&w=800' },
  { id: 305, name: 'Arka 25 Micron (3.3ft)', price: 2450, mrp: 3100, slug: 'am-2', brand: 'Arka', category_slug: 'mulching', image: 'https://images.unsplash.com/photo-1595113316349-9fa4ee24f884?auto=format&fit=crop&q=80&w=800' }
]

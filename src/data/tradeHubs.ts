export interface TradeHub {
  id: string;
  city: string;
  portCode: string;
  region: string;
  lat: number;
  lon: number;
  x: number;
  y: number;
  commodityFocus: string;
  isOrigin?: boolean;
}

export const TRADE_HUBS: TradeHub[] = [
  { id: 'muria', city: 'Semarang / Muria', portCode: 'IDSRG', region: 'Central Java (Origin)', lat: -6.97, lon: 110.42, x: 765, y: 268, commodityFocus: 'Coffee · Sugar · Briquette', isOrigin: true },
  { id: 'surabaya', city: 'Surabaya / Bitung', portCode: 'IDSUB', region: 'East Java & Sulawesi', lat: -7.25, lon: 112.75, x: 785, y: 274, commodityFocus: 'VCO · Copra', isOrigin: true },
  { id: 'singapore', city: 'Singapore', portCode: 'SGSIN', region: 'ASEAN Hub', lat: 1.35, lon: 103.82, x: 745, y: 238, commodityFocus: 'Transshipment & Regional' },
  { id: 'tokyo', city: 'Tokyo / Yokohama', portCode: 'JPYOK', region: 'East Asia', lat: 35.44, lon: 139.64, x: 845, y: 142, commodityFocus: 'Coconut Sugar · Coffee' },
  { id: 'dubai', city: 'Jebel Ali (Dubai)', portCode: 'AEDXB', region: 'Middle East', lat: 25.01, lon: 55.06, x: 615, y: 185, commodityFocus: 'Charcoal Briquette · Coffee' },
  { id: 'rotterdam', city: 'Rotterdam', portCode: 'NLRTM', region: 'Western Europe', lat: 51.92, lon: 4.48, x: 478, y: 104, commodityFocus: 'Muria Coffee · VCO' },
  { id: 'hamburg', city: 'Hamburg', portCode: 'DEHAM', region: 'Northern Europe', lat: 53.55, lon: 9.99, x: 492, y: 98, commodityFocus: 'Virgin Coconut Oil' },
  { id: 'ny', city: 'New York / Savannah', portCode: 'USNYC', region: 'North America', lat: 40.71, lon: -74.0, x: 245, y: 132, commodityFocus: 'Organic Coconut Sugar' },
  { id: 'sydney', city: 'Sydney', portCode: 'AUSYD', region: 'Oceania', lat: -33.86, lon: 151.21, x: 878, y: 342, commodityFocus: 'Charcoal Briquette · Coffee' },
];

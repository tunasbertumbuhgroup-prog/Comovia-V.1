import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, Loader2, MapPin, Search } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

interface PlaceResultItem {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  googleMapsUri?: string;
}

const QUICK_QUERIES = [
  'Tanjung Priok Port Jakarta',
  'Tanjung Perak Port Surabaya',
  'Belawan Port Medan',
  'Port of Singapore',
  'Port of Rotterdam',
];

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

interface InnerProps {
  queryText: string;
  searchNonce: number;
  isId: boolean;
  onError: (msg: string | null) => void;
  onLoadingChange: (loading: boolean) => void;
  onResultsChange: (items: PlaceResultItem[]) => void;
  selectedId: string | null;
  onSelectId: (id: string | null) => void;
  results: PlaceResultItem[];
}

const TradeMapInner: React.FC<InnerProps> = ({
  queryText,
  searchNonce,
  isId,
  onError,
  onLoadingChange,
  onResultsChange,
  selectedId,
  onSelectId,
  results,
}) => {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const coreLib = useMapsLibrary('core');
  const lastKeyRef = useRef('');
  const onErrorRef = useRef(onError);
  const onLoadingRef = useRef(onLoadingChange);
  const onResultsRef = useRef(onResultsChange);
  onErrorRef.current = onError;
  onLoadingRef.current = onLoadingChange;
  onResultsRef.current = onResultsChange;

  const runSearch = useCallback(
    async (text: string, requestKey: string) => {
      if (!placesLib || !coreLib || !map) return;
      onLoadingRef.current(true);
      onErrorRef.current(null);
      try {
        const { places } = await placesLib.Place.searchByText({
          textQuery: text,
          fields: ['id', 'displayName', 'formattedAddress', 'location', 'googleMapsURI'],
          maxResultCount: 8,
          language: isId ? 'id' : 'en',
          region: 'ID',
        });
        const mapped: PlaceResultItem[] = [];
        const bounds = new coreLib.LatLngBounds();
        for (const p of places ?? []) {
          if (!p.location) continue;
          const lat = p.location.lat();
          const lng = p.location.lng();
          mapped.push({
            id: p.id,
            name: p.displayName ?? text,
            address: p.formattedAddress ?? '',
            lat,
            lng,
            googleMapsUri: p.googleMapsURI ?? undefined,
          });
          bounds.extend({ lat, lng });
        }
        onResultsRef.current(mapped);
        if (mapped.length > 0) {
          onSelectId(mapped[0].id);
          if (mapped.length === 1) {
            map.setCenter({ lat: mapped[0].lat, lng: mapped[0].lng });
            map.setZoom(12);
          } else {
            map.fitBounds(bounds, 48);
          }
        } else {
          onSelectId(null);
        }
        lastKeyRef.current = requestKey;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('429')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onErrorRef.current(
          isId
            ? 'Gagal mencari lokasi di Google Maps. Periksa koneksi atau kuota API.'
            : 'Unable to load place results. Please check your network or API quota.'
        );
        lastKeyRef.current = requestKey;
      } finally {
        onLoadingRef.current(false);
      }
    },
    [placesLib, coreLib, map, isId, onSelectId]
  );

  useEffect(() => {
    const trimmed = queryText.trim();
    if (!trimmed || searchNonce === 0 || !placesLib || !coreLib || !map) return;
    const key = `${searchNonce}:${trimmed}`;
    if (lastKeyRef.current === key) return;
    void runSearch(trimmed, key);
  }, [queryText, searchNonce, placesLib, coreLib, map, runSearch]);

  const activePlace = results.find((r) => r.id === selectedId) ?? null;

  return (
    <div className="h-[460px] w-full overflow-hidden rounded-sm border border-[#0E1525]/12 bg-[#F1F2F4]">
      <GoogleMap
        defaultCenter={{ lat: -6.1025, lng: 106.8805 }}
        defaultZoom={5}
        mapId="DEMO_MAP_ID"
        gestureHandling="greedy"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        {results.map((item) => (
          <AdvancedMarker
            key={item.id}
            position={{ lat: item.lat, lng: item.lng }}
            title={item.name}
            onClick={() => onSelectId(item.id)}
          >
            <Pin background="#7A1F33" borderColor="#FFFFFF" glyphColor="#FFFFFF" />
          </AdvancedMarker>
        ))}

        {activePlace && (
          <InfoWindow
            position={{ lat: activePlace.lat, lng: activePlace.lng }}
            onCloseClick={() => onSelectId(null)}
          >
            <div className="max-w-[240px] space-y-1 text-xs text-[#0B1220]">
              <p className="font-semibold">{activePlace.name}</p>
              {activePlace.address && <p className="text-[11px] text-[#475569]">{activePlace.address}</p>}
              {activePlace.googleMapsUri && (
                <a
                  href={activePlace.googleMapsUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 pt-1 text-[11px] font-semibold text-[#7A1F33] underline"
                >
                  <span>{isId ? 'Buka di Google Maps' : 'Open in Google Maps'}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
};

export const TradePortsMapView: React.FC = () => {
  const { activeLanguage } = useLanguage();
  const isId = activeLanguage.baseCode === 'id';

  const [input, setInput] = useState('Tanjung Priok Port Jakarta');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [searchNonce, setSearchNonce] = useState(0);
  const [results, setResults] = useState<PlaceResultItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const triggerSearch = (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setInput(clean);
    setSubmittedQuery(clean);
    setSearchNonce((n) => n + 1);
  };

  if (!MAPS_API_KEY) {
    return (
      <div className="rounded-sm border border-amber-200 bg-amber-50 p-6 text-xs text-amber-950">
        {isId
          ? 'Kunci Google Maps Platform belum tersedia pada lingkungan ini.'
          : 'Google Maps Platform key is not available in this environment.'}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="border-b border-[#0E1525]/10 pb-5">
        <p className="text-xs font-medium text-[#7A1F33]">
          {isId ? 'Integrasi Resmi Google Maps Platform' : 'Official Google Maps Platform'}
        </p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#0B1220]">
          {isId ? 'Peta Pelabuhan & Logistik' : 'Ports & Logistics Map'}
        </h1>
        <p className="mt-1 text-xs text-[#475569]">
          {isId
            ? 'Cari pelabuhan muat/bongkar, gudang supplier, atau kantor mitra secara langsung melalui Places API (New).'
            : 'Search loading/destination ports, supplier warehouses, or partner offices live via Places API (New).'}
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          triggerSearch(input);
        }}
        className="flex flex-wrap gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isId ? 'Cari pelabuhan, kota, atau alamat gudang…' : 'Search port, city, or warehouse…'}
          className="flex-1 min-w-[220px] rounded-sm border border-[#0E1525]/20 bg-white px-3.5 py-2 text-xs"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center gap-1.5 rounded-sm bg-[#7A1F33] px-4 py-2 text-xs font-semibold text-white hover:bg-[#932A41] disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
          <span>{isId ? 'Cari Lokasi' : 'Search'}</span>
        </button>
      </form>

      <div className="flex flex-wrap gap-1.5">
        {QUICK_QUERIES.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => triggerSearch(q)}
            className="rounded-sm border border-[#0E1525]/15 bg-white px-2.5 py-1 text-[11px] font-medium text-[#475569] hover:border-[#7A1F33]/40 hover:text-[#7A1F33]"
          >
            {q}
          </button>
        ))}
      </div>

      {errorMsg && (
        <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-900">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <APIProvider apiKey={MAPS_API_KEY} language={isId ? 'id' : 'en'} region="ID">
            <TradeMapInner
              queryText={submittedQuery}
              searchNonce={searchNonce}
              isId={isId}
              onError={setErrorMsg}
              onLoadingChange={setLoading}
              onResultsChange={setResults}
              selectedId={selectedId}
              onSelectId={setSelectedId}
              results={results}
            />
          </APIProvider>
        </div>

        <aside className="rounded-sm border border-[#0E1525]/12 bg-white p-4 lg:col-span-4 space-y-2">
          <div className="flex items-center gap-2 border-b border-[#0E1525]/10 pb-2.5">
            <MapPin className="h-4 w-4 text-[#7A1F33]" />
            <h2 className="font-display text-lg font-semibold text-[#0B1220]">
              {isId ? 'Hasil Pencarian' : 'Search Results'}
            </h2>
          </div>
          {results.length === 0 ? (
            <p className="py-10 text-center text-xs text-[#64748B]">
              {isId
                ? 'Klik "Cari Lokasi" atau pilih pelabuhan di atas untuk menampilkan pin live.'
                : 'Click "Search" or pick a quick port above to load live pins.'}
            </p>
          ) : (
            <ul className="divide-y divide-[#0E1525]/10 max-h-[380px] overflow-y-auto">
              {results.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full px-2 py-2.5 text-left text-xs hover:bg-[#FAF9F6] ${
                      selectedId === item.id ? 'bg-[#7A1F33]/5' : ''
                    }`}
                  >
                    <p className="font-semibold text-[#0B1220]">{item.name}</p>
                    {item.address && <p className="mt-0.5 text-[11px] text-[#475569]">{item.address}</p>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
};

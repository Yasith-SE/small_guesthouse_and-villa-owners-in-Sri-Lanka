import { useState } from 'react';
import {
  BookmarkPlus,
  Check,
  ExternalLink,
  Globe,
  Loader2,
  MapPin,
  Navigation,
  Search,
} from 'lucide-react';
import type { MapsPlace, SavedLocalTip, SearchSource, VillaProfile } from '../types';

interface GuideScreenProps {
  villa: VillaProfile;
  savedTips: SavedLocalTip[];
  onSaveTipAsReply: (title: string, body: string, kind: 'maps' | 'search', sourceUrl?: string) => void;
}

const MAPS_SUGGESTIONS = [
  'Best egg hoppers and local rice & curry',
  'Quiet coffee shops with good Wi-Fi',
  'Nearest pharmacy and ATM',
  'Sunset viewpoints and swimming beaches',
];

const SEARCH_SUGGESTIONS = [
  'When is the next Sri Lanka Full Moon Poya day?',
  'Today weather and sunset time in Galle Fort',
  'Scenic train tips from Kandy to Ella',
  'Best tourist SIM card and tipping etiquette in Sri Lanka',
];

export function GuideScreen({
  villa,
  savedTips,
  onSaveTipAsReply,
}: GuideScreenProps) {
  const [mode, setMode] = useState<'maps' | 'search'>('maps');

  // Maps state
  const [mapsQuery, setMapsQuery] = useState('');
  const [mapsLoading, setMapsLoading] = useState(false);
  const [mapsError, setMapsError] = useState<string | null>(null);
  const [mapsSummary, setMapsSummary] = useState('');
  const [mapsPlaces, setMapsPlaces] = useState<MapsPlace[]>([]);
  const [useDeviceLocation, setUseDeviceLocation] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchAnswer, setSearchAnswer] = useState('');
  const [searchSources, setSearchSources] = useState<SearchSource[]>([]);

  const [justSavedKey, setJustSavedKey] = useState<string | null>(null);

  function markSaved(key: string) {
    setJustSavedKey(key);
    window.setTimeout(() => setJustSavedKey(null), 2000);
  }

  async function runMapsSearch(customQuery?: string) {
    const q = (customQuery ?? mapsQuery).trim();
    if (!q) return;
    setMapsQuery(q);
    setMapsLoading(true);
    setMapsError(null);

    let latitude = villa.latitude;
    let longitude = villa.longitude;

    if (useDeviceLocation && navigator.geolocation) {
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 })
        );
        latitude = pos.coords.latitude;
        longitude = pos.coords.longitude;
      } catch {
        // Fall back smoothly to villa coordinates
      }
    }

    try {
      const response = await fetch('/api/assistant/maps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          location: villa.location,
          latitude,
          longitude,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not load nearby places.');
      }
      setMapsSummary(data.summary || '');
      setMapsPlaces(Array.isArray(data.places) ? data.places : []);
    } catch (err) {
      setMapsError(err instanceof Error ? err.message : 'Maps lookup failed.');
    } finally {
      setMapsLoading(false);
    }
  }

  async function runWebSearch(customQuery?: string) {
    const q = (customQuery ?? searchQuery).trim();
    if (!q) return;
    setSearchQuery(q);
    setSearchLoading(true);
    setSearchError(null);

    try {
      const response = await fetch('/api/assistant/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          location: villa.location,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not check fresh facts.');
      }
      setSearchAnswer(data.answer || '');
      setSearchSources(Array.isArray(data.sources) ? data.sources : []);
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Search lookup failed.');
    } finally {
      setSearchLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header & Mode Switch */}
      <section className="rounded-3xl border border-[#DCE2DA] bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#52635A]">
              Centered on {villa.location}
              <span aria-hidden="true" className="mx-2">·</span>
              Google Maps & Search
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-[#16261E] sm:text-3xl">
              Local guide
            </h1>
            <p className="text-sm text-[#52635A] max-w-xl">
              Look up real nearby restaurants, pharmacies, weather, or Poya day updates — then save the best answer straight into your Quick Replies.
            </p>
          </div>

          <div className="inline-flex rounded-2xl bg-[#EEF1EC] p-1 shrink-0">
            <button
              type="button"
              onClick={() => setMode('maps')}
              className={`min-h-[42px] px-4 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'maps'
                  ? 'bg-white text-[#16261E] shadow-xs'
                  : 'text-[#52635A] hover:text-[#16261E]'
              }`}
            >
              <MapPin className="h-4 w-4" />
              <span>Nearby Places</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('search')}
              className={`min-h-[42px] px-4 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'search'
                  ? 'bg-white text-[#16261E] shadow-xs'
                  : 'text-[#52635A] hover:text-[#16261E]'
              }`}
            >
              <Globe className="h-4 w-4" />
              <span>Fresh Facts</span>
            </button>
          </div>
        </div>

        {mode === 'maps' ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runMapsSearch();
            }}
            className="space-y-3 pt-2"
          >
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <MapPin className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6A7B71]" />
                <input
                  type="text"
                  value={mapsQuery}
                  onChange={(e) => setMapsQuery(e.target.value)}
                  placeholder="Find cafes, seafood, tuk-tuks, pharmacy, beach…"
                  className="min-h-[48px] w-full rounded-2xl border border-[#DCE2DA] bg-[#F6F7F4] pl-11 pr-4 text-sm text-[#16261E] placeholder:text-[#74847B] focus:border-[#1D6F4E] focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={mapsLoading || !mapsQuery.trim()}
                className="min-h-[48px] px-5 rounded-2xl bg-[#1D6F4E] text-white text-sm font-semibold hover:bg-[#15553B] disabled:opacity-50 transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                {mapsLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                <span>{mapsLoading ? 'Searching…' : 'Find Places'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {MAPS_SUGGESTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => runMapsSearch(item)}
                  className="min-h-[38px] px-3.5 rounded-xl bg-[#F6F7F4] border border-[#E2E7E0] text-xs font-medium text-[#314239] hover:border-[#1D6F4E] hover:text-[#1D6F4E] transition-colors cursor-pointer"
                >
                  {item}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setUseDeviceLocation((v) => !v)}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                  useDeviceLocation
                    ? 'bg-[#E8F2ED] text-[#1D6F4E]'
                    : 'bg-[#F6F7F4] text-[#52635A] hover:text-[#16261E]'
                }`}
              >
                <Navigation className="h-3.5 w-3.5" />
                <span>{useDeviceLocation ? 'Using my GPS' : 'Use my GPS'}</span>
              </button>
            </div>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runWebSearch();
            }}
            className="space-y-3 pt-2"
          >
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Globe className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6A7B71]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ask about weather, Poya dates, trains, surf season…"
                  className="min-h-[48px] w-full rounded-2xl border border-[#DCE2DA] bg-[#F6F7F4] pl-11 pr-4 text-sm text-[#16261E] placeholder:text-[#74847B] focus:border-[#1D6F4E] focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={searchLoading || !searchQuery.trim()}
                className="min-h-[48px] px-5 rounded-2xl bg-[#1D6F4E] text-white text-sm font-semibold hover:bg-[#15553B] disabled:opacity-50 transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                {searchLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                <span>{searchLoading ? 'Checking…' : 'Check Facts'}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {SEARCH_SUGGESTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => runWebSearch(item)}
                  className="min-h-[38px] px-3.5 rounded-xl bg-[#F6F7F4] border border-[#E2E7E0] text-xs font-medium text-[#314239] hover:border-[#1D6F4E] hover:text-[#1D6F4E] transition-colors cursor-pointer"
                >
                  {item}
                </button>
              ))}
            </div>
          </form>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Live Grounded Results */}
        <section className="lg:col-span-7 space-y-4">
          {mode === 'maps' ? (
            <>
              {mapsError && (
                <div className="rounded-2xl bg-[#FBF3E6] border border-[#EFD7B3] p-4 text-sm text-[#804D0B]">
                  {mapsError}
                </div>
              )}

              {mapsSummary ? (
                <div className="rounded-3xl border border-[#DCE2DA] bg-white p-5 sm:p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#52635A]">Google Maps result</p>
                      <h2 className="text-xl font-semibold text-[#16261E] mt-0.5">{mapsQuery}</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onSaveTipAsReply(mapsQuery, mapsSummary, 'maps', mapsPlaces[0]?.url);
                        markSaved('maps-summary');
                      }}
                      className="min-h-[42px] px-3.5 rounded-xl bg-[#E8F2ED] text-xs font-semibold text-[#1D6F4E] hover:bg-[#D5E9DF] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {justSavedKey === 'maps-summary' ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Saved</span>
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="h-3.5 w-3.5" />
                          <span>Save to Replies</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-sm leading-relaxed text-[#2F4037] whitespace-pre-line">
                    {mapsSummary}
                  </p>

                  {mapsPlaces.length > 0 && (
                    <div className="pt-4 border-t border-[#EEF1EC] space-y-3">
                      <h3 className="text-sm font-semibold text-[#16261E]">Map links to share</h3>
                      <div className="grid grid-cols-1 gap-2.5">
                        {mapsPlaces.map((place) => (
                          <div
                            key={place.url}
                            className="rounded-2xl bg-[#F6F7F4] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="min-w-0 space-y-1">
                              <a
                                href={place.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D6F4E] hover:underline"
                              >
                                <span>{place.name}</span>
                                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                              </a>
                              {place.snippets[0] && (
                                <p className="text-xs text-[#52635A] line-clamp-2">
                                  “{place.snippets[0]}”
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                onSaveTipAsReply(
                                  place.name,
                                  `We recommend *${place.name}* near {{location}}.\nMap: ${place.url}`,
                                  'maps',
                                  place.url
                                );
                                markSaved(place.url);
                              }}
                              className="min-h-[40px] px-3.5 rounded-xl bg-white border border-[#DCE2DA] text-xs font-semibold text-[#16261E] hover:border-[#1D6F4E] whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {justSavedKey === place.url ? 'Saved!' : 'Add Tip'}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-3xl border border-[#DCE2DA] bg-white px-6 py-12 text-center">
                  <MapPin className="h-8 w-8 text-[#8B9A91] mx-auto mb-3" />
                  <h2 className="text-lg font-semibold text-[#16261E]">
                    Discover real spots around {villa.location}
                  </h2>
                  <p className="mt-1 text-sm text-[#52635A] max-w-sm mx-auto">
                    Tap a suggestion above to pull real Google Maps links you can send guests right on WhatsApp.
                  </p>
                </div>
              )}
            </>
          ) : (
            <>
              {searchError && (
                <div className="rounded-2xl bg-[#FBF3E6] border border-[#EFD7B3] p-4 text-sm text-[#804D0B]">
                  {searchError}
                </div>
              )}

              {searchAnswer ? (
                <div className="rounded-3xl border border-[#DCE2DA] bg-white p-5 sm:p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#52635A]">Google Search update</p>
                      <h2 className="text-xl font-semibold text-[#16261E] mt-0.5">{searchQuery}</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onSaveTipAsReply(searchQuery, searchAnswer, 'search', searchSources[0]?.url);
                        markSaved('search-answer');
                      }}
                      className="min-h-[42px] px-3.5 rounded-xl bg-[#E8F2ED] text-xs font-semibold text-[#1D6F4E] hover:bg-[#D5E9DF] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {justSavedKey === 'search-answer' ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Saved</span>
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="h-3.5 w-3.5" />
                          <span>Save to Replies</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-sm leading-relaxed text-[#2F4037] whitespace-pre-line">
                    {searchAnswer}
                  </p>

                  {searchSources.length > 0 && (
                    <div className="pt-4 border-t border-[#EEF1EC] space-y-2">
                      <h3 className="text-xs font-semibold text-[#52635A]">Sources</h3>
                      <div className="flex flex-col gap-1.5">
                        {searchSources.map((src) => (
                          <a
                            key={src.url}
                            href={src.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D6F4E] hover:underline truncate"
                          >
                            <ExternalLink className="h-3 w-3 shrink-0" />
                            <span className="truncate">{src.title}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-3xl border border-[#DCE2DA] bg-white px-6 py-12 text-center">
                  <Globe className="h-8 w-8 text-[#8B9A91] mx-auto mb-3" />
                  <h2 className="text-lg font-semibold text-[#16261E]">
                    Check fresh local facts before replying
                  </h2>
                  <p className="mt-1 text-sm text-[#52635A] max-w-sm mx-auto">
                    Look up Poya day alcohol rules, weather, sunset times, or hill-country train schedules in one tap.
                  </p>
                </div>
              )}
            </>
          )}
        </section>

        {/* Saved Starter Tips */}
        <aside className="lg:col-span-5 rounded-3xl border border-[#DCE2DA] bg-white p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#16261E]">Saved local notes</h2>
            <span className="text-xs font-medium text-[#52635A] tabular-nums">
              {savedTips.length} saved
            </span>
          </div>

          {savedTips.length === 0 ? (
            <p className="text-sm text-[#52635A]">
              Any place or fact you save from Google Maps or Search appears here and in your Quick Replies library.
            </p>
          ) : (
            <div className="divide-y divide-[#EEF1EC]">
              {savedTips.map((tip) => (
                <div key={tip.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#16261E]">{tip.title}</h3>
                    <span className="text-[11px] font-medium text-[#52635A] shrink-0">
                      {tip.kind === 'maps' ? 'Maps' : 'Search'}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#45564D] whitespace-pre-line">
                    {tip.body}
                  </p>
                  {tip.sourceUrl && (
                    <a
                      href={tip.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1D6F4E] hover:underline"
                    >
                      <span>Open link</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

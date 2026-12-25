import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { ALL_STATES_DATABASE, normalizeStateName } from '../data/allStatesData.ts';
import { useLanguage } from '../context/LanguageContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { Radio } from 'lucide-react';

interface LeafletIndiaMapProps {
  onSelectState: (stateName: string) => void;
  activeStateName?: string | null;
}

export const LeafletIndiaMap: React.FC<LeafletIndiaMapProps> = ({
  onSelectState,
  activeStateName,
}) => {
  const { t, translateState, currentLang } = useLanguage();
  const { resolvedTheme } = useTheme();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const geojsonLayerRef = useRef<L.GeoJSON | null>(null);
  const categoryMarkersRef = useRef<L.LayerGroup | null>(null);
  const stateMarkersRef = useRef<L.LayerGroup | null>(null);
  const activeStateNameRef = useRef<string | null>(activeStateName ? normalizeStateName(activeStateName) : null);

  useEffect(() => {
    activeStateNameRef.current = activeStateName ? normalizeStateName(activeStateName) : null;
  }, [activeStateName]);

  const [mapType, setMapType] = useState<'satellite' | 'street'>('satellite');
  const [selectedCategory, setSelectedCategory] = useState<string>('none');
  const [hoveredState, setHoveredState] = useState<string | null>(null);

  const SAT_TILE_URL = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
  const SAT_ATTR = "Tiles © Esri, Maxar, Earthstar Geographics";
  const STREET_TILE_URL = "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
  const DARK_STREET_TILE_URL = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
  const STREET_ATTR = "&copy; OpenStreetMap contributors &copy; CARTO";

  // Category markers data for optional on-demand exploration
  const categoryData: Record<string, { name: string; state: string; lat: number; lng: number; desc: string }[]> = {
    forts: [
      { name: 'Raigad Fort', state: 'Maharashtra', lat: 18.2346, lng: 73.4414, desc: 'Sovereign Maratha Capital Citadel' },
      { name: 'Mehrangarh Fort', state: 'Rajasthan', lat: 26.2980, lng: 73.0189, desc: 'Sandstone Rathore Fortress' },
      { name: 'Chittorgarh Fort', state: 'Rajasthan', lat: 24.8879, lng: 74.6452, desc: 'Historic Sisodia Citadel' },
      { name: 'Golconda Fort', state: 'Telangana', lat: 17.3833, lng: 78.4011, desc: 'Acoustic Medieval Fortress' },
      { name: 'Gwalior Fort', state: 'Madhya Pradesh', lat: 26.2307, lng: 78.1695, desc: 'Pearl in the Necklace of Forts' },
      { name: 'Kumbhalgarh Fort', state: 'Rajasthan', lat: 25.1479, lng: 73.5873, desc: '36km Continuous Wall' }
    ],
    temples: [
      { name: 'Trimbakeshwar Temple', state: 'Maharashtra', lat: 19.9322, lng: 73.5308, desc: 'Godavari River Jyotirlinga' },
      { name: 'Kashi Vishwanath', state: 'Uttar Pradesh', lat: 25.3109, lng: 83.0107, desc: 'Sacred Ganges Jyotirlinga' },
      { name: 'Brihadisvara Temple', state: 'Tamil Nadu', lat: 10.7828, lng: 79.1318, desc: 'Great Living Chola Granite Vimana' },
      { name: 'Meenakshi Amman', state: 'Tamil Nadu', lat: 9.9195, lng: 78.1193, desc: 'Towering Sculpted Gopurams' },
      { name: 'Padmanabhaswamy Temple', state: 'Kerala', lat: 8.4831, lng: 76.9436, desc: 'Reclining Anantha Vishnu Shrine' },
      { name: 'Konark Sun Temple', state: 'Odisha', lat: 19.8876, lng: 86.0945, desc: '24-Spoke Stone Chariot' }
    ],
    caves: [
      { name: 'Kailasa Temple (Ellora Cave 16)', state: 'Maharashtra', lat: 20.0258, lng: 75.1793, desc: 'Monolithic Top-Down Basalt Marvel' },
      { name: 'Ajanta Caves', state: 'Maharashtra', lat: 20.5519, lng: 75.7033, desc: '2nd c. BCE Jataka Murals' },
      { name: 'Elephanta Island Caves', state: 'Maharashtra', lat: 18.9633, lng: 72.9315, desc: 'Trimurti Sadashiva Monolith' },
      { name: 'Bhimbetka Rock Shelters', state: 'Madhya Pradesh', lat: 22.9372, lng: 77.6133, desc: '30,000-year-old Prehistoric Art' },
      { name: 'Badami Cave Temples', state: 'Karnataka', lat: 15.9189, lng: 75.6830, desc: 'Chalukya Red Sandstone Shrines' }
    ]
  };

  // Neutral state styling rule: NO permanent colored fills, NO opacity blocking the real satellite map!
  const neutralStyle: L.PathOptions = {
    color: 'rgba(255, 255, 255, 0.45)', // subtle light boundary
    weight: 1.2,
    fillColor: '#ffffff',
    fillOpacity: 0.04, // barely visible transparent veil so underlying map is fully clear
    interactive: true,
  };

  // Hover styling rule: temporarily highlights ONLY the hovered state with warm terracotta glow
  const hoverStyle: L.PathOptions = {
    color: '#ffdcc1',
    weight: 2.5,
    fillColor: '#c85a32',
    fillOpacity: 0.38,
  };

  // Selected state persistent outline (if in state mode)
  const activeStyle: L.PathOptions = {
    color: '#ffdcc1',
    weight: 3.0,
    fillColor: '#9f3c16',
    fillOpacity: 0.35,
  };

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [22.8, 79.2],
        zoom: 5,
        minZoom: 4,
        maxZoom: 14,
        zoomControl: true,
      });

      L.tileLayer(SAT_TILE_URL, {
        attribution: SAT_ATTR,
        maxZoom: 18,
      }).addTo(map);

      mapInstanceRef.current = map;
      categoryMarkersRef.current = L.layerGroup().addTo(map);
      stateMarkersRef.current = L.layerGroup().addTo(map);

      // Load India State boundaries GeoJSON
      const REMOTE_GEOJSON_URL = "https://raw.githubusercontent.com/geohacker/india/master/state/india_state.geojson";

      fetch(REMOTE_GEOJSON_URL)
        .then((res) => {
          if (!res.ok) throw new Error("GeoJSON fetch error");
          return res.json();
        })
        .then((geojson) => {
          if (!mapInstanceRef.current) return;

          const layer = L.geoJSON(geojson, {
            style: (feature) => {
              const raw = feature?.properties?.st_nm || feature?.properties?.NAME_1 || feature?.properties?.name || '';
              const canonical = normalizeStateName(raw);
              if (activeStateNameRef.current && canonical.toLowerCase() === activeStateNameRef.current.toLowerCase()) {
                return activeStyle;
              }
              return neutralStyle;
            },
            onEachFeature: (feature, l) => {
              const raw = feature?.properties?.st_nm || feature?.properties?.NAME_1 || feature?.properties?.name || 'State';
              const canonical = normalizeStateName(raw);

              l.on('mouseover', () => {
                setHoveredState(canonical);
                if ((l as any).setStyle) {
                  (l as any).setStyle(hoverStyle);
                  (l as any).bringToFront();
                }
              });

              l.on('mouseout', () => {
                setHoveredState(null);
                if ((l as any).setStyle) {
                  const isActive =
                    activeStateNameRef.current &&
                    canonical.toLowerCase() === activeStateNameRef.current.toLowerCase();
                  (l as any).setStyle(isActive ? activeStyle : neutralStyle);
                }
              });

              l.on('click', () => {
                if ((l as any).getBounds) {
                  map.fitBounds((l as any).getBounds(), { padding: [40, 40], maxZoom: 7 });
                }
                onSelectState(canonical);
              });

              // Select-only tooltip (never auto-navigates)
              l.bindTooltip(`<strong>${canonical}</strong><br/><span style="font-size:11px;color:#dec0b7;">Click to select & preview</span>`, {
                sticky: true,
                direction: 'auto',
                opacity: 0.95,
                className: 'heritage-map-tooltip'
              });
            }
          }).addTo(map);

          geojsonLayerRef.current = layer;
        })
        .catch((err) => {
          console.warn("GeoJSON loading issue:", err);
        });
    }
  }, []);

  // Update styles if activeStateName changes
  useEffect(() => {
    if (!geojsonLayerRef.current) return;
    const target = activeStateName ? normalizeStateName(activeStateName).toLowerCase() : null;
    geojsonLayerRef.current.eachLayer((l: any) => {
      const raw = l.feature?.properties?.st_nm || l.feature?.properties?.NAME_1 || l.feature?.properties?.name || '';
      const canonical = normalizeStateName(raw).toLowerCase();
      const isActive = target && canonical === target;
      if (l.setStyle) {
        l.setStyle(isActive ? activeStyle : neutralStyle);
        if (isActive && l.bringToFront) l.bringToFront();
      }
    });
  }, [activeStateName]);

  // Update tile layer if mapType or resolvedTheme changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        mapInstanceRef.current?.removeLayer(layer);
      }
    });

    const activeUrl = mapType === 'satellite' 
      ? SAT_TILE_URL 
      : (resolvedTheme === 'dark' ? DARK_STREET_TILE_URL : STREET_TILE_URL);
    const activeAttr = mapType === 'satellite' ? SAT_ATTR : STREET_ATTR;

    L.tileLayer(activeUrl, {
      attribution: activeAttr,
      maxZoom: 18,
    }).addTo(mapInstanceRef.current);
  }, [mapType, resolvedTheme]);

  // Update category markers on demand
  useEffect(() => {
    if (!categoryMarkersRef.current || !mapInstanceRef.current) return;
    categoryMarkersRef.current.clearLayers();

    if (selectedCategory !== 'none' && categoryData[selectedCategory]) {
      categoryData[selectedCategory].forEach((item) => {
        const marker = L.circleMarker([item.lat, item.lng], {
          radius: 7,
          fillColor: '#ffdcc1',
          color: '#9f3c16',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.9,
        });

        marker.bindTooltip(`<strong>${item.name}</strong><br/><span style="font-size:11px;">${translateState(item.state)} • ${item.desc}</span>`, {
          direction: 'top',
          offset: [0, -6],
        });

        marker.on('click', () => {
          onSelectState(item.state);
        });

        categoryMarkersRef.current?.addLayer(marker);
      });
    }
  }, [selectedCategory, currentLang, resolvedTheme]);

  // Reactive state markers update on language, selection or theme change
  useEffect(() => {
    if (!stateMarkersRef.current || !mapInstanceRef.current) return;
    stateMarkersRef.current.clearLayers();

    Object.values(ALL_STATES_DATABASE).forEach((profile) => {
      if (!profile.center) return;
      const [lat, lng] = profile.center;
      const localizedName = translateState(profile.name);
      const isActive =
        activeStateName &&
        normalizeStateName(profile.name).toLowerCase() === normalizeStateName(activeStateName).toLowerCase();

      const badgeBg = isActive
        ? 'bg-[#9f3c16] text-white ring-2 ring-[#ffdcc1]'
        : resolvedTheme === 'dark'
          ? 'bg-[#1b1512]/95 text-[#f4eee9] border border-[#4a3b34] hover:bg-[#3d1b10] hover:border-[#ff8b66] hover:text-[#ff8b66]'
          : 'bg-[#fff8f3]/95 text-[#1d1b18] border border-[#dec0b7]/90 hover:bg-[#ffdbcf] hover:border-[#9f3c16] hover:text-[#9f3c16]';

      const customIcon = L.divIcon({
        className: 'state-map-badge',
        html: `<div class="px-2 py-0.5 rounded-full shadow-md text-[10px] font-semibold whitespace-nowrap flex items-center gap-1 cursor-pointer transition-all hover:scale-105 ${badgeBg}"><span class="w-1.5 h-1.5 rounded-full shrink-0 ${isActive ? 'bg-[#ffdcc1]' : 'bg-[#9f3c16]'}"></span><span>${localizedName}</span></div>`,
        iconSize: [0, 0],
        iconAnchor: [35, 10],
      });

      const stateMarker = L.marker([lat, lng], {
        icon: customIcon,
        keyboard: true,
        title: `Select ${profile.name} (${profile.code})`,
      });

      stateMarker.on('click', () => {
        mapInstanceRef.current?.setView([lat, lng], 6, { animate: true });
        onSelectState(profile.name);
      });

      stateMarker.bindTooltip(
        `<strong>${localizedName}</strong> (${profile.code})<br/><span style="font-size:11px;color:#ffdcc1;">${t('state.capital')}: ${profile.capital}</span><br/><span style="font-size:10px;color:#f3ede7;">Click to select & preview</span>`,
        {
          direction: 'top',
          offset: [0, -10],
          className: 'heritage-map-tooltip',
        }
      );

      stateMarkersRef.current?.addLayer(stateMarker);
    });
  }, [currentLang, activeStateName, resolvedTheme]);

  return (
    <div className="relative w-full h-[540px] sm:h-[600px] rounded-2xl overflow-hidden border border-[#dec0b7]/60 dark:border-[#43352f] shadow-lg bg-[#1d1b18]">
      {/* Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Top Left: Mode & Hover HUD */}
      <div className="absolute top-4 left-4 z-[400] flex flex-col gap-1.5 pointer-events-none max-w-[60%]">
        <div className="flex items-center gap-2 bg-[#fff8f3]/95 dark:bg-[#1b1512]/95 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-[#dec0b7]/50 dark:border-[#43352f] shadow-md pointer-events-auto">
          <Radio className="w-3.5 h-3.5 text-[#9f3c16] dark:text-[#ff8b66] animate-pulse shrink-0" />
          <span className="text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] truncate">
            {hoveredState
              ? `${t('preview.region')}: ${translateState(hoveredState)}`
              : activeStateName
                ? `${t('header.exploring')}: ${translateState(activeStateName)}`
                : t('map.atlasHUD')}
          </span>
        </div>

        <div className="text-[11px] text-white/95 bg-black/65 backdrop-blur-md px-3 py-1 rounded-lg pointer-events-auto w-fit">
          Click any state or UT to preview • Use the panel button to open full page
        </div>
      </div>

      {/* Top Right: Tile Switcher & Category Explorer */}
      <div className="absolute top-4 right-4 z-[400] flex flex-col items-end gap-2">
        {/* Layer Switcher */}
        <div className="flex items-center bg-[#fff8f3]/95 dark:bg-[#1b1512]/95 backdrop-blur-md rounded-xl p-1 border border-[#dec0b7]/50 dark:border-[#43352f] shadow-md">
          <button
            type="button"
            onClick={() => setMapType('satellite')}
            className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
              mapType === 'satellite'
                ? 'bg-[#9f3c16] text-white'
                : 'text-[#57423b] dark:text-[#d6c6be] hover:text-[#1d1b18] dark:hover:text-white'
            }`}
          >
            {t('map.satellite')}
          </button>
          <button
            type="button"
            onClick={() => setMapType('street')}
            className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
              mapType === 'street'
                ? 'bg-[#9f3c16] text-white'
                : 'text-[#57423b] dark:text-[#d6c6be] hover:text-[#1d1b18] dark:hover:text-white'
            }`}
          >
            {t('map.terrain')}
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap justify-end items-center gap-1 bg-[#fff8f3]/95 dark:bg-[#1b1512]/95 backdrop-blur-md p-1 rounded-xl border border-[#dec0b7]/50 dark:border-[#43352f] shadow-md text-[11px]">
          {(['none', 'forts', 'temples', 'caves'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#9f3c16] text-white'
                  : 'text-[#57423b] dark:text-[#d6c6be] hover:bg-[#ede7e2] dark:hover:bg-[#2e241f]'
              }`}
            >
              {cat === 'none' ? t('map.clean') : t(`map.${cat}`)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

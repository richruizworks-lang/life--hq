'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';

const LEGACY_VIA_IDS = new Set(['via-100', 'via-505', 'via-44', 'via-79', 'via-64']);

function deriveSmartLaancStatus(airspaceClass, ceilingFt) {
  const cls = String(airspaceClass || 'G').toUpperCase().trim();
  const ceil = Number(ceilingFt ?? 400);
  if (cls === 'G') return 'Not Needed';
  if (ceil <= 0) return 'No Fly - Check Further Coord';
  return 'Pending Coord';
}

function getFaaRegionFromState(stateStr, fullAddress = '') {
  const s = String(stateStr || fullAddress || '').toUpperCase();
  const map = {
    TX: 'ASW (Southwest)', TEXAS: 'ASW (Southwest)',
    LA: 'ASW (Southwest)', LOUISIANA: 'ASW (Southwest)',
    AR: 'ASW (Southwest)', ARKANSAS: 'ASW (Southwest)',
    OK: 'ASW (Southwest)', OKLAHOMA: 'ASW (Southwest)',
    NM: 'ASW (Southwest)', 'NEW MEXICO': 'ASW (Southwest)',
    TN: 'ASO (Southern)', TENNESSEE: 'ASO (Southern)',
    FL: 'ASO (Southern)', FLORIDA: 'ASO (Southern)',
    GA: 'ASO (Southern)', GEORGIA: 'ASO (Southern)',
    AL: 'ASO (Southern)', ALABAMA: 'ASO (Southern)',
    MS: 'ASO (Southern)', MISSISSIPPI: 'ASO (Southern)',
    NC: 'ASO (Southern)', 'NORTH CAROLINA': 'ASO (Southern)',
    SC: 'ASO (Southern)', 'SOUTH CAROLINA': 'ASO (Southern)',
    KY: 'ASO (Southern)', KENTUCKY: 'ASO (Southern)',
    PR: 'ASO (Southern)',
    CA: 'AWP (Western-Pacific)', CALIFORNIA: 'AWP (Western-Pacific)',
    NV: 'AWP (Western-Pacific)', NEVADA: 'AWP (Western-Pacific)',
    AZ: 'AWP (Western-Pacific)', ARIZONA: 'AWP (Western-Pacific)',
    HI: 'AWP (Western-Pacific)', HAWAII: 'AWP (Western-Pacific)',
    CO: 'ANM (Northwest Mtn)', COLORADO: 'ANM (Northwest Mtn)',
    UT: 'ANM (Northwest Mtn)', UTAH: 'ANM (Northwest Mtn)',
    WA: 'ANM (Northwest Mtn)', WASHINGTON: 'ANM (Northwest Mtn)',
    OR: 'ANM (Northwest Mtn)', OREGON: 'ANM (Northwest Mtn)',
    ID: 'ANM (Northwest Mtn)', IDAHO: 'ANM (Northwest Mtn)',
    MT: 'ANM (Northwest Mtn)', MONTANA: 'ANM (Northwest Mtn)',
    WY: 'ANM (Northwest Mtn)', WYOMING: 'ANM (Northwest Mtn)',
    KS: 'ACE (Central)', KANSAS: 'ACE (Central)',
    MO: 'ACE (Central)', MISSOURI: 'ACE (Central)',
    IA: 'ACE (Central)', IOWA: 'ACE (Central)',
    NE: 'ACE (Central)', NEBRASKA: 'ACE (Central)',
    IL: 'AGL (Great Lakes)', ILLINOIS: 'AGL (Great Lakes)',
    IN: 'AGL (Great Lakes)', INDIANA: 'AGL (Great Lakes)',
    MI: 'AGL (Great Lakes)', MICHIGAN: 'AGL (Great Lakes)',
    MN: 'AGL (Great Lakes)', MINNESOTA: 'AGL (Great Lakes)',
    OH: 'AGL (Great Lakes)', OHIO: 'AGL (Great Lakes)',
    WI: 'AGL (Great Lakes)', WISCONSIN: 'AGL (Great Lakes)',
    ND: 'AGL (Great Lakes)', SD: 'AGL (Great Lakes)',
    NY: 'AEA (Eastern)', 'NEW YORK': 'AEA (Eastern)',
    NJ: 'AEA (Eastern)', PA: 'AEA (Eastern)',
    DE: 'AEA (Eastern)', MD: 'AEA (Eastern)',
    VA: 'AEA (Eastern)', WV: 'AEA (Eastern)', DC: 'AEA (Eastern)',
    MA: 'ANE (New England)', CT: 'ANE (New England)',
    ME: 'ANE (New England)', NH: 'ANE (New England)',
    RI: 'ANE (New England)', VT: 'ANE (New England)',
    AK: 'AAL (Alaskan)', ALASKA: 'AAL (Alaskan)',
  };
  if (map[s]) return map[s];
  const tokens = s.split(/[\s,]+/);
  for (const t of tokens) {
    if (map[t]) return map[t];
  }
  return 'ASW (Southwest)';
}

function deriveAmbientSkyCondition(weatherCode, cloudCoverPct, localHour = 12) {
  const code = Number(weatherCode ?? 0);
  const clouds = Number(cloudCoverPct ?? 20);
  if (code >= 45 || clouds >= 75) return 'Overcast';
  if (localHour >= 16 && localHour <= 19 && clouds < 60) return 'Golden Hour';
  if (code >= 2 || clouds >= 30) return 'Partly Cloudy';
  if (localHour >= 11 && localHour <= 15 && clouds < 15) return 'Harsh Midday Sun';
  return 'Sunny';
}

function getWeatherIcon(code) {
  const c = Number(code ?? 0);
  if (c >= 95) return '⛈️';
  if (c >= 61) return '🌧️';
  if (c >= 51) return '🌦️';
  if (c >= 45) return '🌫️';
  if (c >= 3) return '☁️';
  if (c >= 1) return '⛅';
  return '☀️';
}

function degreesToCompass(deg) {
  if (deg === null || deg === undefined || Number.isNaN(Number(deg))) return '--';
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return dirs[Math.round((Number(deg) % 360) / 22.5) % 16];
}

function formatLocalIsoTime(isoStr) {
  if (!isoStr || typeof isoStr !== 'string' || !isoStr.includes('T')) return '--';
  const timePart = isoStr.split('T')[1];
  const [hStr, mStr] = timePart.split(':');
  let h = parseInt(hStr, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${mStr} ${ampm}`;
}

const STAMP_COLOR_STYLES = {
  red: 'border-rose-400/30 bg-rose-500/15 text-rose-200',
  sky: 'border-sky-400/30 bg-sky-500/15 text-sky-200',
  purple: 'border-violet-400/30 bg-violet-500/15 text-violet-200',
  orange: 'border-orange-400/30 bg-orange-500/15 text-orange-200',
  amber: 'border-amber-400/30 bg-amber-500/15 text-amber-200',
  emerald: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200',
  slate: 'border-white/10 bg-white/5 text-slate-400',
};

const BASE_STAMP_PRESETS = [
  { id: 'DRONE', label: 'Drone Shoot Req', style: STAMP_COLOR_STYLES.red },
  { id: 'POV', label: 'Osmo / Ground Req', style: STAMP_COLOR_STYLES.sky },
  { id: 'COMBO', label: 'Drone + Osmo Combo', style: STAMP_COLOR_STYLES.purple },
  { id: 'PHOTO', label: 'DSLR / Still Photo', style: STAMP_COLOR_STYLES.orange },
  { id: 'ARCHIVE', label: 'Check Archive', style: STAMP_COLOR_STYLES.amber },
  { id: 'SKIP', label: 'OK to Pass / Skip', style: STAMP_COLOR_STYLES.slate },
  { id: 'NONE', label: 'None (No Stamp)', style: 'border-white/5 bg-white/5 text-slate-500' },
];

const AXIS_COUNT_OPTIONS = [
  { id: '1', label: '1 Axis', count: 1 },
  { id: '2', label: '2 Axis', count: 2 },
  { id: '3', label: '3 Axis', count: 3 },
  { id: '4', label: 'HOLY!!!', count: 4 },
];

const AXIS_MOVEMENT_OPTIONS = [
  'Orbit',
  'Reveal',
  'Top-Down',
  'Waypoint',
  'Track',
  'Push',
  'Pull',
  'POV / Ground',
];

function getAxisCountFromMode(mode) {
  const found = AXIS_COUNT_OPTIONS.find((o) => o.id === String(mode));
  return found ? found.count : 1;
}

function formatAxisDisplay(shot) {
  const count = getAxisCountFromMode(shot.axis_mode || '1');
  const rawList =
    Array.isArray(shot.axis_moves) && shot.axis_moves.length > 0
      ? shot.axis_moves
      : [shot.movement_type || 'Orbit', 'Reveal', 'Track', 'Push'];
  const activeMoves = rawList.slice(0, count);
  const prefix = count === 4 ? 'HOLY!!! (4-Axis)' : `${count} Axis`;
  return `${prefix}: ${activeMoves.join(' + ')}`;
}

const DEFAULT_MISSIONS = [];
const DEFAULT_SHOTS = [];

const DEFAULT_GEAR = [
  { id: 'g-1', item_name: 'DJI Mavic 4 Pro', category: 'Airframe', status: 'Storage' },
  { id: 'g-2', item_name: 'DJI RC 2 Controller', category: 'Controller', status: 'NEEDS CHARGING' },
  { id: 'g-3', item_name: 'Mavic 4 Pro Battery #1', category: 'Battery', status: 'NEEDS CHARGING' },
  { id: 'g-4', item_name: 'Mavic 4 Pro Battery #2', category: 'Battery', status: 'NEEDS CHARGING' },
  { id: 'g-5', item_name: 'Mavic 4 Pro Battery #3', category: 'Battery', status: 'NEEDS CHARGING' },
  { id: 'g-6', item_name: 'Mavic 4 Pro ND Filter Set (8/16/32/64)', category: 'Optics', status: 'Storage' },
  { id: 'g-7', item_name: 'DJI Osmo Pocket 3', category: 'Airframe', status: 'NEEDS CHARGING' },
  { id: 'g-8', item_name: 'DJI Charger Box', category: 'Power', status: 'Storage' },
  { id: 'g-9', item_name: 'Anker Power Bank', category: 'Power', status: 'NEEDS CHARGING' },
  { id: 'g-10', item_name: 'SD Cards', category: 'Media', status: 'Needs Format' },
  { id: 'g-11', item_name: 'Part 107 License', category: 'Compliance', status: 'Storage' },
  { id: 'g-12', item_name: 'High-Vis Safety Vest', category: 'Safety', status: 'Storage' },
];

const DEFAULT_PREFLIGHT_CHECKS = [
  { id: 'pf-1', label: 'Gimbal Clamp Removed & ND Filter Seated Properly', checked: false },
  { id: 'pf-2', label: 'Propellers Inspected & Locked (Mavic 4 Pro / DJI Neo 2)', checked: false },
  { id: 'pf-3', label: 'Battery Latches Engaged & Cells Above 85% Charge', checked: false },
  { id: 'pf-4', label: 'RC 2 / O4 Transceiver Linked, GPS Lock (12+ Satellites) & Home Point Set', checked: false },
  { id: 'pf-5', label: 'IMU & Compass Calibration Normal (Zero Magnetic Interference)', checked: false },
  { id: 'pf-6', label: 'Return-To-Home (RTH) Altitude Set Above Surrounding Trees/Wires & Below Grid Ceiling', checked: false },
  { id: 'pf-7', label: 'SD Card Formatted / Verified Free Space & 180° Shutter Locked', checked: false },
  { id: 'pf-8', label: 'Part 107 License & Safety Vest On Person; Visual Scan for Helipads/Traffic Clear', checked: false },
];

const DEFAULT_WEATHER_LOCATION = {
  name: 'San Antonio, TX',
  lat: 29.4241,
  lon: -98.4936,
  faaRegion: 'ASW (Southwest)',
  airportCode: 'KSAT',
};

const PERSONAL_ALOFT_URL =
  'https://air.aloft.ai/account/885052/airspace?lat=29.534132&long=-98.296691';

const MASTER_STORAGE_KEY = 'rich_life_hq_drone_deck_master';

function inferLegacyStampType(shot) {
  if (shot.stamp_type) return shot.stamp_type;
  const text = `${shot.notes || ''} ${shot.movement_type || ''} ${shot.shot_name || ''}`.toLowerCase();
  if (text.includes('skip') || text.includes('ok to pass') || text.includes('not mandatory')) return 'SKIP';
  if (text.includes('previous') || text.includes('archive')) return 'ARCHIVE';
  if (text.includes('drone')) return 'DRONE';
  return 'POV';
}

function sanitizeSavedState(payload) {
  if (!payload || typeof payload !== 'object') return null;

  const deletedMissionIds = Array.isArray(payload.deletedMissionIds) ? payload.deletedMissionIds : [];
  const deletedShotIds = Array.isArray(payload.deletedShotIds) ? payload.deletedShotIds : [];
  const customStamps = Array.isArray(payload.customStamps) ? payload.customStamps : [];
  const deletedMissionSet = new Set(deletedMissionIds);
  const deletedShotSet = new Set(deletedShotIds);

  const rawMissions = Array.isArray(payload.missions) ? payload.missions : DEFAULT_MISSIONS;
  const rawShots = Array.isArray(payload.shots) ? payload.shots : DEFAULT_SHOTS;
  const rawGear = Array.isArray(payload.gear) ? payload.gear : DEFAULT_GEAR;

  const cleanMissions = rawMissions
    .filter((m) => m && m.id && !LEGACY_VIA_IDS.has(m.id) && !deletedMissionSet.has(m.id))
    .map((m) => {
      const cls = String(m.airspace_class || 'G').toUpperCase();
      const ceil = m.grid_ceiling_ft ?? 400;
      const smartDefault = deriveSmartLaancStatus(cls, ceil);
      return {
        ...m,
        shoot_date: m.shoot_date || '',
        airspace_class: cls,
        grid_ceiling_ft: ceil,
        planned_altitude_ft: m.user_modified_alt ? m.planned_altitude_ft : ceil,
        active_notams: m.active_notams ?? '',
        controlling_airport: m.controlling_airport || 'KSAT',
        faa_region: m.faa_region || getFaaRegionFromState('', m.location_address || 'TX'),
        is_archived: Boolean(m.is_archived),
        laanc_status:
          cls === 'G'
            ? 'Not Needed'
            : m.laanc_status && m.laanc_status !== 'UNCONFIRMED'
            ? m.laanc_status
            : smartDefault,
      };
    });

  const cleanShots = rawShots
    .filter(
      (s) =>
        s &&
        s.id &&
        !LEGACY_VIA_IDS.has(s.mission_id) &&
        !deletedShotSet.has(s.id) &&
        !deletedMissionSet.has(s.mission_id)
    )
    .map((s) => {
      const cls = String(s.airspace_class || 'G').toUpperCase();
      const ceil = s.grid_ceiling_ft ?? 400;
      const smartDefault = deriveSmartLaancStatus(cls, ceil);
      const stampType = inferLegacyStampType(s);
      const fallbackMoves = [s.movement_type || 'Orbit', 'Reveal', 'Track', 'Push'];
      return {
        ...s,
        shot_date: s.shot_date || '',
        shot_description: s.shot_description || '',
        axis_mode: s.axis_mode || '1',
        axis_moves: Array.isArray(s.axis_moves) && s.axis_moves.length >= 4 ? s.axis_moves : fallbackMoves,
        airspace_class: cls,
        grid_ceiling_ft: ceil,
        planned_altitude_ft: s.user_modified_alt ? s.planned_altitude_ft : ceil,
        stamp_type: stampType,
        custom_stamp: s.custom_stamp || '',
        active_notams: s.active_notams ?? '',
        controlling_airport: s.controlling_airport || 'KSAT',
        is_deactivated: Boolean(s.is_deactivated),
        laanc_status:
          cls === 'G'
            ? 'Not Needed'
            : s.laanc_status && s.laanc_status !== 'UNCONFIRMED'
            ? s.laanc_status
            : smartDefault,
      };
    });

  const cleanGear = rawGear.filter((g) => g && g.item_name && !g.item_name.toLowerCase().includes('samsung t9'));

  return {
    initialized: true,
    missions: cleanMissions,
    shots: cleanShots,
    gear: cleanGear.length > 0 ? cleanGear : DEFAULT_GEAR,
    customStamps,
    deletedMissionIds,
    deletedShotIds,
    mavicMaintenance: payload.mavicMaintenance !== undefined ? Boolean(payload.mavicMaintenance) : true,
    updatedAt: payload.updatedAt || null,
  };
}

export default function DroneFlightDeckPage() {
  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  const hasSupabaseConfig = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

  const [missions, setMissions] = useState(DEFAULT_MISSIONS);
  const [shots, setShots] = useState(DEFAULT_SHOTS);
  const [gear, setGear] = useState(DEFAULT_GEAR);
  const [customStamps, setCustomStamps] = useState([]);
  const [deletedMissionIds, setDeletedMissionIds] = useState([]);
  const [deletedShotIds, setDeletedShotIds] = useState([]);

  const [selectedMissionId, setSelectedMissionId] = useState(null);
  const [selectedStopId, setSelectedStopId] = useState(null);
  const [missionMenuTab, setMissionMenuTab] = useState('active');
  const [syncStatus, setSyncStatus] = useState('Ready');
  const [droneImgError, setDroneImgError] = useState(false);
  const [mavicMaintenance, setMavicMaintenance] = useState(true);

  const cloudSaveTimerRef = useRef(null);
  const latestPayloadRef = useRef(null);

  const [editingMissionId, setEditingMissionId] = useState(null);
  const [editMissionDraft, setEditMissionDraft] = useState({
    title: '',
    client_name: '',
    shoot_date: '',
    location_address: '',
  });

  const [showPreFlightModal, setShowPreFlightModal] = useState(false);
  const [preFlightChecks, setPreFlightChecks] = useState(DEFAULT_PREFLIGHT_CHECKS);

  const [faaLookupStatus, setFaaLookupStatus] = useState('');
  const [faaLookupLoading, setFaaLookupLoading] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState('');

  const [weatherLocation, setWeatherLocation] = useState(DEFAULT_WEATHER_LOCATION);
  const [weatherCityInput, setWeatherCityInput] = useState('San Antonio, TX');
  const [weatherSyncStatus, setWeatherSyncStatus] = useState('Live SATX (KSAT)');
  const [liveLocalTime, setLiveLocalTime] = useState('Live CST');
  const [liveTempF, setLiveTempF] = useState(72);
  const [liveCloudCover, setLiveCloudCover] = useState(18);
  const [livePrecipProb, setLivePrecipProb] = useState(0);
  const [liveWeatherCode, setLiveWeatherCode] = useState(0);
  const [dailyForecast, setDailyForecast] = useState([]);
  const [watchedDates, setWatchedDates] = useState([]);
  const [newWatchDate, setNewWatchDate] = useState('');
  const [newWatchLabel, setNewWatchLabel] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(MASTER_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.watchedDates)) setWatchedDates(parsed.watchedDates);
      }
    } catch {}
    if (!hasSupabaseConfig) return;
    let active = true;
    (async () => {
      try {
        const rows = await supabaseRequest('/rest/v1/drone_deck_state?select=payload&id=eq.master&limit=1');
        const cloud = Array.isArray(rows) && rows[0] && rows[0].payload;
        if (active && cloud && Array.isArray(cloud.watchedDates)) {
          setWatchedDates(cloud.watchedDates);
        }
      } catch {}
    })();
    return () => { active = false; };
  }, []);

  function handleAddWatchedDate(e) {
    e.preventDefault();
    if (!newWatchDate) return;
    const cleanLabel = newWatchLabel.trim();
    const existingIdx = watchedDates.findIndex((w) => w.date === newWatchDate);
    let next;
    if (existingIdx >= 0) {
      next = watchedDates.map((w, idx) =>
        idx === existingIdx ? { ...w, label: cleanLabel || w.label } : w
      );
    } else {
      next = [
        ...watchedDates,
        { id: 'watch-' + Date.now(), date: newWatchDate, label: cleanLabel },
      ].sort((a, b) => a.date.localeCompare(b.date));
    }
    setWatchedDates(next);
    setNewWatchDate('');
    setNewWatchLabel('');
    persistAll(missions, shots, gear, deletedMissionIds, deletedShotIds, customStamps, true, mavicMaintenance, next);
  }

  function handleRemoveWatchedDate(dateStr) {
    const next = watchedDates.filter((w) => w.date !== dateStr);
    setWatchedDates(next);
    persistAll(missions, shots, gear, deletedMissionIds, deletedShotIds, customStamps, true, mavicMaintenance, next);
  }

  function getWatchDateMeta(dateStr) {
    const parts = (dateStr || '').split('-').map(Number);
    if (parts.length !== 3) return { display: dateStr, tag: '', isPast: false };
    const target = new Date(parts[0], parts[1] - 1, parts[2]);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.round((target - today) / 86400000);
    const display = target.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    let tag = '';
    if (diffDays < 0) tag = 'Past';
    else if (diffDays === 0) tag = 'Today';
    else if (diffDays === 1) tag = 'Tomorrow';
    else tag = 'In ' + diffDays + 'd';
    return { display, tag, isPast: diffDays < 0 };
  }

  function renderWatchlistQuadrant() {
    return (
      <section className="rounded-2xl border border-sky-400/25 bg-slate-900/70 backdrop-blur-sm p-4 shadow-xl shadow-black/20">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              Shoot Date Weather Watchlist
            </h2>
            <span className="text-[11px] text-slate-400">
              16-day live mini forecast · {weatherLocation.name.split(',')[0]}
            </span>
          </div>
          <span className="rounded-full border border-sky-400/30 bg-sky-500/10 px-2 py-0.5 text-[10px] font-bold text-sky-300">
            {watchedDates.length} {watchedDates.length === 1 ? 'Date' : 'Dates'}
          </span>
        </div>

        <form onSubmit={handleAddWatchedDate} className="flex flex-wrap gap-2 mb-3">
          <input
            type="date"
            value={newWatchDate}
            onChange={(e) => setNewWatchDate(e.target.value)}
            className="rounded-xl border border-white/10 bg-slate-950/75 px-2.5 py-1.5 text-xs text-white focus:border-sky-400/50 focus:outline-none"
            required
          />
          <input
            type="text"
            placeholder="Label (optional, e.g. Sunrise)"
            value={newWatchLabel}
            onChange={(e) => setNewWatchLabel(e.target.value)}
            className="flex-1 min-w-[130px] rounded-xl border border-white/10 bg-slate-950/75 px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:border-sky-400/50 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl bg-sky-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition shrink-0"
          >
            + Watch
          </button>
        </form>

        {watchedDates.length === 0 ? (
          <p className="rounded-xl border border-dashed border-white/10 bg-slate-950/40 px-3 py-4 text-center text-xs text-slate-500">
            Pick a future date to track its forecast as it gets closer (auto-updates up to 16 days out).
          </p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto pr-0.5">
            {watchedDates.map((item) => {
              const fc = dailyForecast.find((d) => d.date === item.date);
              const meta = getWatchDateMeta(item.date);
              return (
                <div
                  key={item.date}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition ${
                    meta.isPast
                      ? 'border-white/5 bg-slate-950/30 opacity-55'
                      : 'border-white/10 bg-slate-950/70 hover:border-sky-400/35'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-white">{meta.display}</span>
                      <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">
                        {meta.tag}
                      </span>
                    </div>
                    {item.label && (
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">{item.label}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {fc ? (
                      <div
                        className="flex items-center gap-2 rounded-lg border border-white/10 bg-slate-900/90 px-2.5 py-1 text-xs"
                        title={`Max Wind ${fc.windMax} mph / Gusts ${fc.gustMax} mph · Rain ${fc.precipMax}%`}
                      >
                        <span className="text-lg leading-none">{getWeatherIcon(fc.weatherCode)}</span>
                        <div className="leading-tight">
                          <div className="font-bold text-amber-200">
                            {fc.highF}° <span className="font-normal text-sky-300">/ {fc.lowF}°</span>
                          </div>
                          <div className="text-[10px] text-slate-400">
                            💨 {fc.windMax}g{fc.gustMax} · 💧{fc.precipMax}%
                          </div>
                        </div>
                      </div>
                    ) : (
                      <span className="rounded-lg border border-white/5 bg-slate-900/60 px-2 py-1 text-[10px] text-slate-400">
                        {meta.isPast ? 'Passed' : '⏳ Outside 16d window'}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveWatchedDate(item.date)}
                      className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs text-slate-400 hover:border-red-400/40 hover:text-red-300 transition"
                      title="Remove watched date"
                    >
                      ×
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    );
  }
  const [liveWindDir, setLiveWindDir] = useState('--');
  const [liveHumidity, setLiveHumidity] = useState(null);
  const [liveVisibilityMi, setLiveVisibilityMi] = useState(null);
  const [liveCloudBaseFt, setLiveCloudBaseFt] = useState(null);
  const [liveSunrise, setLiveSunrise] = useState('--');
  const [liveSunset, setLiveSunset] = useState('--');

  const [hideQ2, setHideQ2] = useState(false);
  const [expandQ5, setExpandQ5] = useState(false);
  const [showHomeGearModal, setShowHomeGearModal] = useState(false);
  const [hideGearList, setHideGearList] = useState(false);
  const [hideAddShotForm, setHideAddShotForm] = useState(false);
  const [newGearName, setNewGearName] = useState('');
  const [newGearCategory, setNewGearCategory] = useState('Battery');

  const [showStampCreator, setShowStampCreator] = useState(false);
  const [newStampLabelInput, setNewStampLabelInput] = useState('');
  const [newStampColorKey, setNewStampColorKey] = useState('emerald');

  const [editingShotId, setEditingShotId] = useState(null);
  const [editShotDraft, setEditShotDraft] = useState({
    shot_name: '',
    shot_date: '',
    shot_description: '',
    location_address: '',
    airframe: 'Mavic 4 Pro',
    axis_mode: '1',
    axis_moves: ['Orbit', 'Reveal', 'Track', 'Push'],
    stamp_type: 'DRONE',
    custom_stamp: '',
    notes: '',
  });

  const [fps, setFps] = useState(24);
  const [lighting, setLighting] = useState('Sunny');
  const [viewMode, setViewMode] = useState('route');
  const [selectedFilters, setSelectedFilters] = useState([]);
  const [masterDateFilter, setMasterDateFilter] = useState('ALL');

  const [newShotName, setNewShotName] = useState('');
  const [newShotDate, setNewShotDate] = useState('');
  const [newShotDescription, setNewShotDescription] = useState('');
  const [newShotAddress, setNewShotAddress] = useState('');
  const [newShotAxisMode, setNewShotAxisMode] = useState('1');
  const [newShotAxisMoves, setNewShotAxisMoves] = useState(['Orbit', 'Reveal', 'Track', 'Push']);
  const [newShotAirframe, setNewShotAirframe] = useState('Mavic 4 Pro');
  const [newShotStampType, setNewShotStampType] = useState('DRONE');
  const [newShotCustomStamp, setNewShotCustomStamp] = useState('');
  const [newShotNotes, setNewShotNotes] = useState('');

  const [showNewMission, setShowNewMission] = useState(false);
  const [newMissionTitle, setNewMissionTitle] = useState('');
  const [newMissionClient, setNewMissionClient] = useState('');
  const [newMissionDate, setNewMissionDate] = useState('');
  const [newMissionAddress, setNewMissionAddress] = useState('');

  const allStampOptions = useMemo(() => {
    const userFormatted = customStamps.map((cs) => ({
      id: cs.id,
      label: cs.label,
      style: STAMP_COLOR_STYLES[cs.colorKey] || STAMP_COLOR_STYLES.emerald,
      isCustomSaved: true,
    }));
    return [
      ...BASE_STAMP_PRESETS.slice(0, 6),
      ...userFormatted,
      { id: 'CUSTOM', label: 'One-off Custom Text...', style: STAMP_COLOR_STYLES.emerald },
      BASE_STAMP_PRESETS[6],
    ];
  }, [customStamps]);

  async function supabaseRequest(path, options = {}) {
    try {
      const res = await fetch(`${SUPABASE_URL}${path}`, {
        ...options,
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
          ...(options.headers || {}),
        },
      });
      if (!res.ok) {
        const errTxt = await res.text().catch(() => '');
        if (typeof window !== 'undefined') window.__lastSupaErr = `HTTP ${res.status}: ${errTxt.slice(0, 80)}`;
        return null;
      }
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) return await res.json();
      return { ok: true };
    } catch (e) {
      return null;
    }
  }

  async function pushPayloadToSupabase(payload) {
    if (!hasSupabaseConfig || !payload) return false;
    setSyncStatus('Syncing...');
    try {
      const result = await supabaseRequest('/rest/v1/drone_deck_state?on_conflict=id', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
        body: JSON.stringify([{ id: 'master', payload: payload, updated_at: new Date().toISOString() }]),
      });
      if (result) {
        const t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        setSyncStatus(`Synced (${t})`);
        return true;
      } else {
        setSyncStatus('ERR: ' + ((typeof window !== 'undefined' && window.__lastSupaErr) || 'Cloud Sync Failed'));
        return false;
      }
    } catch (e) {
      setSyncStatus('Saved Locally');
      return false;
    }
  }

  function toggleMavicMaintenance() {
    const nextVal = !mavicMaintenance;
    setMavicMaintenance(nextVal);
    persistAll(missions, shots, gear, deletedMissionIds, deletedShotIds, customStamps, true, nextVal);
  }

  function persistAll(
    nextMissions,
    nextShots,
    nextGear,
    nextDeletedMissions = deletedMissionIds,
    nextDeletedShots = deletedShotIds,
    nextCustomStamps = customStamps,
    immediate = false,
    nextMavicMaintenance = mavicMaintenance,
    nextWatchedDates = watchedDates
  ) {
    const payload = {
      initialized: true,
      missions: nextMissions,
      shots: nextShots,
      gear: nextGear,
      customStamps: nextCustomStamps,
      deletedMissionIds: nextDeletedMissions,
      deletedShotIds: nextDeletedShots,
      mavicMaintenance: nextMavicMaintenance,
      watchedDates: nextWatchedDates,
      updatedAt: new Date().toISOString(),
    };
    latestPayloadRef.current = payload;
    try {
      localStorage.setItem(MASTER_STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {}

    if (!hasSupabaseConfig) return;
    if (cloudSaveTimerRef.current) clearTimeout(cloudSaveTimerRef.current);

    if (immediate) {
      pushPayloadToSupabase(payload);
    } else {
      setSyncStatus('Saving...');
      cloudSaveTimerRef.current = setTimeout(() => {
        pushPayloadToSupabase(latestPayloadRef.current);
      }, 500);
    }
  }

  async function fetchLiveWeatherAndKp(targetLoc = weatherLocation) {
    const locName = (targetLoc && targetLoc.name) || 'San Antonio, TX';
    const lat = targetLoc && targetLoc.lat !== undefined ? targetLoc.lat : 29.4241;
    const lon = targetLoc && targetLoc.lon !== undefined ? targetLoc.lon : -98.4936;
    const faaReg = (targetLoc && targetLoc.faaRegion) || getFaaRegionFromState('', locName);
    const aptCode = (targetLoc && targetLoc.airportCode) || 'KSAT';

    try {
      const weatherUrl =
        'https://api.open-meteo.com/v1/forecast?latitude=' + lat +
        '&longitude=' + lon +
        '&current=temperature_2m,cloud_cover,weather_code,wind_speed_10m,wind_gusts_10m' +
        '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max' +
        '&forecast_days=16&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto';

      const weatherRes = await fetch(weatherUrl);
      const weatherData = weatherRes.ok ? await weatherRes.json() : null;

      const kpData = await fetch('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json')
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);

      let fetchedWind = null;
      let fetchedGust = null;
      let fetchedKp = null;

      if (weatherData && weatherData.current) {
        fetchedWind = Math.round(Number(weatherData.current.wind_speed_10m || 0));
        fetchedGust = Math.round(Number(weatherData.current.wind_gusts_10m || 0));
        const tempF = Number(weatherData.current.temperature_2m || 0);
        const dewF = Number(weatherData.current.dew_point_2m ?? tempF);
        const cloudsPct = Math.round(Number(weatherData.current.cloud_cover || 0));

        setLiveTempF(Math.round(tempF));
        setLiveCloudCover(cloudsPct);
        setLiveWeatherCode(Number(weatherData.current.weather_code || 0));
        setLiveWindDir(degreesToCompass(weatherData.current.wind_direction_10m));
        setLiveHumidity(Math.round(Number(weatherData.current.relative_humidity_2m || 0)));

        if (cloudsPct >= 10) {
          const estCloudBase = Math.max(100, Math.round(((tempF - dewF) / 4.4) * 1000));
          setLiveCloudBaseFt(estCloudBase);
        } else {
          setLiveCloudBaseFt(null);
        }
      }

      if (weatherData && weatherData.hourly && Array.isArray(weatherData.hourly.visibility)) {
        const hrIdx = Math.min(new Date().getHours(), weatherData.hourly.visibility.length - 1);
        const visMeters = Number(weatherData.hourly.visibility[hrIdx] ?? weatherData.hourly.visibility[0] ?? 16093);
        setLiveVisibilityMi((visMeters / 1609.34).toFixed(1));
      }

      if (weatherData && weatherData.daily) {
        if (Array.isArray(weatherData.daily.sunrise) && weatherData.daily.sunrise[0]) {
          setLiveSunrise(formatLocalIsoTime(weatherData.daily.sunrise[0]));
        }
        if (Array.isArray(weatherData.daily.sunset) && weatherData.daily.sunset[0]) {
          setLiveSunset(formatLocalIsoTime(weatherData.daily.sunset[0]));
        }
      }

      if (weatherData && weatherData.daily && Array.isArray(weatherData.daily.time)) {
        const parsed7Day = weatherData.daily.time.map((dateStr, idx) => {
          const parts = dateStr.split('-');
          const dObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
          const dayLabel =
            idx === 0
              ? 'Today'
              : dObj.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });
          return {
            date: dateStr,
            dayLabel: dayLabel,
            weatherCode: Number((weatherData.daily.weather_code && weatherData.daily.weather_code[idx]) || 0),
            highF: Math.round(Number((weatherData.daily.temperature_2m_max && weatherData.daily.temperature_2m_max[idx]) || 75)),
            lowF: Math.round(Number((weatherData.daily.temperature_2m_min && weatherData.daily.temperature_2m_min[idx]) || 55)),
            precipMax: Math.round(Number((weatherData.daily.precipitation_probability_max && weatherData.daily.precipitation_probability_max[idx]) || 0)),
            windMax: Math.round(Number((weatherData.daily.wind_speed_10m_max && weatherData.daily.wind_speed_10m_max[idx]) || 8)),
            gustMax: Math.round(Number((weatherData.daily.wind_gusts_10m_max && weatherData.daily.wind_gusts_10m_max[idx]) || 12)),
          };
        });
        setDailyForecast(parsed7Day);
        if (parsed7Day[0]) setLivePrecipProb(parsed7Day[0].precipMax);
      }

      const tz = (weatherData && weatherData.timezone) || 'America/Chicago';
      try {
        const timeStr = new Date().toLocaleTimeString('en-US', { timeZone: tz, hour: '2-digit', minute: '2-digit' });
        const tzAbbr = new Date().toLocaleTimeString('en-US', { timeZone: tz, timeZoneName: 'short' }).split(' ').pop();
        setLiveLocalTime((timeStr + ' ' + (tzAbbr || '')).trim());
      } catch (e) {
        setLiveLocalTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      }

      if (Array.isArray(kpData) && kpData.length > 1) {
        const parsedKp = Math.round(parseFloat(kpData[kpData.length - 1][1]));
        if (!Number.isNaN(parsedKp)) fetchedKp = parsedKp;
      }

      setMissions((prev) =>
        prev.map((m) => ({
          ...m,
          wind_mph: fetchedWind !== null ? fetchedWind : m.wind_mph,
          gust_mph: fetchedGust !== null ? fetchedGust : m.gust_mph,
          kp_index: fetchedKp !== null ? fetchedKp : m.kp_index,
        }))
      );

      const shortCity = locName.toLowerCase().includes('san antonio') ? 'SATX' : locName.split(',')[0];
      const shortRegion = faaReg.split(' ')[0];
      setWeatherSyncStatus(`${shortCity} (${aptCode} · FAA ${shortRegion})`);
    } catch (err) {
      setWeatherSyncStatus('Weather retry needed');
    }
  }

  async function syncRegionAndWeatherFromAddress(rawAddress, missionIdToUpdate = null) {
    const clean = String(rawAddress || '').trim();
    if (!clean) return;
    if (clean.toLowerCase() === 'satx' || (clean.toLowerCase().includes('san antonio') && !/\d/.test(clean))) {
      setWeatherLocation(DEFAULT_WEATHER_LOCATION);
      setWeatherCityInput('San Antonio, TX');
      fetchLiveWeatherAndKp(DEFAULT_WEATHER_LOCATION);
      return;
    }
    try {
      let lat = null, lon = null, formattedCityState = clean, detectedState = '';
      const coordMatch = clean.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
      if (coordMatch) {
        lat = parseFloat(coordMatch[1]);
        lon = parseFloat(coordMatch[2]);
        const revRes = await fetch(`https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/reverseGeocode?location=${lon},${lat}&f=json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
        if (revRes?.address) {
          const city = revRes.address.City || revRes.address.Subregion || '';
          detectedState = revRes.address.RegionAbbr || revRes.address.Region || '';
          formattedCityState = city && detectedState ? `${city}, ${detectedState}` : clean;
        }
      } else {
        const geoRes = await fetch(`https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=${encodeURIComponent(clean)}&outFields=City,Region,RegionAbbr&maxLocations=1&f=json`).then((r) => (r.ok ? r.json() : null));
        if (geoRes?.candidates?.length > 0) {
          const cand = geoRes.candidates[0];
          lat = cand.location.y;
          lon = cand.location.x;
          const city = cand.attributes?.City || '';
          detectedState = cand.attributes?.RegionAbbr || cand.attributes?.Region || '';
          formattedCityState = city && detectedState ? `${city}, ${detectedState}` : cand.address || clean;
        }
      }
      if (lat === null || lon === null) return;

      let detectedAirport = 'KSAT';
      const uasfmData = await fetch(`https://services6.arcgis.com/ssFJjBXIUyZDrSYZ/arcgis/rest/services/FAA_UAS_FacilityMap_Data/FeatureServer/0/query?geometry=${lon},${lat}&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=APT1_FAAID,APT1_ICAO&returnGeometry=false&f=json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (uasfmData?.features?.length > 0) {
        const attr = uasfmData.features[0].attributes || {};
        const faaId = attr.APT1_ICAO || attr.APT1_FAAID || '';
        if (faaId) detectedAirport = faaId.length === 3 ? `K${faaId}` : faaId;
      } else if (!formattedCityState.toLowerCase().includes('san antonio')) {
        detectedAirport = 'LOCAL';
      }

      const faaRegion = getFaaRegionFromState(detectedState, formattedCityState);
      const newLoc = { name: formattedCityState, lat, lon, faaRegion, airportCode: detectedAirport };
      setWeatherLocation(newLoc);
      setWeatherCityInput(formattedCityState);
      fetchLiveWeatherAndKp(newLoc);

      const targetId = missionIdToUpdate || selectedMissionId;
      if (targetId) {
        setMissions((prev) =>
          prev.map((m) =>
            m.id === targetId
              ? { ...m, faa_region: faaRegion, controlling_airport: detectedAirport !== 'LOCAL' ? detectedAirport : m.controlling_airport }
              : m
          )
        );
      }
    } catch (e) {}
  }

  async function handleChangeWeatherCity(e) {
    if (e) e.preventDefault();
    const raw = (weatherCityInput || '').split('•')[0].trim();
    if (!raw) return;
    await syncRegionAndWeatherFromAddress(raw);
  }

  function handleResetToSatx() {
    setWeatherLocation(DEFAULT_WEATHER_LOCATION);
    setWeatherCityInput('San Antonio, TX');
    fetchLiveWeatherAndKp(DEFAULT_WEATHER_LOCATION);
  }

  useEffect(() => {
    let localLoaded = null;
    try {
      const masterRaw = localStorage.getItem(MASTER_STORAGE_KEY);
      if (masterRaw) {
        localLoaded = sanitizeSavedState(JSON.parse(masterRaw));
        if (localLoaded) {
          setMissions(localLoaded.missions);
          setShots(localLoaded.shots);
          setGear(localLoaded.gear);
          setCustomStamps(localLoaded.customStamps || []);
          setDeletedMissionIds(localLoaded.deletedMissionIds);
          setDeletedShotIds(localLoaded.deletedShotIds);
          setMavicMaintenance(localLoaded.mavicMaintenance);
        }
      }
    } catch (e) {}

    async function loadFromCloud() {
      if (!hasSupabaseConfig) return;
      try {
        const rows = await supabaseRequest('/rest/v1/drone_deck_state?select=payload&id=eq.master&limit=1');
        if (rows && rows.length > 0 && rows[0].payload) {
          const cleanCloud = sanitizeSavedState(rows[0].payload);
          const localTime = localLoaded && localLoaded.updatedAt ? new Date(localLoaded.updatedAt).getTime() : 0;
          const cloudTime = cleanCloud && cleanCloud.updatedAt ? new Date(cleanCloud.updatedAt).getTime() : 0;
          if (localLoaded && localTime > cloudTime) {
            await pushPayloadToSupabase(localLoaded);
          } else if (cleanCloud) {
            setMissions(cleanCloud.missions);
            setShots(cleanCloud.shots);
            setGear(cleanCloud.gear);
            setCustomStamps(cleanCloud.customStamps || []);
            setDeletedMissionIds(cleanCloud.deletedMissionIds);
            setDeletedShotIds(cleanCloud.deletedShotIds);
            setMavicMaintenance(cleanCloud.mavicMaintenance);
            try { localStorage.setItem(MASTER_STORAGE_KEY, JSON.stringify(cleanCloud)); } catch (e) {}
            setSyncStatus('Cloud Synced');
          }
        } else if (localLoaded) {
          await pushPayloadToSupabase(localLoaded);
        }
      } catch (e) {
        setSyncStatus('Local Auto-Sync');
      }
    }
    loadFromCloud();
    fetchLiveWeatherAndKp(DEFAULT_WEATHER_LOCATION);
  }, [hasSupabaseConfig]);

  const activeMission = useMemo(
    () => (selectedMissionId ? missions.find((m) => m.id === selectedMissionId) || null : null),
    [missions, selectedMissionId]
  );

  const selectedStop = useMemo(
    () => (selectedStopId ? shots.find((s) => s.id === selectedStopId) || null : null),
    [shots, selectedStopId]
  );

  useEffect(() => {
    if (!activeMission) return;
    const targetAddr = selectedStop?.location_address || activeMission.location_address || 'San Antonio, TX';
    syncRegionAndWeatherFromAddress(targetAddr, activeMission.id);
  }, [selectedMissionId, selectedStopId]);

  const activeTargetDate = selectedStop?.shot_date || activeMission?.shoot_date || '';
  const matchedShootForecast = useMemo(() => {
    if (!activeTargetDate || dailyForecast.length === 0) return null;
    return dailyForecast.find((d) => d.date === activeTargetDate) || null;
  }, [activeTargetDate, dailyForecast]);

  useEffect(() => {
    const localHr = new Date().getHours();
    if (matchedShootForecast) {
      const code = matchedShootForecast.weatherCode;
      const estimatedClouds = code >= 45 ? 85 : code >= 3 ? 75 : code >= 1 ? 45 : 15;
      setLighting(deriveAmbientSkyCondition(code, estimatedClouds, 13));
    } else {
      setLighting(deriveAmbientSkyCondition(liveWeatherCode, liveCloudCover, localHr));
    }
  }, [liveWeatherCode, liveCloudCover, matchedShootForecast]);

  const q1Target = useMemo(() => {
    if (selectedStop) {
      const cls = String(selectedStop.airspace_class || activeMission?.airspace_class || 'G').toUpperCase();
      const ceil = selectedStop.grid_ceiling_ft ?? activeMission?.grid_ceiling_ft ?? 400;
      const planned = selectedStop.user_modified_alt ? selectedStop.planned_altitude_ft ?? ceil : ceil;
      return {
        isStop: true,
        label: selectedStop.shot_name,
        airspace_class: cls,
        laanc_status: cls === 'G' ? 'Not Needed' : selectedStop.laanc_status || deriveSmartLaancStatus(cls, ceil),
        grid_ceiling_ft: ceil,
        planned_altitude_ft: planned,
        location_address: selectedStop.location_address || activeMission?.location_address || '',
        laanc_ref_code: selectedStop.laanc_ref_code ?? activeMission?.laanc_ref_code ?? '',
        site_hazards: selectedStop.site_hazards ?? activeMission?.site_hazards ?? '',
        active_notams: selectedStop.active_notams ?? activeMission?.active_notams ?? '',
        controlling_airport: selectedStop.controlling_airport || activeMission?.controlling_airport || 'KSAT',
        notam_cleared: Boolean(selectedStop.notam_cleared ?? activeMission?.notam_cleared),
      };
    }
    const cls = String(activeMission?.airspace_class || 'G').toUpperCase();
    const ceil = activeMission?.grid_ceiling_ft ?? 400;
    const planned = activeMission?.user_modified_alt ? activeMission?.planned_altitude_ft ?? ceil : ceil;
    return {
      isStop: false,
      label: activeMission ? `${activeMission.title} (Shoot Anchor)` : 'Shoot Anchor',
      airspace_class: cls,
      laanc_status: cls === 'G' ? 'Not Needed' : activeMission?.laanc_status || deriveSmartLaancStatus(cls, ceil),
      grid_ceiling_ft: ceil,
      planned_altitude_ft: planned,
      location_address: activeMission?.location_address || '',
      laanc_ref_code: activeMission?.laanc_ref_code || '',
      site_hazards: activeMission?.site_hazards || '',
      active_notams: activeMission?.active_notams || '',
      controlling_airport: activeMission?.controlling_airport || 'KSAT',
      notam_cleared: Boolean(activeMission?.notam_cleared),
    };
  }, [selectedStop, activeMission]);

  function updateQ1Field(field, value) {
    const extra = {};
    if (field === 'laanc_status') extra.user_modified_laanc = true;
    else if (field === 'airspace_class') {
      const upper = String(value).toUpperCase();
      extra.laanc_status = upper === 'G' ? 'Not Needed' : deriveSmartLaancStatus(upper, q1Target.grid_ceiling_ft);
      extra.user_modified_laanc = false;
    } else if (field === 'grid_ceiling_ft') {
      extra.laanc_status = q1Target.airspace_class === 'G' ? 'Not Needed' : deriveSmartLaancStatus(q1Target.airspace_class, value);
      extra.user_modified_laanc = false;
      extra.planned_altitude_ft = value;
      extra.user_modified_alt = false;
    } else if (field === 'planned_altitude_ft') extra.user_modified_alt = true;

    if (selectedStop) updateShotField(selectedStop.id, { [field]: value, ...extra });
    else updateMissionField(field, value, extra);
  }

  function updateMissionField(field, value, extra = {}) {
    if (!activeMission) return;
    const nextMissions = missions.map((m) => (m.id === activeMission.id ? { ...m, [field]: value, ...extra } : m));
    setMissions(nextMissions);
    persistAll(nextMissions, shots, gear);
  }

  function updateShotField(shotId, updates) {
    const nextShots = shots.map((s) => (s.id === shotId ? { ...s, ...updates } : s));
    setShots(nextShots);
    persistAll(missions, nextShots, gear);
  }

  function startEditingMission(mission, e) {
    if (e) e.stopPropagation();
    setEditingMissionId(mission.id);
    setEditMissionDraft({
      title: mission.title || '',
      client_name: mission.client_name || '',
      shoot_date: mission.shoot_date || '',
      location_address: mission.location_address || '',
    });
  }

  function saveEditedMission(missionId, e) {
    if (e) e.stopPropagation();
    const nextMissions = missions.map((m) =>
      m.id === missionId
        ? {
            ...m,
            title: editMissionDraft.title.trim() || m.title,
            client_name: editMissionDraft.client_name.trim() || 'Commercial Shoot',
            shoot_date: editMissionDraft.shoot_date || '',
            location_address: editMissionDraft.location_address.trim() || m.location_address,
          }
        : m
    );
    setMissions(nextMissions);
    setEditingMissionId(null);
    persistAll(nextMissions, shots, gear, deletedMissionIds, deletedShotIds, customStamps, true);
    if (editMissionDraft.location_address.trim()) {
      syncRegionAndWeatherFromAddress(editMissionDraft.location_address.trim(), missionId);
    }
  }

  function toggleArchiveMission(missionId, e) {
    if (e) e.stopPropagation();
    const target = missions.find((m) => m.id === missionId);
    if (!target) return;
    const nextArchivedState = !target.is_archived;
    const nextMissions = missions.map((m) => (m.id === missionId ? { ...m, is_archived: nextArchivedState } : m));
    setMissions(nextMissions);
    if (selectedMissionId === missionId && nextArchivedState) setSelectedMissionId(null);
    persistAll(nextMissions, shots, gear, deletedMissionIds, deletedShotIds, customStamps, true);
  }

  function handleCreateCustomStamp(e) {
    e.preventDefault();
    const cleanLabel = newStampLabelInput.trim();
    if (!cleanLabel) return;
    const newId = `STAMP_${Date.now()}`;
    const newStampObj = {
      id: newId,
      label: cleanLabel,
      colorKey: newStampColorKey,
    };
    const nextStamps = [...customStamps, newStampObj];
    setCustomStamps(nextStamps);
    setNewShotStampType(newId);
    setNewStampLabelInput('');
    setShowStampCreator(false);
    persistAll(missions, shots, gear, deletedMissionIds, deletedShotIds, nextStamps, true);
  }

  async function queryOfficialFaaGridAndNotams(overrideAddress = null, overrideMissionId = null) {
    const rawAddr = (overrideAddress || q1Target.location_address || q1Target.label || '').trim();
    if (!rawAddr) {
      setFaaLookupStatus('Enter a street address, intersection, or coordinates first.');
      return;
    }
    setFaaLookupLoading(true);
    setFaaLookupStatus('Geocoding & querying official FAA ArcGIS UASFM + Special Use Airspace...');
    try {
      let searchAddr = rawAddr.split('/')[0].replace(/\(.*?\)/g, '').trim();
      const regionSuffix = weatherLocation?.name || 'San Antonio, TX';
      if (!searchAddr.includes(',') && !/^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?$/.test(searchAddr)) {
        searchAddr = `${searchAddr}, ${regionSuffix}`;
      }
      let lat = null, lon = null, detectedCityState = '', detectedStateAbbr = '';
      const coordMatch = searchAddr.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
      if (coordMatch) {
        lat = parseFloat(coordMatch[1]);
        lon = parseFloat(coordMatch[2]);
        const revRes = await fetch(`https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/reverseGeocode?location=${lon},${lat}&f=json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
        if (revRes?.address) {
          const city = revRes.address.City || revRes.address.Subregion || '';
          detectedStateAbbr = revRes.address.RegionAbbr || revRes.address.Region || '';
          detectedCityState = city && detectedStateAbbr ? `${city}, ${detectedStateAbbr}` : searchAddr;
        }
      } else {
        const geoRes = await fetch(`https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=${encodeURIComponent(searchAddr)}&outFields=City,Region,RegionAbbr&maxLocations=1&f=json`).then((r) => (r.ok ? r.json() : null));
        if (geoRes?.candidates?.length > 0) {
          const cand = geoRes.candidates[0];
          lat = cand.location.y;
          lon = cand.location.x;
          const city = cand.attributes?.City || '';
          detectedStateAbbr = cand.attributes?.RegionAbbr || cand.attributes?.Region || '';
          detectedCityState = city && detectedStateAbbr ? `${city}, ${detectedStateAbbr}` : cand.address || searchAddr;
        }
      }
      if (lat === null || lon === null) {
        setFaaLookupStatus('Could not geocode address. Try adding City, State or lat,lon.');
        setFaaLookupLoading(false);
        return;
      }

      const [uasfmData, classData, dodData] = await Promise.all([
        fetch(`https://services6.arcgis.com/ssFJjBXIUyZDrSYZ/arcgis/rest/services/FAA_UAS_FacilityMap_Data/FeatureServer/0/query?geometry=${lon},${lat}&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`https://services6.arcgis.com/ssFJjBXIUyZDrSYZ/arcgis/rest/services/Class_Airspace/FeatureServer/0/query?geometry=${lon},${lat}&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=CLASS,IDENT,NAME,LOWER_VAL,UPPER_VAL&returnGeometry=false&f=json`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`https://services6.arcgis.com/ssFJjBXIUyZDrSYZ/arcgis/rest/services/DoD_Mar_13/FeatureServer/0/query?geometry=${lon},${lat}&geometryType=esriGeometryPoint&inSR=4326&distance=3000&units=esriSRUnit_Meter&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);

      let detectedCeiling = 400, detectedAirport = q1Target.controlling_airport || 'KSAT', detectedClass = 'G';
      const notamAlerts = [];

      if (uasfmData?.features?.length > 0) {
        const attr = uasfmData.features[0].attributes || {};
        if (attr.CEILING !== undefined && attr.CEILING !== null) detectedCeiling = Number(attr.CEILING);
        const faaId = attr.APT1_FAAID || attr.APT1_ICAO || '';
        if (faaId) detectedAirport = faaId.length === 3 ? `K${faaId}` : faaId;
        if (attr.APT1_NAME) notamAlerts.push(`FAA UASFM Grid: ${attr.APT1_NAME} (${detectedAirport}) — Max LAANC Ceiling: ${detectedCeiling} ft AGL.`);
      } else {
        notamAlerts.push(`Outside FAA controlled LAANC grid (400 ft Part 107 ceiling).`);
      }

      if (classData?.features?.length > 0) {
        const surfaceFeature = classData.features.find((f) => Number(f.attributes?.LOWER_VAL ?? 9999) === 0) || classData.features[0];
        const cAttr = surfaceFeature.attributes || {};
        if (cAttr.CLASS) detectedClass = String(cAttr.CLASS).toUpperCase().trim();
        if (cAttr.NAME) notamAlerts.push(`Airspace Boundary: ${cAttr.NAME} (Class ${detectedClass}, Floor: ${cAttr.LOWER_VAL ?? 0} ft).`);
      }

      if (dodData?.features?.length > 0) {
        const dodNames = dodData.features.map((f) => f.attributes?.NAME || f.attributes?.FACILITY || 'Military / DOD Facility').join(', ');
        notamAlerts.push(`DOD / National Security UAS Restriction within 3km: ${dodNames} — Check active NOTAMs & TFRs.`);
      }

      const faaRegion = getFaaRegionFromState(detectedStateAbbr, detectedCityState || searchAddr);
      notamAlerts.unshift(`FAA Region: ${faaRegion}`);
      const smartLaanc = detectedClass === 'G' ? 'Not Needed' : deriveSmartLaancStatus(detectedClass, detectedCeiling);
      const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const combinedNotamNote = `[FAA Grid Scan ${timestamp} @ ${lat.toFixed(4)}, ${lon.toFixed(4)}] ${notamAlerts.join(' | ')}`;

      const nextWeatherLoc = { name: detectedCityState || searchAddr, lat, lon, faaRegion, airportCode: detectedAirport };
      setWeatherLocation(nextWeatherLoc);
      setWeatherCityInput(nextWeatherLoc.name);
      fetchLiveWeatherAndKp(nextWeatherLoc);

      const targetMissionId = overrideMissionId || activeMission?.id;
      if (!overrideMissionId && selectedStop) {
        updateShotField(selectedStop.id, {
          airspace_class: detectedClass,
          grid_ceiling_ft: detectedCeiling,
          planned_altitude_ft: detectedCeiling,
          user_modified_alt: false,
          laanc_status: smartLaanc,
          user_modified_laanc: false,
          controlling_airport: detectedAirport,
          active_notams: combinedNotamNote,
        });
      } else if (targetMissionId) {
        setMissions((prev) => {
          const next = prev.map((m) =>
            m.id === targetMissionId
              ? {
                  ...m,
                  airspace_class: detectedClass,
                  grid_ceiling_ft: detectedCeiling,
                  planned_altitude_ft: detectedCeiling,
                  user_modified_alt: false,
                  laanc_status: smartLaanc,
                  user_modified_laanc: false,
                  controlling_airport: detectedAirport,
                  faa_region: faaRegion,
                  active_notams: combinedNotamNote,
                }
              : m
          );
          persistAll(next, shots, gear);
          return next;
        });
      }
      setFaaLookupStatus(`FAA Data: ${faaRegion} · ${detectedAirport} · Class ${detectedClass} · ${detectedCeiling} ft Ceiling`);
    } catch (err) {
      setFaaLookupStatus('FAA ArcGIS query timed out — use the Aloft / FAA NOTAM buttons below.');
    } finally {
      setFaaLookupLoading(false);
    }
  }

  function handleOpenAloft() {
    const addr = q1Target.location_address || q1Target.label || weatherLocation.name;
    try {
      navigator.clipboard.writeText(addr);
      setCopiedNotice(`Copied "${addr}" — paste in Aloft.`);
      setTimeout(() => setCopiedNotice(''), 5000);
    } catch (e) {}
    window.open(PERSONAL_ALOFT_URL, '_blank', 'noopener,noreferrer');
  }

  function handleOpenFaaNotamSearch() {
    const icao = q1Target.controlling_airport || weatherLocation.airportCode || 'KSAT';
    try {
      navigator.clipboard.writeText(icao);
      setCopiedNotice(`Copied "${icao}" — paste into FAA NOTAM Search.`);
      setTimeout(() => setCopiedNotice(''), 5000);
    } catch (e) {}
    window.open('https://notams.aim.faa.gov/notamSearch/nsapp.html#/', '_blank', 'noopener,noreferrer');
  }

  function handleOpenSatelliteRecon() {
    const addr = q1Target.location_address || q1Target.label || weatherLocation.name;
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr)}&basemap=satellite`, '_blank', 'noopener,noreferrer');
  }

  function startEditingShot(shot) {
    setEditingShotId(shot.id);
    const existingMoves = Array.isArray(shot.axis_moves) && shot.axis_moves.length >= 4 ? shot.axis_moves : [shot.movement_type || 'Orbit', 'Reveal', 'Track', 'Push'];
    setEditShotDraft({
      shot_name: shot.shot_name || '',
      shot_date: shot.shot_date || '',
      shot_description: shot.shot_description || '',
      location_address: shot.location_address || '',
      airframe: shot.airframe || 'Mavic 4 Pro',
      axis_mode: shot.axis_mode || '1',
      axis_moves: [...existingMoves],
      stamp_type: getShotCategory(shot),
      custom_stamp: shot.custom_stamp || '',
      notes: shot.notes || '',
    });
  }

  function saveEditedShot(shotId) {
    const count = getAxisCountFromMode(editShotDraft.axis_mode);
    const activeMoves = editShotDraft.axis_moves.slice(0, count);
    const nextShots = shots.map((s) =>
      s.id === shotId
        ? {
            ...s,
            shot_name: editShotDraft.shot_name.trim() || 'Untitled Shot',
            shot_date: editShotDraft.shot_date || '',
            shot_description: editShotDraft.shot_description.trim(),
            location_address: editShotDraft.location_address.trim(),
            airframe: editShotDraft.airframe,
            axis_mode: editShotDraft.axis_mode,
            axis_moves: editShotDraft.axis_moves,
            movement_type: activeMoves.join(' + '),
            stamp_type: editShotDraft.stamp_type,
            custom_stamp: editShotDraft.stamp_type === 'CUSTOM' ? editShotDraft.custom_stamp.trim() : '',
            notes: editShotDraft.notes.trim(),
          }
        : s
    );
    setShots(nextShots);
    setEditingShotId(null);
    persistAll(missions, nextShots, gear, deletedMissionIds, deletedShotIds, customStamps, true);
  }

  function toggleAllGroundShots() {
    const targetScope = viewMode === 'all' ? shots : shots.filter((s) => activeMission && s.mission_id === activeMission.id);
    const groundInScope = targetScope.filter(
      (s) => s.movement_type === 'POV / Ground' || s.airframe === 'Osmo Pocket 3' || getShotCategory(s) === 'POV' || getShotCategory(s) === 'SKIP'
    );
    const allCurrentlyDeactivated = groundInScope.length > 0 && groundInScope.every((s) => s.is_deactivated);
    const targetIds = new Set(groundInScope.map((s) => s.id));
    const nextShots = shots.map((s) => (targetIds.has(s.id) ? { ...s, is_deactivated: !allCurrentlyDeactivated } : s));
    setShots(nextShots);
    persistAll(missions, nextShots, gear, deletedMissionIds, deletedShotIds, customStamps, true);
  }

  function handleSelectStop(shot) {
    setSelectedStopId(shot.id);
    setFaaLookupStatus('');
    if (shot.mission_id && shot.mission_id !== selectedMissionId) setSelectedMissionId(shot.mission_id);
  }

  function handleAddShot(e) {
    e.preventDefault();
    if (!newShotName.trim() || !activeMission) return;
    const inheritedClass = String(activeMission.airspace_class || 'G').toUpperCase();
    const inheritedCeil = activeMission.grid_ceiling_ft ?? 400;
    const smartLaanc = inheritedClass === 'G' ? 'Not Needed' : deriveSmartLaancStatus(inheritedClass, inheritedCeil);
    const count = getAxisCountFromMode(newShotAxisMode);
    const activeMoves = newShotAxisMoves.slice(0, count);

    const newShot = {
      id: `shot-${Date.now()}`,
      mission_id: activeMission.id,
      shot_name: newShotName.trim(),
      shot_date: newShotDate || activeMission.shoot_date || '',
      shot_description: newShotDescription.trim(),
      location_address: newShotAddress.trim() || activeMission.location_address || weatherLocation.name,
      airspace_class: inheritedClass,
      grid_ceiling_ft: inheritedCeil,
      planned_altitude_ft: inheritedCeil,
      user_modified_alt: false,
      laanc_status: smartLaanc,
      user_modified_laanc: false,
      laanc_ref_code: '',
      site_hazards: 'Verify overhead utilities, trees, and transit traffic before launch.',
      active_notams: 'Click "Query FAA Grid + NOTAMs" to scan exact coordinates for this shot.',
      controlling_airport: activeMission.controlling_airport || weatherLocation.airportCode || 'KSAT',
      notam_cleared: false,
      axis_mode: newShotAxisMode,
      axis_moves: [...newShotAxisMoves],
      movement_type: activeMoves.join(' + '),
      airframe: newShotAirframe,
      stamp_type: newShotStampType,
      custom_stamp: newShotStampType === 'CUSTOM' ? newShotCustomStamp.trim() : '',
      altitude_ft: inheritedCeil,
      fps,
      shutter_speed: `1/${fps * 2}`,
      nd_filter: recommendedNd,
      notes: newShotNotes.trim(),
      is_captured: false,
      is_offloaded: false,
      is_deactivated: false,
    };
    const nextShots = [...shots, newShot];
    setShots(nextShots);
    setSelectedStopId(newShot.id);
    setNewShotName('');
    setNewShotDate('');
    setNewShotDescription('');
    setNewShotAddress('');
    setNewShotNotes('');
    setNewShotCustomStamp('');
    persistAll(missions, nextShots, gear, deletedMissionIds, deletedShotIds, customStamps, true);
  }

  function handleDeleteShot(shotId) {
    const nextShots = shots.filter((s) => s.id !== shotId);
    const nextDeletedShots = Array.from(new Set([...deletedShotIds, shotId]));
    if (selectedStopId === shotId) setSelectedStopId(null);
    setShots(nextShots);
    setDeletedShotIds(nextDeletedShots);
    persistAll(missions, nextShots, gear, deletedMissionIds, nextDeletedShots, customStamps, true);
  }

  function handleCreateMission(e) {
    e.preventDefault();
    if (!newMissionTitle.trim()) return;
    const anchorAddress = newMissionAddress.trim() || 'San Antonio, TX';
    const newMissionId = `mission-${Date.now()}`;
    const newMission = {
      id: newMissionId,
      title: newMissionTitle.trim(),
      client_name: newMissionClient.trim() || 'Commercial Shoot',
      shoot_date: newMissionDate || '',
      location_address: anchorAddress,
      airspace_class: 'G',
      laanc_status: 'Not Needed',
      user_modified_laanc: false,
      grid_ceiling_ft: 400,
      planned_altitude_ft: 400,
      user_modified_alt: false,
      site_hazards: 'Check power lines, trees, and pedestrian flow before launch.',
      active_notams: 'Scanning FAA ArcGIS Grid & FAA Region for Anchor Address...',
      controlling_airport: 'KSAT',
      faa_region: getFaaRegionFromState('', anchorAddress),
      wind_mph: 8,
      gust_mph: 12,
      kp_index: 2,
      notam_cleared: false,
      is_archived: false,
    };
    const nextMissions = [...missions, newMission];
    setMissions(nextMissions);
    setSelectedMissionId(newMissionId);
    setSelectedStopId(null);
    setViewMode('route');
    setNewMissionTitle('');
    setNewMissionClient('');
    setNewMissionDate('');
    setNewMissionAddress('');
    setShowNewMission(false);
    persistAll(nextMissions, shots, gear, deletedMissionIds, deletedShotIds, customStamps, true);
    setTimeout(() => queryOfficialFaaGridAndNotams(anchorAddress, newMissionId), 150);
  }

  function handleDeleteMission(missionId, e) {
    if (e) e.stopPropagation();
    const nextMissions = missions.filter((m) => m.id !== missionId);
    const nextShots = shots.filter((s) => s.mission_id !== missionId);
    const nextDeletedMissions = Array.from(new Set([...deletedMissionIds, missionId]));
    if (selectedMissionId === missionId) setSelectedMissionId(null);
    setMissions(nextMissions);
    setShots(nextShots);
    setDeletedMissionIds(nextDeletedMissions);
    persistAll(nextMissions, nextShots, gear, nextDeletedMissions, deletedShotIds, customStamps, true);
  }

  function cycleGearStatus(item) {
    const order = ['Storage', 'NEEDS CHARGING', 'Charging Queue', 'CHARGING', 'Charged', 'CHARGED AND PACKED', 'Packed', 'Needs Format'];
    const currentIdx = order.indexOf(item.status);
    const nextStatus = order[currentIdx === -1 ? 0 : (currentIdx + 1) % order.length];
    const nextGear = gear.map((g) => (g.id === item.id ? { ...g, status: nextStatus } : g));
    setGear(nextGear);
    persistAll(missions, shots, nextGear, deletedMissionIds, deletedShotIds, customStamps, true);
  }

  function handleAddGearItem(e) {
    e.preventDefault();
    if (!newGearName.trim()) return;
    const nextGear = [...gear, { id: `gear-${Date.now()}`, item_name: newGearName.trim(), category: newGearCategory, status: 'Packed' }];
    setGear(nextGear);
    setNewGearName('');
    persistAll(missions, shots, nextGear, deletedMissionIds, deletedShotIds, customStamps, true);
  }

  function handleDeleteGearItem(gearId) {
    const nextGear = gear.filter((g) => g.id !== gearId);
    setGear(nextGear);
    persistAll(missions, shots, nextGear, deletedMissionIds, deletedShotIds, customStamps, true);
  }

  function handleResetGearToDefaults() {
    const resetCopy = DEFAULT_GEAR.map((g) => ({ ...g }));
    setGear(resetCopy);
    persistAll(missions, shots, resetCopy, deletedMissionIds, deletedShotIds, customStamps, true);
  }

  function togglePreFlightCheck(checkId) {
    setPreFlightChecks((prev) => prev.map((c) => (c.id === checkId ? { ...c, checked: !c.checked } : c)));
  }

  const allPreFlightChecked = preFlightChecks.every((c) => c.checked);

  const recommendedNd = useMemo(() => {
    const map = {
      Overcast: fps <= 30 ? 'ND8' : 'ND4 / None',
      'Golden Hour': fps <= 30 ? 'ND8' : 'ND4',
      'Partly Cloudy': fps <= 30 ? 'ND16' : 'ND8',
      Sunny: fps <= 30 ? 'ND32' : 'ND16',
      'Harsh Midday Sun': fps <= 30 ? 'ND64' : 'ND32',
    };
    return map[lighting] || 'ND16';
  }, [fps, lighting]);

  function getShotCategory(shot) {
    return inferLegacyStampType(shot);
  }

  function getStampDisplay(shot) {
    const cat = getShotCategory(shot);
    if (cat === 'NONE') return null;
    if (cat === 'CUSTOM') return { label: shot.custom_stamp || 'Custom Target', style: STAMP_COLOR_STYLES.emerald };
    const found = allStampOptions.find((p) => p.id === cat) || BASE_STAMP_PRESETS[0];
    return { label: found.label, style: found.style };
  }

  function toggleFilterPill(filterId) {
    if (filterId === 'ALL') {
      setSelectedFilters([]);
      return;
    }
    setSelectedFilters((prev) => {
      if (prev.includes(filterId)) return prev.filter((f) => f !== filterId);
      if (filterId === 'ACTIVE_ONLY') return [...prev.filter((f) => f !== 'DEACTIVATED'), filterId];
      if (filterId === 'DEACTIVATED') return [...prev.filter((f) => f !== 'ACTIVE_ONLY'), filterId];
      return [...prev, filterId];
    });
  }

  const activeMissionsList = useMemo(() => missions.filter((m) => !m.is_archived), [missions]);
  const archivedMissionsList = useMemo(() => missions.filter((m) => m.is_archived), [missions]);

  const availableShootDates = useMemo(() => {
    const dates = new Set();
    activeMissionsList.forEach((m) => { if (m.shoot_date) dates.add(m.shoot_date); });
    shots.forEach((s) => { if (s.shot_date) dates.add(s.shot_date); });
    return Array.from(dates).sort();
  }, [activeMissionsList, shots]);

  const displayedShots = useMemo(() => {
    const activeIds = new Set(activeMissionsList.map((m) => m.id));
    let base =
      viewMode === 'all'
        ? shots.filter((s) => activeIds.has(s.mission_id))
        : shots.filter((s) => activeMission && s.mission_id === activeMission.id);

    if (viewMode === 'all' && masterDateFilter !== 'ALL') {
      base = base.filter((s) => {
        const parent = missions.find((m) => m.id === s.mission_id);
        const effectiveDate = s.shot_date || parent?.shoot_date || '';
        if (masterDateFilter === 'UNSCHEDULED') return !effectiveDate;
        return effectiveDate === masterDateFilter;
      });
    }

    let filtered = base;
    if (selectedFilters.length > 0) {
      const hasActiveOnly = selectedFilters.includes('ACTIVE_ONLY');
      const hasDeactivatedOnly = selectedFilters.includes('DEACTIVATED');
      const categoryFilters = selectedFilters.filter((f) => f !== 'ACTIVE_ONLY' && f !== 'DEACTIVATED');
      filtered = base.filter((s) => {
        if (hasActiveOnly && s.is_deactivated) return false;
        if (hasDeactivatedOnly && !s.is_deactivated) return false;
        if (categoryFilters.length > 0) return categoryFilters.includes(getShotCategory(s));
        return true;
      });
    }

    return [...filtered].sort((a, b) => {
      if (Boolean(a.is_deactivated) === Boolean(b.is_deactivated)) return 0;
      return a.is_deactivated ? 1 : -1;
    });
  }, [shots, activeMission, activeMissionsList, missions, viewMode, selectedFilters, masterDateFilter]);

  const effectiveWind = matchedShootForecast ? matchedShootForecast.windMax : (activeMission?.wind_mph ?? 8);
  const effectiveGust = matchedShootForecast ? matchedShootForecast.gustMax : (activeMission?.gust_mph ?? 12);
  const isAirspaceGo =
    (q1Target.laanc_status === 'Approved' || q1Target.laanc_status === 'Not Needed') &&
    q1Target.grid_ceiling_ft > 0 &&
    q1Target.planned_altitude_ft <= q1Target.grid_ceiling_ft;
  const isWeatherGo = activeMission && effectiveWind <= 22 && effectiveGust <= 27 && (activeMission.kp_index || 0) <= 4;
  const packedGearCount = gear.filter((g) => g.status === 'Packed' || g.status === 'Charged' || g.status === 'CHARGED AND PACKED').length;
  const isMasterGo = Boolean(isAirspaceGo && isWeatherGo && q1Target.notam_cleared && allPreFlightChecked);

  function renderDroneIcon(sizeClass = 'h-10 w-10') {
    if (droneImgError) {
      return (
        <div className={`${sizeClass} flex items-center justify-center rounded-xl bg-sky-500/10 border border-sky-400/20 text-xl`}>
          🚁
        </div>
      );
    }
    return (
      <img
        src="/mavic4pro.png"
        alt="DJI Mavic 4 Pro"
        onError={() => setDroneImgError(true)}
        className={`${sizeClass} rounded-xl object-contain bg-[#0b0f17] p-0.5 ring-1 ring-white/10 shadow-md`}
      />
    );
  }

  function renderGearRows() {
    const statusColors = {
      'CHARGED AND PACKED': 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200',
      Packed: 'border-emerald-400/25 bg-emerald-500/10 text-emerald-300',
      Charged: 'border-sky-400/25 bg-sky-500/10 text-sky-300',
      CHARGING: 'border-amber-400/30 bg-amber-500/15 text-amber-200',
      'Charging Queue': 'border-violet-400/30 bg-violet-500/15 text-violet-200',
      Storage: 'border-white/10 bg-white/5 text-slate-300',
      'NEEDS CHARGING': 'border-orange-400/30 bg-orange-500/15 text-orange-200',
      'Needs Format': 'border-rose-400/30 bg-rose-500/15 text-rose-200',
    };
    return gear.map((item) => {
      const badgeText =
        item.status === 'NEEDS CHARGING'
          ? 'Needs Charging'
          : item.status === 'CHARGING'
          ? 'Charging'
          : item.status === 'CHARGED AND PACKED'
          ? 'Charged & Packed'
          : item.status;
      return (
        <div
          key={item.id}
          onClick={() => cycleGearStatus(item)}
          className="flex items-center justify-between rounded-xl border border-white/5 bg-slate-950/60 px-3.5 py-2.5 cursor-pointer hover:border-sky-400/30 hover:bg-slate-900/80 transition"
        >
          <div className="min-w-0 pr-2">
            <span className="text-sm font-medium text-slate-100">{item.item_name}</span>
            <span className="ml-2 text-xs text-slate-400">{item.category}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium border ${statusColors[item.status] || statusColors.Storage}`}>
              {badgeText}
            </span>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); handleDeleteGearItem(item.id); }}
              className="rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-rose-500/15 hover:text-rose-300 transition"
            >
              Remove
            </button>
          </div>
        </div>
      );
    });
  }

  // ============================================================================
  // HOME LANDING SCREEN (SHOOT MENU)
  // ============================================================================
  if (!selectedMissionId) {
    const menuMissions = missionMenuTab === 'archived' ? archivedMissionsList : activeMissionsList;
    return (
      <div className="min-h-screen bg-[#0b0f17] text-slate-100 p-4 sm:p-8 font-sans flex flex-col justify-between">
        <div className="max-w-6xl mx-auto w-full">
          {mavicMaintenance && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/50 bg-rose-950/80 px-5 py-3.5 shadow-lg shadow-rose-950/40">
              <div className="flex items-center gap-2.5">
                <span className="text-lg">⚠️</span>
                <span className="text-sm sm:text-base font-bold tracking-wide text-rose-100 uppercase">
                  Mavic Pro 4 Down for Maintenance
                </span>
              </div>
              <button
                type="button"
                onClick={toggleMavicMaintenance}
                className="rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
              >
                ✓ Mark Ready to Fly
              </button>
            </div>
          )}
          <header className="mb-8 rounded-2xl border border-white/10 bg-slate-900/65 backdrop-blur-md p-5 sm:p-6 shadow-2xl shadow-black/30">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <a
                  href="/"
                  className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
                >
                  ← Life HQ
                </a>
                <div className="flex items-center gap-3.5">
                  {renderDroneIcon('h-12 w-12 sm:h-14 sm:w-14')}
                  <div>
                    <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-tight">
                      DRONE FLIGHT DECK
                    </h1>
                    <p className="text-sm font-medium text-sky-400/90 mt-0.5">
                      Shoot Menu
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setShowNewMission(!showNewMission)}
                  className="rounded-xl bg-sky-500 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 hover:bg-sky-400 transition shadow-lg shadow-sky-500/20"
                >
                  + Create New Shoot
                </button>
                {activeMissionsList.length > 0 && (
                  <button
                    onClick={() => {
                      const firstActive = activeMissionsList[0];
                      if (firstActive) { setSelectedMissionId(firstActive.id); setViewMode('all'); }
                    }}
                    className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:bg-white/10 transition"
                  >
                    All Shots View
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowHomeGearModal(true)}
                  className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2 text-xs sm:text-sm font-medium text-emerald-300 hover:bg-emerald-500/20 transition"
                >
                  Gear List ({packedGearCount}/{gear.length})
                </button>
                <button
                  type="button"
                  onClick={() => persistAll(missions, shots, gear, deletedMissionIds, deletedShotIds, customStamps, true)}
                  className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white transition"
                  title="Force-push all shoots, shots, and descriptions to Supabase"
                >
                  ☁️ Sync
                </button>
                {!mavicMaintenance && (
                  <button
                    type="button"
                    onClick={toggleMavicMaintenance}
                    className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-xs sm:text-sm font-medium text-rose-200 hover:bg-rose-500/20 transition"
                  >
                    🔧 Flag Maintenance
                  </button>
                )}
              </div>
            </div>

            {/* Subtle Status Pill Row */}
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-300 border-t border-white/5 pt-4">
              <span className="rounded-full bg-white/5 border border-white/10 px-3 py-1 font-medium text-slate-200">
                PIC: Ricardo Ruiz · Part 107
              </span>
              <span className="rounded-full bg-emerald-500/10 border border-emerald-400/20 px-3 py-1 font-medium text-emerald-300">
                {syncStatus}
              </span>
              <span className="rounded-full bg-sky-500/10 border border-sky-400/20 px-3 py-1 font-medium text-sky-300">
                {weatherSyncStatus}
              </span>
              <span className="rounded-full bg-black border border-green-500/60 px-3.5 py-1 font-bold text-[#39ff14] shadow-md shadow-green-500/10">
                {liveLocalTime} · {liveTempF}°F · Clouds {liveCloudCover}% · Precip {livePrecipProb}%
              </span>
            </div>

            {/* Region & Weather Input */}
            <form onSubmit={handleChangeWeatherCity} className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span>Active Region:</span>
                <span className="font-medium text-slate-200">
                  {weatherLocation.name} ({weatherLocation.airportCode || 'KSAT'})
                </span>
                <span>·</span>
                <span className="text-sky-300">FAA {weatherLocation.faaRegion || 'ASW (Southwest)'}</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="City, State or Lat,Lon"
                  value={weatherCityInput}
                  onChange={(e) => setWeatherCityInput(e.target.value)}
                  className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 w-52 focus:border-sky-400/50 focus:outline-none"
                />
                <button type="submit" className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-white/15 transition">
                  Sync Region
                </button>
                <button type="button" onClick={handleResetToSatx} className="rounded-xl border border-white/10 px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 hover:bg-white/5 transition">
                  SATX
                </button>
              </div>
            </form>

            <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-7">
                {/* 7-DAY FORECAST STRIP ON TOP-LEFT OF SHOOT MENU */}
            {dailyForecast.length > 0 && (
              <div className="rounded-xl border border-white/5 bg-slate-950/60 p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-300">
                    7-Day Forecast · {weatherLocation.name.split(',')[0]}
                  </span>
                  <span className="text-xs text-slate-500">
                    {weatherLocation.airportCode || 'KSAT'} · FAA {weatherLocation.faaRegion || 'ASW'}
                  </span>
                </div>
                <div className="grid grid-cols-7 gap-2 text-center">
                  {dailyForecast.slice(0, 7).map((day) => (
                    <div
                      key={day.date}
                      className="rounded-xl p-2 border border-white/5 bg-slate-900/60 hover:border-white/15 transition"
                      title={`${day.date} — Max Wind ${day.windMax} mph / Gusts ${day.gustMax} mph`}
                    >
                      <span className="block text-[11px] sm:text-xs font-medium text-slate-300 truncate">{day.dayLabel}</span>
                      <span className="block text-xl sm:text-2xl my-1.5 leading-none">{getWeatherIcon(day.weatherCode)}</span>
                      <span className="block text-base sm:text-lg font-bold text-amber-200 leading-tight">{day.highF}°</span>
                      <span className="block text-xs sm:text-sm font-medium text-sky-300/90 leading-tight">{day.lowF}°</span>
                      <span className="block text-[11px] sm:text-xs text-slate-400 mt-0.5">💧 {day.precipMax}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
              </div>
              <div className="lg:col-span-5">
                {renderWatchlistQuadrant()}
              </div>
            </div>

            {/* NEW SHOOT FORM */}
            {showNewMission && (
              <form onSubmit={handleCreateMission} className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5 rounded-xl border border-sky-400/25 bg-slate-950/80 p-4">
                <input
                  type="text"
                  placeholder="Shoot Title"
                  value={newMissionTitle}
                  onChange={(e) => setNewMissionTitle(e.target.value)}
                  className="sm:col-span-3 rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400/60 focus:outline-none"
                  required
                />
                <input
                  type="text"
                  placeholder="Client"
                  value={newMissionClient}
                  onChange={(e) => setNewMissionClient(e.target.value)}
                  className="sm:col-span-2 rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400/60 focus:outline-none"
                />
                <div className="sm:col-span-2">
                  <input
                    type="date"
                    value={newMissionDate}
                    onChange={(e) => setNewMissionDate(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-200 [color-scheme:dark] focus:border-sky-400/60 focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Location Address, City, or Lat,Lon"
                  value={newMissionAddress}
                  onChange={(e) => setNewMissionAddress(e.target.value)}
                  className="sm:col-span-3 rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400/60 focus:outline-none"
                  required
                />
                <button
                  type="submit"
                  className="sm:col-span-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
                >
                  Create & Scan
                </button>
              </form>
            )}
          </header>

          {/* TABS */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-slate-900/60 p-1">
              <button
                onClick={() => setMissionMenuTab('active')}
                className={`rounded-lg px-4 py-1.5 text-xs sm:text-sm font-medium transition ${
                  missionMenuTab === 'active'
                    ? 'bg-sky-500/20 text-sky-200 border border-sky-400/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Active Shoots ({activeMissionsList.length})
              </button>
              <button
                onClick={() => setMissionMenuTab('archived')}
                className={`rounded-lg px-4 py-1.5 text-xs sm:text-sm font-medium transition ${
                  missionMenuTab === 'archived'
                    ? 'bg-amber-500/20 text-amber-200 border border-amber-400/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Archived ({archivedMissionsList.length})
              </button>
            </div>
            <span className="text-xs text-slate-400">
              Gear Ready: {packedGearCount}/{gear.length} items
            </span>
          </div>

          {/* EMPTY STATE OR SHOOT CARDS */}
          {menuMissions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/40 p-12 text-center">
              <div className="mx-auto mb-3 flex justify-center">
                {renderDroneIcon('h-14 w-14 opacity-80')}
              </div>
              <h3 className="text-base font-semibold text-slate-100">
                {missionMenuTab === 'archived' ? 'No archived shoots yet' : 'No active shoots yet'}
              </h3>
              <p className="mt-1 text-sm text-slate-400 max-w-md mx-auto">
                {missionMenuTab === 'archived'
                  ? 'Completed shoots you archive will show up here for reference.'
                  : 'Create your first shoot to scan FAA airspace, pull local weather, and organize your shot list.'}
              </p>
              {missionMenuTab === 'active' && (
                <button
                  onClick={() => setShowNewMission(true)}
                  className="mt-5 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition shadow-lg shadow-sky-500/20"
                >
                  + Create New Shoot
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {menuMissions.map((m) => {
                const missionStops = shots.filter((s) => s.mission_id === m.id);
                const capturedCount = missionStops.filter((s) => s.is_captured).length;
                const droneReqCount = missionStops.filter((s) => getShotCategory(s) === 'DRONE').length;
                const isEditingThisShoot = editingMissionId === m.id;
                return (
                  <div
                    key={m.id}
                    onClick={() => { if (isEditingThisShoot) return; setSelectedMissionId(m.id); setSelectedStopId(null); setViewMode('route'); }}
                    className="group rounded-2xl border border-white/10 bg-slate-900/65 backdrop-blur-sm p-5 cursor-pointer hover:border-sky-400/40 hover:bg-slate-900/90 transition shadow-lg shadow-black/20 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="rounded-full bg-sky-500/10 border border-sky-400/20 px-2.5 py-0.5 text-[11px] font-medium text-sky-300">
                          {m.client_name || 'Commercial Shoot'}
                        </span>
                        <div className="flex items-center gap-1">
                          <span className="rounded-full bg-white/5 border border-white/10 px-2 py-0.5 text-[11px] text-slate-300">
                            Class {m.airspace_class || 'G'} · {m.grid_ceiling_ft ?? 400}ft
                          </span>
                          <button
                            type="button"
                            onClick={(e) => (isEditingThisShoot ? (e.stopPropagation(), setEditingMissionId(null)) : startEditingMission(m, e))}
                            className="rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-white/10 hover:text-white transition"
                          >
                            {isEditingThisShoot ? 'Cancel' : 'Edit'}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => toggleArchiveMission(m.id, e)}
                            className="rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-amber-500/15 hover:text-amber-300 transition"
                          >
                            {m.is_archived ? 'Restore' : 'Archive'}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteMission(m.id, e)}
                            className="rounded-lg px-1.5 py-1 text-xs text-slate-500 hover:bg-rose-500/15 hover:text-rose-300 transition"
                          >
                            ✕
                          </button>
                        </div>
                      </div>

                      {!isEditingThisShoot ? (
                        <>
                          <h3 className="text-base font-semibold text-white group-hover:text-sky-300 transition">
                            {m.title}
                          </h3>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                            <span className="truncate">{m.location_address || weatherLocation.name}</span>
                            {m.shoot_date && (
                              <span className="rounded-full bg-amber-500/10 border border-amber-400/20 px-2 py-0.5 text-[11px] text-amber-200">
                                {m.shoot_date}
                              </span>
                            )}
                          </div>
                        </>
                      ) : (
                        <div className="mt-2 space-y-2 rounded-xl border border-white/10 bg-slate-950/80 p-3" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="text"
                            placeholder="Shoot Title"
                            value={editMissionDraft.title}
                            onChange={(e) => setEditMissionDraft((p) => ({ ...p, title: e.target.value }))}
                            className="w-full rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              placeholder="Client"
                              value={editMissionDraft.client_name}
                              onChange={(e) => setEditMissionDraft((p) => ({ ...p, client_name: e.target.value }))}
                              className="w-full rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                            />
                            <input
                              type="date"
                              value={editMissionDraft.shoot_date}
                              onChange={(e) => setEditMissionDraft((p) => ({ ...p, shoot_date: e.target.value }))}
                              className="w-full rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 [color-scheme:dark]"
                            />
                          </div>
                          <input
                            type="text"
                            placeholder="Location Address"
                            value={editMissionDraft.location_address}
                            onChange={(e) => setEditMissionDraft((p) => ({ ...p, location_address: e.target.value }))}
                            className="w-full rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                          />
                          <div className="flex justify-end gap-1.5 pt-1">
                            <button type="button" onClick={(e) => { e.stopPropagation(); setEditingMissionId(null); }} className="rounded-lg px-2.5 py-1 text-xs text-slate-400 hover:text-white">Cancel</button>
                            <button type="button" onClick={(e) => saveEditedMission(m.id, e)} className="rounded-lg bg-emerald-500 px-3 py-1 text-xs font-semibold text-slate-950">Save</button>
                          </div>
                        </div>
                      )}

                      <div className="mt-4 flex flex-wrap gap-1.5 text-xs">
                        <span className="rounded-lg bg-white/5 px-2.5 py-1 text-slate-300">
                          {missionStops.length} Shots ({capturedCount} Done)
                        </span>
                        {droneReqCount > 0 && (
                          <span className="rounded-lg bg-rose-500/10 px-2.5 py-1 text-rose-200">
                            {droneReqCount} Drone
                          </span>
                        )}
                        <span className={`rounded-lg px-2.5 py-1 ${m.laanc_status === 'Approved' || m.laanc_status === 'Not Needed' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-amber-500/10 text-amber-200'}`}>
                          LAANC: {m.laanc_status}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-between">
                      <span className="text-xs text-slate-500">{m.controlling_airport || 'KSAT'} · {m.faa_region || 'ASW'}</span>
                      <span className="text-xs font-semibold text-sky-400 group-hover:translate-x-0.5 transition">
                        Open Deck →
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* HOME MENU GEAR LIST MODAL */}
        {showHomeGearModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md" onClick={() => setShowHomeGearModal(false)}>
            <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-white/10 bg-slate-900/95 p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                <div>
                  <h2 className="text-base font-semibold text-white">Gear & Power Matrix</h2>
                  <p className="text-xs text-slate-400 mt-0.5">{packedGearCount}/{gear.length} ready — click any item to cycle status</p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={handleResetGearToDefaults} className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 transition">Reset Defaults</button>
                  <button type="button" onClick={() => setShowHomeGearModal(false)} className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white">Close</button>
                </div>
              </div>
              <form onSubmit={handleAddGearItem} className="mt-4 flex gap-2">
                <input type="text" placeholder="Add gear item..." value={newGearName} onChange={(e) => setNewGearName(e.target.value)} className="flex-1 rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400/50 focus:outline-none" required />
                <select value={newGearCategory} onChange={(e) => setNewGearCategory(e.target.value)} className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-xs text-slate-300 focus:outline-none">
                  <option value="Airframe">Airframe</option><option value="Battery">Battery</option><option value="Controller">Controller</option><option value="Power">Power</option><option value="Optics">Optics</option><option value="Media">Media</option><option value="Safety">Safety</option><option value="Compliance">Compliance</option>
                </select>
                <button type="submit" className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition">Add</button>
              </form>
              <div className="mt-4 space-y-2">{renderGearRows()}</div>
            </div>
          </div>
        )}

        <footer className="mt-12 border-t border-white/5 pt-5 text-center">
          <p className="text-xs font-medium tracking-[0.2em] text-slate-500 uppercase">Rich Ruiz Technologies</p>
        </footer>
      </div>
    );
  }

  // ============================================================================
  // 4+1 QUADRANT SHOOT COMMAND DECK VIEW
  // ============================================================================
  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-100 p-3 sm:p-6 font-sans flex flex-col justify-between">
      <div className="max-w-[1600px] mx-auto w-full">
        {mavicMaintenance && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/50 bg-rose-950/80 px-5 py-3 shadow-lg shadow-rose-950/40">
            <div className="flex items-center gap-2.5">
              <span className="text-lg">⚠️</span>
              <span className="text-sm sm:text-base font-bold tracking-wide text-rose-100 uppercase">
                Mavic Pro 4 Down for Maintenance
              </span>
            </div>
            <button
              type="button"
              onClick={toggleMavicMaintenance}
              className="rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
            >
              ✓ Mark Ready to Fly
            </button>
          </div>
        )}
        <header className="mb-5 rounded-2xl border border-white/10 bg-slate-900/65 backdrop-blur-md p-4 shadow-xl shadow-black/25">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <a href="/" className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white">← Life HQ</a>
              <button onClick={() => { setSelectedMissionId(null); setSelectedStopId(null); }} className="rounded-xl border border-sky-400/25 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-300 transition hover:bg-sky-500/20">Shoot Menu</button>
              <div className="flex items-center gap-3 ml-1">
                {renderDroneIcon('h-10 w-10')}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold tracking-wider text-sky-400 uppercase">DRONE FLIGHT DECK</span>
                    <span className="rounded-full bg-emerald-500/10 border border-emerald-400/20 px-2.5 py-0.5 text-[11px] text-emerald-300">{syncStatus}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-0.5">
                    <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">{activeMission?.title || 'Shoot Command'}</h1>
                    {activeMission?.shoot_date && <span className="rounded-full bg-amber-500/10 border border-amber-400/20 px-2.5 py-0.5 text-xs text-amber-200">{activeMission.shoot_date}</span>}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => persistAll(missions, shots, gear, deletedMissionIds, deletedShotIds, customStamps, true)}
                className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 transition"
                title="Force-push all changes to Supabase immediately"
              >
                ☁️ Sync to Phone
              </button>
              {!mavicMaintenance && (
                <button
                  type="button"
                  onClick={toggleMavicMaintenance}
                  className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/20 transition"
                >
                  🔧 Maintenance
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const raw = localStorage.getItem(MASTER_STORAGE_KEY);
                  if (raw) { navigator.clipboard.writeText(raw); alert('Copied! Send this to your phone, then tap Paste Data.'); }
                }}
                className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 transition"
              >
                Copy Data
              </button>
              <button
                type="button"
                onClick={() => {
                  const pasted = window.prompt('Paste the copied data from your laptop here:');
                  if (!pasted) return;
                  try {
                    const clean = sanitizeSavedState(JSON.parse(pasted));
                    if (clean) {
                      setMissions(clean.missions); setShots(clean.shots); setGear(clean.gear);
                      setCustomStamps(clean.customStamps || []);
                      setDeletedMissionIds(clean.deletedMissionIds); setDeletedShotIds(clean.deletedShotIds);
                      localStorage.setItem(MASTER_STORAGE_KEY, JSON.stringify(clean));
                      alert('Loaded all shoots & shot descriptions onto this device.');
                    }
                  } catch (e) { alert('Invalid data pasted.'); }
                }}
                className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 transition"
              >
                Paste Data
              </button>
              {activeMission && (
                <button onClick={(e) => (editingMissionId === activeMission.id ? setEditingMissionId(null) : startEditingMission(activeMission, e))} className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition">
                  {editingMissionId === activeMission.id ? 'Close Edit' : 'Edit Shoot'}
                </button>
              )}
              {activeMission && (
                <button onClick={() => toggleArchiveMission(activeMission.id)} className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-500/15 transition">
                  {activeMission.is_archived ? 'Restore' : 'Archive'}
                </button>
              )}
              <button onClick={() => setShowPreFlightModal(true)} className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${allPreFlightChecked ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-200' : 'border-amber-400/30 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20'}`}>
                Pre-Flight ({preFlightChecks.filter((c) => c.checked).length}/{preFlightChecks.length})
              </button>
              <div className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold border ${isMasterGo ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200' : 'border-amber-400/30 bg-amber-500/10 text-amber-200'}`}>
                {isMasterGo ? 'Go for Launch' : 'Pre-Flight Pending'}
              </div>
            </div>
          </div>

          {activeMission && editingMissionId === activeMission.id && (
            <form onSubmit={(e) => saveEditedMission(activeMission.id, e)} className="mt-3 grid grid-cols-1 sm:grid-cols-12 gap-2 rounded-xl border border-white/10 bg-slate-950/70 p-3">
              <input type="text" placeholder="Shoot Title" value={editMissionDraft.title} onChange={(e) => setEditMissionDraft((p) => ({ ...p, title: e.target.value }))} className="sm:col-span-3 rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-xs text-white" required />
              <input type="text" placeholder="Client" value={editMissionDraft.client_name} onChange={(e) => setEditMissionDraft((p) => ({ ...p, client_name: e.target.value }))} className="sm:col-span-2 rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-xs text-white" />
              <input type="date" value={editMissionDraft.shoot_date} onChange={(e) => setEditMissionDraft((p) => ({ ...p, shoot_date: e.target.value }))} className="sm:col-span-2 rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 [color-scheme:dark]" />
              <input type="text" placeholder="Location Address" value={editMissionDraft.location_address} onChange={(e) => setEditMissionDraft((p) => ({ ...p, location_address: e.target.value }))} className="sm:col-span-3 rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-xs text-white" />
              <button type="submit" className="sm:col-span-2 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400">Save Shoot</button>
            </form>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/5 pt-3">
            <span className="text-xs text-slate-500 mr-1">Active Shoots:</span>
            {activeMissionsList.map((m) => (
              <button
                key={m.id}
                onClick={() => { setSelectedMissionId(m.id); setSelectedStopId(null); setViewMode('route'); }}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition ${activeMission?.id === m.id && viewMode === 'route' ? 'bg-sky-500/20 text-sky-200 border border-sky-400/30' : 'bg-white/5 border border-white/5 text-slate-300 hover:bg-white/10'}`}
              >
                {m.title}
              </button>
            ))}
            <button onClick={() => setViewMode(viewMode === 'all' ? 'route' : 'all')} className={`ml-auto rounded-lg px-3 py-1 text-xs font-medium border transition ${viewMode === 'all' ? 'border-violet-400/40 bg-violet-500/20 text-violet-200' : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'}`}>
              {viewMode === 'all' ? 'Viewing All Active Shots' : 'All Shots View'}
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* QUADRANT 1 */}
          {activeMission && (
            <section className={`order-1 lg:col-span-5 lg:col-start-1 lg:row-start-1 rounded-2xl border p-5 shadow-xl shadow-black/20 backdrop-blur-sm transition ${q1Target.isStop ? 'border-sky-400/35 bg-slate-900/75' : 'border-white/10 bg-slate-900/65'}`}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-sky-400">Airspace, Weather & NOTAMs</h2>
                  <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-300">
                    <span className="text-slate-400">{weatherSyncStatus}</span>
                    {matchedShootForecast ? (
                      <span className="rounded-full bg-violet-500/15 border border-violet-400/25 px-2.5 py-0.5 text-violet-200">
                        {matchedShootForecast.dayLabel}: {getWeatherIcon(matchedShootForecast.weatherCode)} {matchedShootForecast.highF}° / {matchedShootForecast.lowF}° · 💧 {matchedShootForecast.precipMax}%
                      </span>
                    ) : (
                      <span className="rounded-full bg-black border border-green-500/60 px-3 py-0.5 font-bold text-[#39ff14] shadow-md shadow-green-500/10">
                        {liveLocalTime} · {liveTempF}°F · Clouds {liveCloudCover}% · 💧 {livePrecipProb}%
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button type="button" onClick={() => syncRegionAndWeatherFromAddress(q1Target.location_address || weatherLocation.name)} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-white/10 transition">Sync Weather</button>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium border ${isWeatherGo ? 'bg-emerald-500/10 text-emerald-300 border-emerald-400/20' : 'bg-rose-500/15 text-rose-200 border-rose-400/30'}`}>{isWeatherGo ? 'Wind & KP Safe' : 'High Wind / KP'}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium border ${isAirspaceGo ? 'bg-emerald-500/10 text-emerald-300 border-emerald-400/20' : 'bg-amber-500/10 text-amber-200 border-amber-400/25'}`}>{isAirspaceGo ? 'Airspace Clear' : 'Coord Needed'}</span>
                </div>
              </div>

              {dailyForecast.length > 0 && (
                <div className="mb-3 rounded-xl border border-white/5 bg-slate-950/60 p-2.5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-medium text-slate-400">7-Day Forecast ({weatherLocation.name.split(',')[0]})</span>
                    <div className="flex items-center gap-1.5">
                      <label className="text-[11px] text-slate-400">{selectedStop ? 'Shot Date:' : 'Shoot Date:'}</label>
                      <input
                        type="date"
                        value={activeTargetDate}
                        onChange={(e) => (selectedStop ? updateShotField(selectedStop.id, { shot_date: e.target.value }) : updateMissionField('shoot_date', e.target.value))}
                        className="rounded-lg border border-white/10 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-200 [color-scheme:dark]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-7 gap-1.5 text-center">
                    {dailyForecast.slice(0, 7).map((day) => {
                      const isSelectedDay = activeTargetDate === day.date;
                      return (
                        <div
                          key={day.date}
                          onClick={() => (selectedStop ? updateShotField(selectedStop.id, { shot_date: day.date }) : updateMissionField('shoot_date', day.date))}
                          className={`rounded-lg p-1.5 cursor-pointer border transition ${isSelectedDay ? 'border-sky-400/50 bg-sky-500/15' : 'border-white/5 bg-slate-900/60 hover:border-white/15'}`}
                        >
                          <span className="block text-[11px] font-medium text-slate-300 truncate">{day.dayLabel}</span>
                          <span className="block text-xl my-1 leading-none">{getWeatherIcon(day.weatherCode)}</span>
                          <span className="block text-base font-bold text-amber-200 leading-tight">{day.highF}°</span>
                          <span className="block text-xs font-medium text-sky-300 leading-tight">{day.lowF}°</span>
                          <span className="block text-[11px] text-slate-400 mt-0.5">💧{day.precipMax}%</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-950/60 px-3.5 py-2.5">
                <div className="min-w-0">
                  <span className="block text-[11px] text-sky-400 font-medium">{q1Target.isStop ? 'Inspecting Selected Shot' : 'Shoot Primary Anchor'}</span>
                  <span className="block truncate text-sm font-semibold text-white">{q1Target.label}</span>
                </div>
                {q1Target.isStop && (
                  <button onClick={() => { setSelectedStopId(null); setFaaLookupStatus(''); }} className="shrink-0 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-200 hover:bg-white/10 transition">
                    ↩ Shoot Anchor
                  </button>
                )}
              </div>

              <form onSubmit={handleChangeWeatherCity} className="mb-3 flex flex-wrap items-center gap-1.5 rounded-xl border border-white/5 bg-slate-950/50 p-2">
                <span className="text-xs text-slate-400 px-1">Region:</span>
                <input type="text" value={weatherCityInput} onChange={(e) => setWeatherCityInput(e.target.value)} className="flex-1 min-w-[140px] rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1 text-xs text-slate-100 focus:outline-none" />
                <button type="submit" className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-medium text-slate-100 hover:bg-white/15">Set</button>
                <button type="button" onClick={handleResetToSatx} className="rounded-lg px-2 py-1 text-xs text-slate-400 hover:text-white">SATX</button>
              </form>

              <div className="mb-3.5 rounded-xl border border-white/5 bg-slate-950/60 p-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button type="button" onClick={() => queryOfficialFaaGridAndNotams()} disabled={faaLookupLoading} className="rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-50 transition">
                    {faaLookupLoading ? 'Scanning FAA...' : 'Query FAA Grid + NOTAMs'}
                  </button>
                  <button type="button" onClick={handleOpenAloft} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition">Aloft LAANC</button>
                  <button type="button" onClick={handleOpenFaaNotamSearch} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition">FAA NOTAMs ({q1Target.controlling_airport || 'KSAT'})</button>
                  <button type="button" onClick={handleOpenSatelliteRecon} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition">Satellite</button>
                </div>
                {copiedNotice && <p className="mt-2 text-xs text-amber-300">{copiedNotice}</p>}
                {faaLookupStatus && <p className="mt-2 text-xs text-sky-300">{faaLookupStatus}</p>}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-3">
                <div className="rounded-xl bg-slate-950/60 p-2.5 border border-white/5">
                  <label className="block text-[11px] text-slate-400">Airspace</label>
                  <select value={q1Target.airspace_class} onChange={(e) => updateQ1Field('airspace_class', e.target.value)} className="mt-1 w-full bg-transparent text-sm font-semibold text-white focus:outline-none">
                    <option className="bg-slate-900" value="G">Class G</option>
                    <option className="bg-slate-900" value="E">Class E</option>
                    <option className="bg-slate-900" value="D">Class D</option>
                    <option className="bg-slate-900" value="C">Class C</option>
                    <option className="bg-slate-900" value="B">Class B</option>
                  </select>
                </div>
                <div className="rounded-xl bg-slate-950/60 p-2.5 border border-white/5">
                  <label className="block text-[11px] text-slate-400">LAANC</label>
                  <select value={q1Target.laanc_status} onChange={(e) => updateQ1Field('laanc_status', e.target.value)} className="mt-1 w-full bg-transparent text-xs font-semibold text-amber-200 focus:outline-none">
                    <option className="bg-slate-900" value="Not Needed">Not Needed</option>
                    <option className="bg-slate-900" value="Pending Coord">Pending Coord</option>
                    <option className="bg-slate-900" value="No Fly - Check Further Coord">No Fly - Check Coord</option>
                    <option className="bg-slate-900" value="Approved">Approved</option>
                    <option className="bg-slate-900" value="Not Approved">Not Approved</option>
                  </select>
                </div>
                <div className="rounded-xl bg-slate-950/60 p-2.5 border border-white/5">
                  <label className="block text-[11px] text-slate-400">Ceiling (ft)</label>
                  <input type="number" value={q1Target.grid_ceiling_ft} onChange={(e) => updateQ1Field('grid_ceiling_ft', parseInt(e.target.value || '0', 10))} className="mt-1 w-full bg-transparent text-sm font-semibold text-sky-300 focus:outline-none" />
                </div>
                <div className="rounded-xl bg-slate-950/60 p-2.5 border border-white/5">
                  <label className="block text-[11px] text-slate-400">Planned Alt</label>
                  <input type="number" value={q1Target.planned_altitude_ft} onChange={(e) => updateQ1Field('planned_altitude_ft', parseInt(e.target.value || '0', 10))} className="mt-1 w-full bg-transparent text-sm font-semibold text-emerald-300 focus:outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 mb-2.5">
                <div className="rounded-xl bg-slate-950/60 p-2.5 border border-white/5 select-none">
                  <span className="block text-[11px] text-slate-400">{matchedShootForecast ? 'Fcst Wind' : 'Wind'}</span>
                  <span className="mt-0.5 block text-sm font-semibold text-white">
                    {effectiveWind} mph {!matchedShootForecast && liveWindDir !== '--' ? `(${liveWindDir})` : ''}
                  </span>
                </div>
                <div className="rounded-xl bg-slate-950/60 p-2.5 border border-white/5 select-none">
                  <span className="block text-[11px] text-slate-400">{matchedShootForecast ? 'Fcst Gusts' : 'Gusts'}</span>
                  <span className="mt-0.5 block text-sm font-semibold text-amber-200">{effectiveGust} mph</span>
                </div>
                <div className="rounded-xl bg-slate-950/60 p-2.5 border border-white/5 select-none">
                  <span className="block text-[11px] text-slate-400">NOAA KP</span>
                  <span className="mt-0.5 block text-sm font-semibold text-emerald-300">KP {activeMission.kp_index ?? 2}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-3.5">
                <div className="rounded-xl bg-slate-950/60 p-2.5 border border-white/5 select-none">
                  <span className="block text-[11px] text-slate-400">Cloud Base</span>
                  <span className="mt-0.5 block text-xs sm:text-sm font-semibold text-sky-200">
                    {liveCloudBaseFt ? `${liveCloudBaseFt.toLocaleString()} ft AGL` : 'Clear'}
                  </span>
                </div>
                <div className="rounded-xl bg-slate-950/60 p-2.5 border border-white/5 select-none">
                  <span className="block text-[11px] text-slate-400">Humidity</span>
                  <span className="mt-0.5 block text-xs sm:text-sm font-semibold text-white">
                    {liveHumidity !== null ? `${liveHumidity}%` : '--'}
                  </span>
                </div>
                <div className="rounded-xl bg-slate-950/60 p-2.5 border border-white/5 select-none">
                  <span className="block text-[11px] text-slate-400">Visibility</span>
                  <span className="mt-0.5 block text-xs sm:text-sm font-semibold text-emerald-200">
                    {liveVisibilityMi ? `${liveVisibilityMi} mi` : '--'}
                  </span>
                </div>
                <div className="rounded-xl bg-slate-950/60 p-2.5 border border-white/5 select-none">
                  <span className="block text-[11px] text-slate-400">Sunrise / Sunset</span>
                  <span className="mt-0.5 block text-[11px] font-semibold text-amber-200 leading-snug">
                    ↑ {liveSunrise}<br />↓ {liveSunset}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-24 text-slate-400">{q1Target.isStop ? 'Address' : 'Anchor'}</span>
                  <input type="text" value={q1Target.location_address} onChange={(e) => updateQ1Field('location_address', e.target.value)} onBlur={(e) => syncRegionAndWeatherFromAddress(e.target.value)} className="flex-1 rounded-xl border border-white/10 bg-slate-950/60 px-3 py-1.5 text-slate-100 focus:border-sky-400/50 focus:outline-none" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-24 text-slate-400">LAANC / POC</span>
                  <input type="text" placeholder="Auth # or onsite contact" value={q1Target.laanc_ref_code} onChange={(e) => updateQ1Field('laanc_ref_code', e.target.value)} className="flex-1 rounded-xl border border-white/10 bg-slate-950/60 px-3 py-1.5 text-slate-100 placeholder-slate-500 focus:border-sky-400/50 focus:outline-none" />
                </div>
                <div className="rounded-xl border border-rose-400/20 bg-rose-500/5 p-3">
                  <label className="block text-[11px] font-medium text-rose-300 mb-1.5">Active NOTAMs & TFRs</label>
                  <textarea rows={2} value={q1Target.active_notams} onChange={(e) => updateQ1Field('active_notams', e.target.value)} className="w-full rounded-lg border border-white/10 bg-slate-950/70 p-2 text-xs text-slate-200 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Site Notes</label>
                  <textarea rows={2} value={q1Target.site_hazards} onChange={(e) => updateQ1Field('site_hazards', e.target.value)} className="w-full rounded-xl border border-white/10 bg-slate-950/60 p-2.5 text-xs text-slate-200 focus:border-sky-400/50 focus:outline-none" />
                </div>
                <label className="flex items-center gap-2.5 cursor-pointer select-none pt-1">
                  <input type="checkbox" checked={Boolean(q1Target.notam_cleared)} onChange={(e) => updateQ1Field('notam_cleared', e.target.checked)} className="h-4 w-4 rounded accent-emerald-500" />
                  <span className="font-medium text-slate-200">Active NOTAMs & TFRs Reviewed & Cleared</span>
                </label>
              </div>
            </section>
          )}

          {/* QUADRANT 2 */}
          <section className="order-2 lg:col-span-5 lg:col-start-1 lg:row-start-2 rounded-2xl border border-white/10 bg-slate-900/65 backdrop-blur-sm p-5 shadow-xl shadow-black/20">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-sky-400">180° Shutter & ND Optics</h2>
                {hideQ2 && <span className="text-xs text-slate-400">{fps} FPS · 1/{fps * 2}s · {recommendedNd} ({lighting})</span>}
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => setLighting(deriveAmbientSkyCondition(liveWeatherCode, liveCloudCover, new Date().getHours()))} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-sky-300 hover:bg-white/10 transition">
                  Auto-Sky: {lighting}
                </button>
                <button type="button" onClick={() => setHideQ2(!hideQ2)} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300 hover:bg-white/10 transition">
                  {hideQ2 ? 'Expand' : 'Collapse'}
                </button>
              </div>
            </div>
            {!hideQ2 && (
              <div className="mt-4">
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="rounded-xl bg-slate-950/60 p-3 border border-white/5">
                    <label className="block text-[11px] text-slate-400 mb-1.5">Frame Rate (FPS)</label>
                    <div className="flex gap-1">
                      {[24, 30, 48, 60].map((val) => (
                        <button key={val} onClick={() => setFps(val)} className={`flex-1 rounded-lg py-1 text-xs font-semibold transition ${fps === val ? 'bg-sky-500 text-slate-950' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}>{val}</button>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-950/60 p-3 border border-white/5">
                    <label className="block text-[11px] text-slate-400 mb-1.5">Sky Condition</label>
                    <select value={lighting} onChange={(e) => setLighting(e.target.value)} className="w-full rounded-lg bg-slate-900 border border-white/10 px-2.5 py-1 text-xs font-medium text-slate-100 focus:outline-none">
                      <option value="Overcast">Overcast / Cloud Deck</option>
                      <option value="Golden Hour">Golden Hour</option>
                      <option value="Partly Cloudy">Partly Cloudy</option>
                      <option value="Sunny">Direct Sun</option>
                      <option value="Harsh Midday Sun">Harsh Midday Glare</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-sky-400/20 bg-sky-500/5 p-3 text-center">
                    <span className="block text-[11px] text-sky-300">180° Target Shutter</span>
                    <span className="text-lg font-bold text-white">1/{fps * 2} sec</span>
                  </div>
                  <div className="rounded-xl border border-amber-400/20 bg-amber-500/5 p-3 text-center">
                    <span className="block text-[11px] text-amber-200">Mavic 4 Filter</span>
                    <span className="text-lg font-bold text-amber-200">{recommendedNd}</span>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* RIGHT COLUMN STACK: QUADRANT 4 + QUADRANT 5 */}
          <div className="order-3 lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:row-span-3 flex flex-col gap-5">
            <section className="rounded-2xl border border-white/10 bg-slate-900/65 backdrop-blur-sm p-5 shadow-xl shadow-black/20 flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-sky-400">Shot List, Multi-Axis Moves & Offload</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Select any shot to edit its description and inspect airspace</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button type="button" onClick={() => setHideAddShotForm(!hideAddShotForm)} className="rounded-lg border border-sky-400/25 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300 hover:bg-sky-500/20 transition">
                    {hideAddShotForm ? '+ Show Add Shot' : 'Hide Add Shot'}
                  </button>
                  <button type="button" onClick={() => setShowStampCreator(!showStampCreator)} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-white/10 transition">+ Stamp</button>
                  <button onClick={toggleAllGroundShots} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-white/10 transition">Toggle Ground</button>
                </div>
              </div>

              {showStampCreator && (
                <div className="mb-3 rounded-xl border border-emerald-400/25 bg-slate-950/70 p-3">
                  <form onSubmit={handleCreateCustomStamp} className="flex flex-wrap items-center gap-2">
                    <input type="text" placeholder="Stamp label..." value={newStampLabelInput} onChange={(e) => setNewStampLabelInput(e.target.value)} className="flex-1 min-w-[180px] rounded-lg border border-white/10 bg-slate-900 px-3 py-1.5 text-xs text-white" required />
                    <select value={newStampColorKey} onChange={(e) => setNewStampColorKey(e.target.value)} className="rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200">
                      <option value="emerald">Emerald</option><option value="red">Rose</option><option value="sky">Sky</option><option value="purple">Violet</option><option value="amber">Amber</option><option value="orange">Orange</option>
                    </select>
                    <button type="submit" className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950">Save</button>
                  </form>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1.5 mb-3.5">
                {[
                  { id: 'ALL', label: 'All Shots' },
                  { id: 'ACTIVE_ONLY', label: 'Active' },
                  { id: 'DRONE', label: 'Drone Req' },
                  { id: 'POV', label: 'Osmo / Ground' },
                  { id: 'COMBO', label: 'Combo' },
                  { id: 'ARCHIVE', label: 'Archive' },
                  { id: 'SKIP', label: 'Skip' },
                  ...customStamps.map((cs) => ({ id: cs.id, label: cs.label })),
                  { id: 'DEACTIVATED', label: 'Deactivated' },
                ].map((tab) => {
                  const isActive = tab.id === 'ALL' ? selectedFilters.length === 0 : selectedFilters.includes(tab.id);
                  return (
                    <button key={tab.id} onClick={() => toggleFilterPill(tab.id)} className={`rounded-full px-3 py-1 text-xs font-medium transition ${isActive ? 'bg-sky-500/20 text-sky-200 border border-sky-400/30' : 'bg-white/5 border border-white/5 text-slate-400 hover:text-slate-200 hover:bg-white/10'}`}>
                      {tab.label}
                    </button>
                  );
                })}
                {viewMode === 'all' && (
                  <select value={masterDateFilter} onChange={(e) => setMasterDateFilter(e.target.value)} className="ml-auto rounded-lg border border-white/10 bg-slate-950/70 px-2.5 py-1 text-xs text-slate-200 focus:outline-none">
                    <option value="ALL">All Dates</option>
                    {availableShootDates.map((dt) => <option key={dt} value={dt}>{dt}</option>)}
                    <option value="UNSCHEDULED">Unscheduled</option>
                  </select>
                )}
              </div>

              {!hideAddShotForm && (
                <form onSubmit={handleAddShot} className="mb-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5 rounded-xl border border-white/10 bg-slate-950/60 p-3.5">
                  <input type="text" placeholder="Shot Title" value={newShotName} onChange={(e) => setNewShotName(e.target.value)} className="sm:col-span-3 rounded-lg border border-white/10 bg-slate-900/90 px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-sky-400/50 focus:outline-none" required />
                  <input type="text" placeholder="Address / Intersection" value={newShotAddress} onChange={(e) => setNewShotAddress(e.target.value)} className="sm:col-span-3 rounded-lg border border-white/10 bg-slate-900/90 px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:border-sky-400/50 focus:outline-none" />
                  <input type="date" value={newShotDate} onChange={(e) => setNewShotDate(e.target.value)} className="sm:col-span-2 rounded-lg border border-white/10 bg-slate-900/90 px-2 py-1.5 text-xs text-slate-200 [color-scheme:dark]" />
                  <select value={newShotStampType} onChange={(e) => setNewShotStampType(e.target.value)} className="sm:col-span-2 rounded-lg border border-white/10 bg-slate-900/90 px-2 py-1.5 text-xs text-slate-200">
                    {allStampOptions.map((st) => <option key={st.id} value={st.id}>{st.label}</option>)}
                  </select>
                  <select value={newShotAirframe} onChange={(e) => setNewShotAirframe(e.target.value)} className="sm:col-span-2 rounded-lg border border-white/10 bg-slate-900/90 px-2 py-1.5 text-xs text-sky-300">
                    <option value="Mavic 4 Pro">Mavic 4 Pro</option><option value="DJI Neo 2">DJI Neo 2</option><option value="Osmo Pocket 3">Osmo Pocket 3</option><option value="Nikon DSLR">Nikon DSLR</option>
                  </select>
                  {newShotStampType === 'CUSTOM' && (
                    <input type="text" placeholder="Custom Stamp Label" value={newShotCustomStamp} onChange={(e) => setNewShotCustomStamp(e.target.value)} className="sm:col-span-12 rounded-lg border border-emerald-400/30 bg-slate-900 px-3 py-1.5 text-xs text-emerald-200" />
                  )}
                  <div className="sm:col-span-12 grid grid-cols-1 sm:grid-cols-12 gap-2 rounded-lg border border-white/5 bg-slate-900/50 p-2.5">
                    <div className="sm:col-span-3">
                      <label className="block text-[10px] text-slate-400 mb-1">Control Axes</label>
                      <select value={newShotAxisMode} onChange={(e) => setNewShotAxisMode(e.target.value)} className="w-full rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-amber-200">
                        {AXIS_COUNT_OPTIONS.map((opt) => <option key={opt.id} value={opt.id}>{opt.label}</option>)}
                      </select>
                    </div>
                    <div className="sm:col-span-9 grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {Array.from({ length: getAxisCountFromMode(newShotAxisMode) }).map((_, idx) => (
                        <div key={idx}>
                          <label className="block text-[10px] text-slate-400 mb-1">Axis #{idx + 1}</label>
                          <select
                            value={newShotAxisMoves[idx] || 'Orbit'}
                            onChange={(e) => { const u = [...newShotAxisMoves]; u[idx] = e.target.value; setNewShotAxisMoves(u); }}
                            className="w-full rounded-lg border border-white/10 bg-slate-900 px-2 py-1.5 text-xs text-white"
                          >
                            {AXIS_MOVEMENT_OPTIONS.map((mv) => <option key={mv} value={mv}>{mv}</option>)}
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>
                  <textarea rows={2} placeholder="Shot description & framing direction..." value={newShotDescription} onChange={(e) => setNewShotDescription(e.target.value)} className="sm:col-span-6 rounded-lg border border-white/10 bg-slate-900/90 px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 resize-y focus:border-sky-400/50 focus:outline-none" />
                  <input type="text" placeholder="Quick pin note (optional)" value={newShotNotes} onChange={(e) => setNewShotNotes(e.target.value)} className="sm:col-span-4 rounded-lg border border-white/10 bg-slate-900/90 px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:border-sky-400/50 focus:outline-none" />
                  <button type="submit" className="sm:col-span-2 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition">+ Add Shot</button>
                </form>
              )}

              <div className={`space-y-2.5 pr-1 transition-all ${viewMode === 'all' ? 'max-h-none overflow-visible' : 'max-h-[520px] overflow-y-auto'}`}>
                {displayedShots.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/10 bg-slate-950/40 p-8 text-center text-xs text-slate-400">
                    No shots in this shoot yet. Add your first shot above.
                  </div>
                ) : (
                  displayedShots.map((shot) => {
                    const stampDisplay = getStampDisplay(shot);
                    const isSelected = selectedStopId === shot.id;
                    const isDeactivated = Boolean(shot.is_deactivated);
                    const isEditing = editingShotId === shot.id;
                    const parentMission = missions.find((m) => m.id === shot.mission_id);
                    const displayDate = shot.shot_date || parentMission?.shoot_date || '';
                    return (
                      <div
                        key={shot.id}
                        onClick={() => handleSelectStop(shot)}
                        className={`rounded-xl border p-3.5 cursor-pointer transition ${
                          isDeactivated
                            ? 'border-white/5 bg-slate-950/30 opacity-45 grayscale hover:opacity-75'
                            : isSelected
                            ? 'border-sky-400/50 bg-sky-500/10 shadow-md'
                            : shot.is_captured
                            ? 'border-emerald-400/25 bg-emerald-500/5 hover:border-emerald-400/40'
                            : 'border-white/10 bg-slate-950/60 hover:border-white/20'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex-1 min-w-[220px]">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {isDeactivated && <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-slate-400">Deactivated</span>}
                              {isSelected && <span className="rounded-full bg-sky-500/25 border border-sky-400/40 px-2 py-0.5 text-[10px] font-semibold text-sky-200">Selected</span>}
                              {stampDisplay && <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium border ${stampDisplay.style}`}>{stampDisplay.label}</span>}
                              {displayDate && <span className="rounded-full border border-amber-400/20 bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-200">{displayDate}</span>}
                              <span className="text-[11px] text-slate-400">{shot.airframe || 'Mavic 4 Pro'} · {formatAxisDisplay(shot)}</span>
                            </div>

                            {!isEditing ? (
                              <>
                                <h3 className={`mt-1.5 text-sm font-semibold ${isDeactivated ? 'line-through text-slate-400' : shot.is_captured ? 'line-through text-emerald-300' : 'text-white'}`}>{shot.shot_name}</h3>
                                {shot.shot_description && <p className="mt-1 text-xs text-slate-300 line-clamp-2">{shot.shot_description}</p>}
                                {shot.location_address && <p className="mt-1 text-[11px] text-slate-400">{shot.location_address}</p>}
                                {shot.notes && <p className="mt-1 text-xs text-amber-200/80">{shot.notes}</p>}
                              </>
                            ) : (
                              <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-xl border border-white/10 bg-slate-900 p-3" onClick={(e) => e.stopPropagation()}>
                                <input type="text" value={editShotDraft.shot_name} onChange={(e) => setEditShotDraft((p) => ({ ...p, shot_name: e.target.value }))} className="rounded-lg border border-white/10 bg-slate-950 px-2.5 py-1.5 text-xs text-white" />
                                <input type="date" value={editShotDraft.shot_date} onChange={(e) => setEditShotDraft((p) => ({ ...p, shot_date: e.target.value }))} className="rounded-lg border border-white/10 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 [color-scheme:dark]" />
                                <input type="text" value={editShotDraft.location_address} onChange={(e) => setEditShotDraft((p) => ({ ...p, location_address: e.target.value }))} className="sm:col-span-2 rounded-lg border border-white/10 bg-slate-950 px-2.5 py-1.5 text-xs text-white" />
                                <textarea rows={3} value={editShotDraft.shot_description} onChange={(e) => setEditShotDraft((p) => ({ ...p, shot_description: e.target.value }))} className="sm:col-span-2 rounded-lg border border-white/10 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 resize-y" />
                                <div className="sm:col-span-2 flex justify-end gap-2">
                                  <button type="button" onClick={() => setEditingShotId(null)} className="rounded-lg px-2.5 py-1 text-xs text-slate-400 hover:text-white">Cancel</button>
                                  <button type="button" onClick={() => saveEditedShot(shot.id)} className="rounded-lg bg-emerald-500 px-3 py-1 text-xs font-semibold text-slate-950">Save</button>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                            <button onClick={() => (isEditing ? setEditingShotId(null) : startEditingShot(shot))} className="rounded-lg px-2.5 py-1 text-xs font-medium border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10">{isEditing ? 'Cancel' : 'Edit'}</button>
                            <button onClick={() => updateShotField(shot.id, { is_deactivated: !isDeactivated })} className={`rounded-lg px-2.5 py-1 text-xs font-medium border ${isDeactivated ? 'border-amber-400/40 bg-amber-500/20 text-amber-200' : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'}`}>{isDeactivated ? 'Restore' : 'Pause'}</button>
                            {!isDeactivated && (
                              <>
                                <button onClick={() => updateShotField(shot.id, { is_captured: !shot.is_captured })} className={`rounded-lg px-2.5 py-1 text-xs font-medium border ${shot.is_captured ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-200' : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'}`}>{shot.is_captured ? 'Captured ✓' : 'Capture'}</button>
                                <button onClick={() => updateShotField(shot.id, { is_offloaded: !shot.is_offloaded })} className={`rounded-lg px-2.5 py-1 text-xs font-medium border ${shot.is_offloaded ? 'border-sky-400/40 bg-sky-500/20 text-sky-200' : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'}`}>{shot.is_offloaded ? 'Offloaded ✓' : 'Offload'}</button>
                              </>
                            )}
                            <button onClick={() => handleDeleteShot(shot.id)} className="rounded-lg px-2 py-1 text-xs text-slate-500 hover:bg-rose-500/15 hover:text-rose-300">✕</button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            {/* QUADRANT 5: IMMEDIATELY UNDER QUADRANT 4 */}
            {selectedStop && (
              <section className="rounded-2xl border border-sky-400/35 bg-slate-900/75 backdrop-blur-sm p-5 shadow-xl shadow-black/25">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="min-w-0">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-sky-400">Shot Description & Direction</h2>
                    <p className="text-sm font-semibold text-white truncate mt-0.5">{selectedStop.shot_name}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => persistAll(missions, shots, gear, deletedMissionIds, deletedShotIds, customStamps, true)}
                      className="rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25 transition"
                    >
                      ☁️ Sync to Phone
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandQ5(!expandQ5)}
                      className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-white/10 transition"
                    >
                      {expandQ5 ? 'Compact' : 'Expand'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedStopId(null)}
                      className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-400 hover:text-white transition"
                    >
                      Close
                    </button>
                  </div>
                </div>
                <textarea
                  rows={expandQ5 ? 12 : 4}
                  placeholder="Type or paste full framing, movement, and visual direction notes here..."
                  value={selectedStop.shot_description || ''}
                  onChange={(e) => updateShotField(selectedStop.id, { shot_description: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/70 p-3.5 text-sm leading-relaxed text-slate-100 placeholder-slate-500 whitespace-pre-wrap resize-y focus:border-sky-400/50 focus:outline-none"
                />
              </section>
            )}

            {renderWatchlistQuadrant()}
          </div>

          {/* QUADRANT 3 */}
          <section className="order-5 lg:col-span-5 lg:col-start-1 lg:row-start-3 rounded-2xl border border-white/10 bg-slate-900/65 backdrop-blur-sm p-5 shadow-xl shadow-black/20">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-emerald-400">Gear & Power Matrix</h2>
                <span className="text-xs text-slate-400">{packedGearCount}/{gear.length} ready — click item to cycle</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={handleResetGearToDefaults} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300 hover:bg-white/10 transition">Reset</button>
                <button onClick={() => setHideGearList(!hideGearList)} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300 hover:bg-white/10 transition">
                  {hideGearList ? 'Show' : 'Hide'}
                </button>
              </div>
            </div>
            {!hideGearList && (
              <>
                <form onSubmit={handleAddGearItem} className="mt-3.5 flex gap-2">
                  <input type="text" placeholder="Add gear item..." value={newGearName} onChange={(e) => setNewGearName(e.target.value)} className="flex-1 rounded-xl border border-white/10 bg-slate-950/60 px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-emerald-400/50 focus:outline-none" required />
                  <select value={newGearCategory} onChange={(e) => setNewGearCategory(e.target.value)} className="rounded-xl border border-white/10 bg-slate-950/60 px-2.5 py-1.5 text-xs text-slate-300">
                    <option value="Airframe">Airframe</option><option value="Battery">Battery</option><option value="Controller">Controller</option><option value="Power">Power</option><option value="Optics">Optics</option><option value="Media">Media</option><option value="Safety">Safety</option><option value="Compliance">Compliance</option>
                  </select>
                  <button type="submit" className="rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition">Add</button>
                </form>
                <div className="mt-3 space-y-2">{renderGearRows()}</div>
              </>
            )}
          </section>
        </div>
      </div>

      {/* PRE-FLIGHT MODAL */}
      {showPreFlightModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md" onClick={() => setShowPreFlightModal(false)}>
          <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-slate-900/95 p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="text-xs font-medium text-sky-400">Part 107 Safety Protocol · PIC: Ricardo Ruiz</span>
                <h2 className="text-lg font-bold text-white mt-0.5">Pre-Flight Checklist</h2>
              </div>
              <button onClick={() => setShowPreFlightModal(false)} className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:text-white">Close</button>
            </div>
            <div className="mt-4 space-y-2">
              {preFlightChecks.map((item) => (
                <label key={item.id} className={`flex items-center gap-3 rounded-xl border p-3 cursor-pointer transition ${item.checked ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200' : 'border-white/5 bg-slate-950/60 text-slate-200 hover:border-white/15'}`}>
                  <input type="checkbox" checked={item.checked} onChange={() => togglePreFlightCheck(item.id)} className="h-4 w-4 accent-emerald-500" />
                  <span className="text-xs sm:text-sm font-medium">{item.label}</span>
                </label>
              ))}
            </div>
            <div className="mt-5 flex justify-end border-t border-white/10 pt-4">
              <button type="button" onClick={() => setShowPreFlightModal(false)} className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition">
                Done ({preFlightChecks.filter((c) => c.checked).length}/{preFlightChecks.length} Verified)
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="mt-10 border-t border-white/5 pt-5 text-center">
        <p className="text-xs font-medium tracking-[0.2em] text-slate-500 uppercase">Rich Ruiz Technologies</p>
      </footer>
    </div>
  );
}




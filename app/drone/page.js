'use client';

import React, { useEffect, useMemo, useState } from 'react';

// Automatically derive LAANC status from Airspace Class & Grid Ceiling
function deriveSmartLaancStatus(airspaceClass, ceilingFt) {
  const cls = String(airspaceClass || 'G').toUpperCase().trim();
  const ceil = Number(ceilingFt ?? 400);
  if (cls === 'G') {
    return 'Not Needed';
  }
  if (ceil <= 0) {
    return 'No Fly - Check Further Coord';
  }
  return 'Pending Coord';
}

// Map US State / Territory to Official FAA Region Code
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

const STAMP_COLOR_STYLES = {
  red: 'border-red-500/70 bg-red-950/70 text-red-200',
  sky: 'border-sky-500/70 bg-sky-950/70 text-sky-200',
  purple: 'border-purple-500/70 bg-purple-950/70 text-purple-200',
  orange: 'border-orange-500/70 bg-orange-950/70 text-orange-200',
  amber: 'border-amber-500/70 bg-amber-950/70 text-amber-200',
  emerald: 'border-emerald-500/70 bg-emerald-950/70 text-emerald-200',
  slate: 'border-slate-700 bg-slate-900 text-slate-400',
};

const BASE_STAMP_PRESETS = [
  { id: 'DRONE', label: '🚁 DRONE SHOOT REQ', style: STAMP_COLOR_STYLES.red },
  { id: 'POV', label: '🎥 OSMO / GROUND REQ', style: STAMP_COLOR_STYLES.sky },
  { id: 'COMBO', label: '🚁+🎥 DRONE + OSMO COMBO', style: STAMP_COLOR_STYLES.purple },
  { id: 'PHOTO', label: '📸 DSLR / STILL PHOTO', style: STAMP_COLOR_STYLES.orange },
  { id: 'ARCHIVE', label: '🗄️ CHECK ARCHIVE', style: STAMP_COLOR_STYLES.amber },
  { id: 'SKIP', label: '⏭️ OK TO PASS / SKIP', style: STAMP_COLOR_STYLES.slate },
  { id: 'NONE', label: 'NONE (No Stamp)', style: 'border-slate-800 bg-black text-slate-500' },
];

const DEFAULT_MISSIONS = [
  {
    id: 'via-100',
    title: 'ROUTE 100 (Nurse)',
    client_name: 'VIA Metropolitan Transit',
    location_address: 'Hildebrand Ave & Fredericksburg Rd, San Antonio, TX',
    airspace_class: 'D',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Pending Coord',
    laanc_ref_code: '',
    site_hazards: 'START ROUTE AT HUISACHE STATION. Urban power lines & bus transit corridor traffic.',
    active_notams: 'Verify KSAT Class C / Downtown crane & hospital helipad NOTAMs prior to launch.',
    controlling_airport: 'KSAT',
    faa_region: 'ASW (Southwest)',
    wind_mph: 8,
    gust_mph: 12,
    kp_index: 2,
    notam_cleared: false,
    is_archived: false,
  },
  {
    id: 'via-505',
    title: 'ROUTE 505 (Shopper/Kid)',
    client_name: 'VIA Metropolitan Transit',
    location_address: '2431 Basse Rd, San Antonio, TX',
    airspace_class: 'C',
    grid_ceiling_ft: 300,
    planned_altitude_ft: 300,
    laanc_status: 'Pending Coord',
    laanc_ref_code: '',
    site_hazards: 'Proximity to SAT approach corridor; small taqueria target at 2431 Basse Rd.',
    active_notams: 'KSAT Class C surface approach corridor active — check KSAT runway & UAS NOTAMs.',
    controlling_airport: 'KSAT',
    faa_region: 'ASW (Southwest)',
    wind_mph: 9,
    gust_mph: 14,
    kp_index: 2,
    notam_cleared: false,
    is_archived: false,
  },
  {
    id: 'via-44',
    title: 'ROUTE 44 (Young Student)',
    client_name: 'VIA Metropolitan Transit',
    location_address: '909 W. Houston St, San Antonio, TX',
    airspace_class: 'D',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Pending Coord',
    laanc_ref_code: '',
    site_hazards: 'Centro Plaza busy intersections, HEB SW Military traffic, Kelly Field boundary, TAMUSA campus.',
    active_notams: 'Check KSSF (Stinson) & KSKF (Kelly Field / Lackland) active military & tower NOTAMs.',
    controlling_airport: 'KSSF',
    faa_region: 'ASW (Southwest)',
    wind_mph: 10,
    gust_mph: 15,
    kp_index: 2,
    notam_cleared: false,
    is_archived: false,
  },
  {
    id: 'via-79',
    title: 'ROUTE 79 / Mature Couple (Robert B Green)',
    client_name: 'VIA Metropolitan Transit',
    location_address: '1226 Mira Vista, San Antonio, TX',
    airspace_class: 'G',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Not Needed',
    laanc_ref_code: '',
    site_hazards: 'Mira Vista & Culebra intersection, tree canopies, pedestrian walkways.',
    active_notams: 'No permanent surface TFRs; verify temporary downtown/medical helipad NOTAMs.',
    controlling_airport: 'KSAT',
    faa_region: 'ASW (Southwest)',
    wind_mph: 7,
    gust_mph: 11,
    kp_index: 2,
    notam_cleared: false,
    is_archived: false,
  },
  {
    id: 'via-64',
    title: 'ROUTE 64 (Night Shift Manager)',
    client_name: 'VIA Metropolitan Transit',
    location_address: '3535 N. Ellison Dr, San Antonio, TX',
    airspace_class: 'D',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Pending Coord',
    laanc_ref_code: '',
    site_hazards: 'Northwest Vista College to SeaWorld corridor; Kel-Lac Transit Center near Hwy 90W / Lackland.',
    active_notams: 'ALERT: Check KSKF (Kelly Field / Lackland AFB) military airspace & UAS restriction NOTAMs for 7183 Hwy 90W.',
    controlling_airport: 'KSKF',
    faa_region: 'ASW (Southwest)',
    wind_mph: 9,
    gust_mph: 13,
    kp_index: 2,
    notam_cleared: false,
    is_archived: false,
  },
];

const DEFAULT_SHOTS = [
  // ROUTE 100 (4)
  {
    id: 's-101',
    mission_id: 'via-100',
    shot_name: 'Hildebrand / Fredericksburg (Huisache Station)',
    location_address: 'Hildebrand Ave & Fredericksburg Rd, San Antonio, TX',
    airspace_class: 'C',
    grid_ceiling_ft: 300,
    planned_altitude_ft: 300,
    laanc_status: 'Pending Coord',
    laanc_ref_code: '',
    site_hazards: 'START ROUTE HERE. Overhead utilities along Fredericksburg Rd, Primo bus rapid transit lane.',
    active_notams: 'KSAT Class C Outer Shelf — Check KSAT active tower/obstruction NOTAMs.',
    controlling_airport: 'KSAT',
    notam_cleared: false,
    movement_type: 'Orbit',
    airframe: 'Mavic 4 Pro',
    stamp_type: 'ARCHIVE',
    custom_stamp: '',
    notes: 'START ROUTE FROM HERE — Check archive: do we have previous drone footage from Dec 25?',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-102',
    mission_id: 'via-100',
    shot_name: 'Centro Plaza',
    location_address: '909 W. Houston St, San Antonio, TX',
    airspace_class: 'D',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Pending Coord',
    laanc_ref_code: '',
    site_hazards: 'Busy downtown transit terminal, pedestrian crossings, surrounding mid-rise buildings.',
    active_notams: 'Check Downtown San Antonio crane NOTAMs & Alamodome/arena event TFRs.',
    controlling_airport: 'KSAT',
    notam_cleared: false,
    movement_type: 'POV / Ground',
    airframe: 'Osmo Pocket 3',
    stamp_type: 'POV',
    custom_stamp: '',
    notes: 'Capturing footage already',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-103',
    mission_id: 'via-100',
    shot_name: 'Medical Center Transit',
    location_address: '5330 Medical Dr, San Antonio, TX',
    airspace_class: 'G',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Not Needed',
    laanc_ref_code: '',
    site_hazards: 'CRITICAL: Watch for hospital MedEvac helicopter approach paths around South Texas Medical Center.',
    active_notams: 'ALERT: Multiple Hospital Helipads within 0.5 NM (University Hospital / Methodist) — monitor low-altitude LifeFlight traffic.',
    controlling_airport: 'KSAT',
    notam_cleared: false,
    movement_type: 'Reveal',
    airframe: 'Mavic 4 Pro',
    stamp_type: 'ARCHIVE',
    custom_stamp: '',
    notes: 'Check archive: do we have drone footage from previous shoot?',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-104',
    mission_id: 'via-100',
    shot_name: 'Ellis Alley Park & Ride',
    location_address: '212 Chestnut St, San Antonio, TX',
    airspace_class: 'D',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Pending Coord',
    laanc_ref_code: '',
    site_hazards: 'Near I-37 overpass and downtown east corridor; marked OK to skip.',
    active_notams: 'Check Alamodome event TFRs if flying near Chestnut St / I-37.',
    controlling_airport: 'KSAT',
    notam_cleared: false,
    movement_type: 'POV / Ground',
    airframe: 'Osmo Pocket 3',
    stamp_type: 'SKIP',
    custom_stamp: '',
    notes: 'OK to skip',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },

  // ROUTE 505 (6)
  {
    id: 's-501',
    mission_id: 'via-505',
    shot_name: 'West Ave & Basse (Small Taqueria)',
    location_address: '2431 Basse Rd, San Antonio, TX',
    airspace_class: 'C',
    grid_ceiling_ft: 200,
    planned_altitude_ft: 200,
    laanc_status: 'Pending Coord',
    laanc_ref_code: '',
    site_hazards: 'KSAT Class C surface area (200 ft grid ceiling); overhead lines along Basse Rd & West Ave.',
    active_notams: 'KSAT Class C Surface Grid (200 ft max ceiling) — Check KSAT Runway 13R/31L & 4/22 approach NOTAMs.',
    controlling_airport: 'KSAT',
    notam_cleared: false,
    movement_type: 'Orbit',
    airframe: 'Mavic 4 Pro',
    stamp_type: 'DRONE',
    custom_stamp: '',
    notes: 'DRONE SHOOT REQ — 2431 Basse Rd (small taqueria)',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-502',
    mission_id: 'via-505',
    shot_name: 'San Pedro & Basse',
    location_address: 'San Pedro Ave & Basse Rd, San Antonio, TX',
    airspace_class: 'C',
    grid_ceiling_ft: 200,
    planned_altitude_ft: 200,
    laanc_status: 'Pending Coord',
    laanc_ref_code: '',
    site_hazards: 'Heavy commercial intersection traffic on San Pedro Ave, SAT Class C approach corridor.',
    active_notams: 'KSAT Class C Surface Grid (200 ft max ceiling) — Active approach path.',
    controlling_airport: 'KSAT',
    notam_cleared: false,
    movement_type: 'POV / Ground',
    airframe: 'Osmo Pocket 3',
    stamp_type: 'POV',
    custom_stamp: '',
    notes: 'Active route corridor stop',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-503',
    mission_id: 'via-505',
    shot_name: 'Randolph Blvd Park & Ride',
    location_address: '9400 I-35 N, San Antonio, TX',
    airspace_class: 'C',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Pending Coord',
    laanc_ref_code: '',
    site_hazards: 'I-35 Frontage road traffic; ground POV only or use Sept archive footage.',
    active_notams: 'Check KSAT East & KRND (Randolph AFB) military training NOTAMs if launching drone.',
    controlling_airport: 'KSAT',
    notam_cleared: false,
    movement_type: 'POV / Ground',
    airframe: 'Osmo Pocket 3',
    stamp_type: 'ARCHIVE',
    custom_stamp: '',
    notes: 'Just capture POV — Check archive: use previous footage shot in Sept?',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-504',
    mission_id: 'via-505',
    shot_name: 'Crossroads Park & Ride',
    location_address: '151 Crossroads Blvd, San Antonio, TX',
    airspace_class: 'C',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Pending Coord',
    laanc_ref_code: '',
    site_hazards: 'I-10 & Loop 410 interchange ramps; check Dec 25 archive footage first.',
    active_notams: 'KSAT Class C 400 ft Grid — Check Loop 410 highway construction crane NOTAMs.',
    controlling_airport: 'KSAT',
    notam_cleared: false,
    movement_type: 'Reveal',
    airframe: 'Mavic 4 Pro',
    stamp_type: 'ARCHIVE',
    custom_stamp: '',
    notes: 'Check archive: use previous drone footage shot in Dec 25',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-505',
    mission_id: 'via-505',
    shot_name: 'Austin Hwy & Eisenhower',
    location_address: 'Austin Hwy & Eisenhower Rd, San Antonio, TX',
    airspace_class: 'C',
    grid_ceiling_ft: 300,
    planned_altitude_ft: 300,
    laanc_status: 'Pending Coord',
    laanc_ref_code: '',
    site_hazards: 'Commercial strip corridor; OK to pass if needed.',
    active_notams: 'KSAT Class C 300 ft Grid.',
    controlling_airport: 'KSAT',
    notam_cleared: false,
    movement_type: 'POV / Ground',
    airframe: 'Osmo Pocket 3',
    stamp_type: 'SKIP',
    custom_stamp: '',
    notes: 'OK to pass if needed',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-506',
    mission_id: 'via-505',
    shot_name: 'Broadway & Castano',
    location_address: 'Broadway & Castano Ave, San Antonio, TX',
    airspace_class: 'C',
    grid_ceiling_ft: 200,
    planned_altitude_ft: 200,
    laanc_status: 'Pending Coord',
    laanc_ref_code: '',
    site_hazards: 'Alamo Heights / Broadway tree canopy & utility lines; OK to pass if needed.',
    active_notams: 'KSAT Class C 200 ft Grid; proximity to Fort Sam Houston heliport corridor.',
    controlling_airport: 'KSAT',
    notam_cleared: false,
    movement_type: 'POV / Ground',
    airframe: 'Osmo Pocket 3',
    stamp_type: 'SKIP',
    custom_stamp: '',
    notes: 'OK to pass if needed',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },

  // ROUTE 44 (7)
  {
    id: 's-441',
    mission_id: 'via-44',
    shot_name: 'Centro Plaza (All Routes Hub)',
    location_address: '909 W. Houston St, San Antonio, TX',
    airspace_class: 'D',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Pending Coord',
    laanc_ref_code: '',
    site_hazards: 'Busy multi-route bus terminal, Viaduct bridge traffic, downtown RF interference.',
    active_notams: 'Check Downtown San Antonio crane NOTAMs, Santa Rosa Hospital helipad & event TFRs.',
    controlling_airport: 'KSAT',
    notam_cleared: false,
    movement_type: 'Top-Down',
    airframe: 'Mavic 4 Pro',
    stamp_type: 'DRONE',
    custom_stamp: '',
    notes: 'DRONE SHOOT REQ — 909 W. Houston St (drone footage for all routes that pass here; good to show busy intersections)',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-442',
    mission_id: 'via-44',
    shot_name: 'Pleasanton & Military Dr (HEB)',
    location_address: '735 SW Military Dr, San Antonio, TX',
    airspace_class: 'D',
    grid_ceiling_ft: 200,
    planned_altitude_ft: 200,
    laanc_status: 'Pending Coord',
    laanc_ref_code: '',
    site_hazards: 'Stinson (KSSF) & Kelly Field (KSKF) airspace proximity; busy HEB parking lot & SW Military traffic.',
    active_notams: 'ALERT: Dual proximity to KSSF (Stinson Municipal) & KSKF (Kelly Field) Class D — check active runway & military NOTAMs.',
    controlling_airport: 'KSSF',
    notam_cleared: false,
    movement_type: 'Orbit',
    airframe: 'Mavic 4 Pro',
    stamp_type: 'DRONE',
    custom_stamp: '',
    notes: 'DRONE SHOOT REQ — 735 SW Military (HEB address)',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-443',
    mission_id: 'via-44',
    shot_name: 'Texas A&M San Antonio',
    location_address: 'One University Way, San Antonio, TX',
    airspace_class: 'G',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Not Needed',
    laanc_ref_code: '',
    site_hazards: 'Campus dome tower, student pedestrian plazas, open south-side wind gusts.',
    active_notams: 'South of KSSF Class D boundary — verify KSSF pattern traffic & campus flight advisories.',
    controlling_airport: 'KSSF',
    notam_cleared: false,
    movement_type: 'Reveal',
    airframe: 'Mavic 4 Pro',
    stamp_type: 'DRONE',
    custom_stamp: '',
    notes: 'DRONE SHOOT REQ — One University Way',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-444',
    mission_id: 'via-44',
    shot_name: 'S. Flores & Nogalitos',
    location_address: 'S. Flores St & Nogalitos St, San Antonio, TX',
    airspace_class: 'G',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Not Needed',
    laanc_ref_code: '',
    site_hazards: 'Angled intersection with overhead streetcar/utility wires.',
    active_notams: 'No active surface grid restrictions.',
    controlling_airport: 'KSSF',
    notam_cleared: false,
    movement_type: 'POV / Ground',
    airframe: 'Osmo Pocket 3',
    stamp_type: 'POV',
    custom_stamp: '',
    notes: 'Active route stop',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-445',
    mission_id: 'via-44',
    shot_name: 'S. Flores & Pleasanton',
    location_address: 'S. Flores St & Pleasanton Rd, San Antonio, TX',
    airspace_class: 'D',
    grid_ceiling_ft: 300,
    planned_altitude_ft: 300,
    laanc_status: 'Pending Coord',
    laanc_ref_code: '',
    site_hazards: 'Fork intersection traffic along Pleasanton Rd corridor.',
    active_notams: 'Check KSSF (Stinson) northern Class D boundary.',
    controlling_airport: 'KSSF',
    notam_cleared: false,
    movement_type: 'POV / Ground',
    airframe: 'Osmo Pocket 3',
    stamp_type: 'POV',
    custom_stamp: '',
    notes: 'Active route stop',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-446',
    mission_id: 'via-44',
    shot_name: 'Moursund & Villaret',
    location_address: 'Moursund Blvd & Villaret Blvd, San Antonio, TX',
    airspace_class: 'D',
    grid_ceiling_ft: 300,
    planned_altitude_ft: 300,
    laanc_status: 'Pending Coord',
    laanc_ref_code: '',
    site_hazards: 'Stinson Municipal Airport Class D proximity; OK to pass if needed.',
    active_notams: 'Inside KSSF Class D surface area — LAANC required if launching drone.',
    controlling_airport: 'KSSF',
    notam_cleared: false,
    movement_type: 'POV / Ground',
    airframe: 'Osmo Pocket 3',
    stamp_type: 'SKIP',
    custom_stamp: '',
    notes: 'OK to pass if needed',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-447',
    mission_id: 'via-44',
    shot_name: 'Pleasanton & Emerald Ash',
    location_address: 'Pleasanton Rd & Emerald Ash, San Antonio, TX',
    airspace_class: 'D',
    grid_ceiling_ft: 300,
    planned_altitude_ft: 300,
    laanc_status: 'Pending Coord',
    laanc_ref_code: '',
    site_hazards: 'Residential corridor stop; OK to pass if needed.',
    active_notams: 'Inside KSSF Class D surface area.',
    controlling_airport: 'KSSF',
    notam_cleared: false,
    movement_type: 'POV / Ground',
    airframe: 'Osmo Pocket 3',
    stamp_type: 'SKIP',
    custom_stamp: '',
    notes: 'OK to pass if needed',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },

  // ROUTE 79 (6)
  {
    id: 's-791',
    mission_id: 'via-79',
    shot_name: 'Mira Vista & Culebra',
    location_address: '1226 Mira Vista, San Antonio, TX',
    airspace_class: 'G',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Not Needed',
    laanc_ref_code: '',
    site_hazards: 'Culebra Rd high-traffic arterial, power lines on corner, mature oak trees.',
    active_notams: 'Outside KSKF Class D surface ring — verify no temporary military overflight NOTAMs.',
    controlling_airport: 'KSKF',
    notam_cleared: false,
    movement_type: 'Orbit',
    airframe: 'Mavic 4 Pro',
    stamp_type: 'DRONE',
    custom_stamp: '',
    notes: 'DRONE SHOOT REQ — 1226 Mira Vista',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-792',
    mission_id: 'via-79',
    shot_name: 'Hortencia & Commerce',
    location_address: 'Hortencia Ave & W. Commerce St, San Antonio, TX',
    airspace_class: 'G',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Not Needed',
    laanc_ref_code: '',
    site_hazards: 'West Commerce utility poles and narrow sidewalk clearance.',
    active_notams: 'Check Westside / KSKF northern approach advisories.',
    controlling_airport: 'KSKF',
    notam_cleared: false,
    movement_type: 'POV / Ground',
    airframe: 'Osmo Pocket 3',
    stamp_type: 'POV',
    custom_stamp: '',
    notes: 'Active route stop',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-793',
    mission_id: 'via-79',
    shot_name: 'Frio & Martin',
    location_address: 'N. Frio St & W. Martin St, San Antonio, TX',
    airspace_class: 'G',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Not Needed',
    laanc_ref_code: '',
    site_hazards: 'Adjacent to Robert B. Green hospital campus and I-10 downtown elevated lanes.',
    active_notams: 'Watch downtown hospital helipad traffic (Santa Rosa / RBG).',
    controlling_airport: 'KSAT',
    notam_cleared: false,
    movement_type: 'POV / Ground',
    airframe: 'Osmo Pocket 3',
    stamp_type: 'POV',
    custom_stamp: '',
    notes: 'Active route stop',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-794',
    mission_id: 'via-79',
    shot_name: 'Pecan & Navarro',
    location_address: 'E. Pecan St & N. Navarro St, San Antonio, TX',
    airspace_class: 'G',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Not Needed',
    laanc_ref_code: '',
    site_hazards: 'Dense downtown buildings, urban canyon GPS multipath.',
    active_notams: 'Check Downtown San Antonio high-rise construction crane NOTAMs.',
    controlling_airport: 'KSAT',
    notam_cleared: false,
    movement_type: 'POV / Ground',
    airframe: 'Osmo Pocket 3',
    stamp_type: 'POV',
    custom_stamp: '',
    notes: 'Active route stop',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-795',
    mission_id: 'via-79',
    shot_name: 'Poplar & 24th Street',
    location_address: 'W. Poplar St & N. 24th St, San Antonio, TX',
    airspace_class: 'G',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Not Needed',
    laanc_ref_code: '',
    site_hazards: 'Neighborhood utility distribution lines; OK to pass if needed.',
    active_notams: 'None logged.',
    controlling_airport: 'KSAT',
    notam_cleared: false,
    movement_type: 'POV / Ground',
    airframe: 'Osmo Pocket 3',
    stamp_type: 'SKIP',
    custom_stamp: '',
    notes: 'OK to pass if needed',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-796',
    mission_id: 'via-79',
    shot_name: 'Ruiz & Zarzamora',
    location_address: 'Ruiz St & N. Zarzamora St, San Antonio, TX',
    airspace_class: 'G',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Not Needed',
    laanc_ref_code: '',
    site_hazards: 'Busy Zarzamora intersection; OK to pass if needed.',
    active_notams: 'None logged.',
    controlling_airport: 'KSAT',
    notam_cleared: false,
    movement_type: 'POV / Ground',
    airframe: 'Osmo Pocket 3',
    stamp_type: 'SKIP',
    custom_stamp: '',
    notes: 'OK to pass if needed',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },

  // ROUTE 64 (5)
  {
    id: 's-641',
    mission_id: 'via-64',
    shot_name: 'Northwest Vista College to SeaWorld',
    location_address: '3535 N. Ellison Dr, San Antonio, TX',
    airspace_class: 'G',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Not Needed',
    laanc_ref_code: '',
    site_hazards: 'Uncontrolled Class G; watch high-tension transmission lines toward Hwy 151 / SeaWorld.',
    active_notams: 'Class G uncontrolled — check temporary SeaWorld / Westover Hills crane or event NOTAMs.',
    controlling_airport: 'KSKF',
    notam_cleared: false,
    movement_type: 'Waypoint',
    airframe: 'Mavic 4 Pro',
    stamp_type: 'DRONE',
    custom_stamp: '',
    notes: 'DRONE SHOOT REQ — 3535 N. Ellison Dr (drone from NWC to SeaWorld if possible)',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-642',
    mission_id: 'via-64',
    shot_name: 'Kel-Lac Transit Center',
    location_address: '7183 Hwy 90W, San Antonio, TX',
    airspace_class: 'D',
    grid_ceiling_ft: 100,
    planned_altitude_ft: 100,
    laanc_status: 'Pending Coord',
    laanc_ref_code: '',
    site_hazards: 'ALERT: Immediately adjacent to Kelly Field (KSKF) / Lackland AFB Class D surface zone & Hwy 90 overpass.',
    active_notams: 'CRITICAL NOTAM CHECK: KSKF (Kelly Field / Lackland AFB) Class D Military Airspace & DOD National Security UAS Restriction boundary immediately south of Hwy 90W.',
    controlling_airport: 'KSKF',
    notam_cleared: false,
    movement_type: 'Orbit',
    airframe: 'Mavic 4 Pro',
    stamp_type: 'DRONE',
    custom_stamp: '',
    notes: 'DRONE SHOOT REQ — 7183 Hwy 90W',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-643',
    mission_id: 'via-64',
    shot_name: 'Potranco & 151',
    location_address: 'Potranco Rd & TX-151, San Antonio, TX',
    airspace_class: 'G',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Not Needed',
    laanc_ref_code: '',
    site_hazards: 'High-speed TX-151 highway overpass & commercial signage.',
    active_notams: 'Check Christchurch / Westover Hills Hospital helipad traffic near Hwy 151.',
    controlling_airport: 'KSKF',
    notam_cleared: false,
    movement_type: 'POV / Ground',
    airframe: 'Osmo Pocket 3',
    stamp_type: 'POV',
    custom_stamp: '',
    notes: 'Active route stop',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-644',
    mission_id: 'via-64',
    shot_name: 'Dolores & Main',
    location_address: 'Dolores & N. Main Ave, San Antonio, TX',
    airspace_class: 'D',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Pending Coord',
    laanc_ref_code: '',
    site_hazards: 'Downtown north transit corridor.',
    active_notams: 'Check Downtown San Antonio crane NOTAMs.',
    controlling_airport: 'KSAT',
    notam_cleared: false,
    movement_type: 'POV / Ground',
    airframe: 'Osmo Pocket 3',
    stamp_type: 'POV',
    custom_stamp: '',
    notes: 'Active route stop',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
  {
    id: 's-645',
    mission_id: 'via-64',
    shot_name: 'Alamo Ranch Parkway / Alamo Parkway',
    location_address: 'Alamo Ranch Pkwy & Alamo Pkwy, San Antonio, TX',
    airspace_class: 'G',
    grid_ceiling_ft: 400,
    planned_altitude_ft: 400,
    laanc_status: 'Not Needed',
    laanc_ref_code: '',
    site_hazards: 'Uncontrolled Class G retail corridor; nice to have but not mandatory.',
    active_notams: 'None logged.',
    controlling_airport: 'KSKF',
    notam_cleared: false,
    movement_type: 'POV / Ground',
    airframe: 'Osmo Pocket 3',
    stamp_type: 'SKIP',
    custom_stamp: '',
    notes: 'OK to pass — nice to have but not mandatory',
    is_captured: false,
    is_offloaded: false,
    is_deactivated: false,
  },
];

const DEFAULT_GEAR = [
  { id: 'g-1', item_name: 'DJI Mavic 4 Pro', category: 'Airframe', status: 'Charged' },
  { id: 'g-2', item_name: 'DJI RC 2 Controller', category: 'Controller', status: 'Charged' },
  { id: 'g-3', item_name: 'Mavic 4 Pro Battery #1', category: 'Battery', status: 'Charged' },
  { id: 'g-4', item_name: 'Mavic 4 Pro Battery #2', category: 'Battery', status: 'Charged' },
  { id: 'g-5', item_name: 'Mavic 4 Pro Battery #3', category: 'Battery', status: 'NEEDS CHARGING' },
  { id: 'g-6', item_name: 'Mavic 4 Pro ND Filter Set (8/16/32/64)', category: 'Optics', status: 'Packed' },
  { id: 'g-7', item_name: 'DJI Neo 2', category: 'Airframe', status: 'Charged' },
  { id: 'g-8', item_name: 'DJI O4 Transceiver', category: 'Controller', status: 'Charged' },
  { id: 'g-9', item_name: 'DJI Osmo Pocket 3', category: 'Airframe', status: 'Charged' },
  { id: 'g-10', item_name: 'DJI Charger Box', category: 'Power', status: 'Packed' },
  { id: 'g-11', item_name: 'Anker Power Bank', category: 'Power', status: 'Charged' },
  { id: 'g-12', item_name: 'SD Cards', category: 'Media', status: 'Packed' },
  { id: 'g-13', item_name: 'Part 107 License', category: 'Compliance', status: 'Packed' },
  { id: 'g-14', item_name: 'High-Vis Safety Vest', category: 'Safety', status: 'Packed' },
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

// PERMANENT MASTER STORAGE KEY
const MASTER_STORAGE_KEY = 'rich_life_hq_drone_deck_master';

function inferLegacyStampType(shot) {
  if (shot.stamp_type) return shot.stamp_type;
  const text = `${shot.notes || ''} ${shot.movement_type || ''} ${shot.shot_name || ''}`.toLowerCase();
  if (text.includes('skip') || text.includes('ok to pass') || text.includes('not mandatory')) {
    return 'SKIP';
  }
  if (text.includes('previous') || text.includes('archive') || text.includes('dec 25') || text.includes('sept')) {
    return 'ARCHIVE';
  }
  if (
    text.includes('drone footage') ||
    text.includes('909 w. houston') ||
    text.includes('2431 basse') ||
    text.includes('735 sw military') ||
    text.includes('one university') ||
    text.includes('1226 mira vista') ||
    text.includes('3535 n. ellison') ||
    text.includes('7183 hwy 90') ||
    text.includes('drone shoot req')
  ) {
    return 'DRONE';
  }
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
  const loadedShotsArr = Array.isArray(payload.shots) ? payload.shots : DEFAULT_SHOTS;
  const loadedShotIds = new Set(loadedShotsArr.map((s) => s?.id));

  // Restore any missing default VIA stops as grayed-out (deactivated) unless explicitly deleted via 'X'
  const missingDefaultShots = DEFAULT_SHOTS
    .filter((d) => !loadedShotIds.has(d.id) && !deletedShotSet.has(d.id) && !deletedMissionSet.has(d.mission_id))
    .map((d) => ({ ...d, is_deactivated: true }));

  const rawShots = [...loadedShotsArr, ...missingDefaultShots];
  const rawGear = Array.isArray(payload.gear) ? payload.gear : DEFAULT_GEAR;

  const cleanMissions = rawMissions
    .filter((m) => m && m.id && !deletedMissionSet.has(m.id))
    .map((m) => {
      const def = DEFAULT_MISSIONS.find((d) => d.id === m.id);
      const cls = m.airspace_class || def?.airspace_class || 'G';
      const ceil = m.grid_ceiling_ft ?? def?.grid_ceiling_ft ?? 400;
      const smartDefault = deriveSmartLaancStatus(cls, ceil);
      return {
        ...(def || {}),
        ...m,
        airspace_class: cls,
        grid_ceiling_ft: ceil,
        planned_altitude_ft: m.user_modified_alt ? m.planned_altitude_ft : ceil,
        active_notams: m.active_notams ?? def?.active_notams ?? '',
        controlling_airport: m.controlling_airport || def?.controlling_airport || 'KSAT',
        faa_region: m.faa_region || getFaaRegionFromState('', m.location_address || 'TX'),
        is_archived: Boolean(m.is_archived),
        laanc_status:
          m.laanc_status && m.laanc_status !== 'UNCONFIRMED'
            ? m.laanc_status
            : smartDefault,
      };
    });

  const cleanShots = rawShots
    .filter((s) => s && s.id && !deletedShotSet.has(s.id) && !deletedMissionSet.has(s.mission_id))
    .map((s) => {
      const def = DEFAULT_SHOTS.find((d) => d.id === s.id);
      const cls = s.airspace_class || def?.airspace_class || 'G';
      const ceil = s.grid_ceiling_ft ?? def?.grid_ceiling_ft ?? 400;
      const smartDefault = deriveSmartLaancStatus(cls, ceil);
      const stampType = inferLegacyStampType({ ...(def || {}), ...s });
      return {
        ...(def || {}),
        ...s,
        airspace_class: cls,
        grid_ceiling_ft: ceil,
        planned_altitude_ft: s.user_modified_alt ? s.planned_altitude_ft : ceil,
        stamp_type: stampType,
        custom_stamp: s.custom_stamp || '',
        active_notams: s.active_notams ?? def?.active_notams ?? '',
        controlling_airport: s.controlling_airport || def?.controlling_airport || 'KSAT',
        is_deactivated: Boolean(s.is_deactivated),
        laanc_status:
          s.laanc_status && s.laanc_status !== 'UNCONFIRMED'
            ? s.laanc_status
            : smartDefault,
      };
    });

  const cleanGear = rawGear.filter(
    (g) => g && g.item_name && !g.item_name.toLowerCase().includes('samsung t9')
  );

  return {
    initialized: true,
    missions: cleanMissions,
    shots: cleanShots,
    gear: cleanGear.length > 0 ? cleanGear : DEFAULT_GEAR,
    customStamps,
    deletedMissionIds,
    deletedShotIds,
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

  // Home Landing Menu & Archive Tab State
  const [selectedMissionId, setSelectedMissionId] = useState(null);
  const [selectedStopId, setSelectedStopId] = useState(null);
  const [missionMenuTab, setMissionMenuTab] = useState('active');
  const [syncStatus, setSyncStatus] = useState('READY // AUTO-SAVED');
  const [cloudRowId, setCloudRowId] = useState(null);

  // Pre-Flight Safety & Calibration Checklist Modal State
  const [showPreFlightModal, setShowPreFlightModal] = useState(false);
  const [preFlightChecks, setPreFlightChecks] = useState(DEFAULT_PREFLIGHT_CHECKS);

  // FAA ArcGIS Live Airspace & NOTAM/TFR Lookup State
  const [faaLookupStatus, setFaaLookupStatus] = useState('');
  const [faaLookupLoading, setFaaLookupLoading] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState('');

  // Dynamic Region, Airport, Shoot-Local Clock & Weather Telemetry State
  const [weatherLocation, setWeatherLocation] = useState(DEFAULT_WEATHER_LOCATION);
  const [weatherCityInput, setWeatherCityInput] = useState('San Antonio, TX');
  const [weatherSyncStatus, setWeatherSyncStatus] = useState('LIVE SATX (KSAT • FAA ASW) + NOAA');
  const [liveLocalTime, setLiveLocalTime] = useState('Live CST');
  const [liveTempF, setLiveTempF] = useState(72);
  const [liveCloudCover, setLiveCloudCover] = useState(18);
  const [livePrecipProb, setLivePrecipProb] = useState(0);

  // UI Toggles & Custom Gear Input State
  const [hideGearList, setHideGearList] = useState(false);
  const [newGearName, setNewGearName] = useState('');
  const [newGearCategory, setNewGearCategory] = useState('Battery');

  // New Reusable Custom Stamp Creator State
  const [showStampCreator, setShowStampCreator] = useState(false);
  const [newStampLabelInput, setNewStampLabelInput] = useState('');
  const [newStampColorKey, setNewStampColorKey] = useState('emerald');

  // Inline Stop Quick-Edit State
  const [editingShotId, setEditingShotId] = useState(null);
  const [editShotDraft, setEditShotDraft] = useState({
    shot_name: '',
    location_address: '',
    airframe: 'Mavic 4 Pro',
    movement_type: 'Orbit',
    stamp_type: 'DRONE',
    custom_stamp: '',
    notes: '',
  });

  // Camera & Exposure Calculator State (24, 30, 48, 60 FPS)
  const [fps, setFps] = useState(24);
  const [lighting, setLighting] = useState('Sunny');
  const [viewMode, setViewMode] = useState('route');
  const [shotFilter, setShotFilter] = useState('ALL');

  // Quick Add Shot State
  const [newShotName, setNewShotName] = useState('');
  const [newShotAddress, setNewShotAddress] = useState('');
  const [newShotMove, setNewShotMove] = useState('Orbit');
  const [newShotAirframe, setNewShotAirframe] = useState('Mavic 4 Pro');
  const [newShotStampType, setNewShotStampType] = useState('DRONE');
  const [newShotCustomStamp, setNewShotCustomStamp] = useState('');
  const [newShotNotes, setNewShotNotes] = useState('');

  // Quick Add Mission Form State
  const [showNewMission, setShowNewMission] = useState(false);
  const [newMissionTitle, setNewMissionTitle] = useState('');
  const [newMissionClient, setNewMissionClient] = useState('');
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
      { id: 'CUSTOM', label: '🏷️ ONE-OFF CUSTOM TEXT...', style: STAMP_COLOR_STYLES.emerald },
      BASE_STAMP_PRESETS[6],
    ];
  }, [customStamps]);

  async function supabaseRequest(path, options = {}) {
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
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      return res.json();
    }
    return null;
  }

  // Fetch Real-Time Shoot-Local Clock, Temp, Clouds, Precip, Wind, Gusts & NOAA KP
  async function fetchLiveWeatherAndKp(targetLoc = weatherLocation) {
    const locName = targetLoc?.name || 'San Antonio, TX';
    const lat = targetLoc?.lat ?? 29.4241;
    const lon = targetLoc?.lon ?? -98.4936;
    const faaReg = targetLoc?.faaRegion || getFaaRegionFromState('', locName);
    const aptCode = targetLoc?.airportCode || 'KSAT';

    try {
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}¤t=temperature_2m,cloud_cover,wind_speed_10m,wind_gusts_10m&hourly=precipitation_probability&forecast_days=1&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto`;
      const weatherPromise = fetch(weatherUrl).then((r) => (r.ok ? r.json() : null)).catch(() => null);

      const kpPromise = fetch(
        'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json'
      )
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);

      const [weatherData, kpData] = await Promise.all([weatherPromise, kpPromise]);

      let fetchedWind = null;
      let fetchedGust = null;
      let fetchedKp = null;

      if (weatherData && weatherData.current) {
        fetchedWind = Math.round(Number(weatherData.current.wind_speed_10m || 0));
        fetchedGust = Math.round(Number(weatherData.current.wind_gusts_10m || 0));
        const temp = Math.round(Number(weatherData.current.temperature_2m || 0));
        const clouds = Math.round(Number(weatherData.current.cloud_cover || 0));

        let precip = 0;
        if (Array.isArray(weatherData.hourly?.precipitation_probability)) {
          const hr = new Date().getHours();
          precip = Math.round(Number(weatherData.hourly.precipitation_probability[hr] || 0));
        }

        setLiveTempF(temp);
        setLiveCloudCover(clouds);
        setLivePrecipProb(precip);

        if (clouds >= 75) {
          setLighting('Overcast');
        } else if (clouds >= 30) {
          setLighting('Partly Cloudy');
        } else {
          setLighting('Sunny');
        }
      }

      const tz = weatherData?.timezone || 'America/Chicago';
      try {
        const timeStr = new Date().toLocaleTimeString('en-US', {
          timeZone: tz,
          hour: '2-digit',
          minute: '2-digit',
        });
        const tzAbbr = new Date()
          .toLocaleTimeString('en-US', { timeZone: tz, timeZoneName: 'short' })
          .split(' ')
          .pop();
        setLiveLocalTime(`${timeStr} ${tzAbbr || ''}`.trim());
      } catch (e) {
        setLiveLocalTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      }

      if (Array.isArray(kpData) && kpData.length > 1) {
        const lastRow = kpData[kpData.length - 1];
        const parsedKp = Math.round(parseFloat(lastRow[1]));
        if (!Number.isNaN(parsedKp)) {
          fetchedKp = parsedKp;
        }
      }

      setMissions((prev) =>
        prev.map((m) => ({
          ...m,
          wind_mph: fetchedWind !== null ? fetchedWind : m.wind_mph,
          gust_mph: fetchedGust !== null ? fetchedGust : m.gust_mph,
          kp_index: fetchedKp !== null ? fetchedKp : m.kp_index,
        }))
      );

      const shortCity = locName.toLowerCase().includes('san antonio')
        ? 'SATX'
        : locName.split(',')[0].toUpperCase();
      const shortRegion = faaReg.split(' ')[0];
      setWeatherSyncStatus(`LIVE ${shortCity} (${aptCode} • FAA ${shortRegion}) + NOAA`);
    } catch (err) {
      setWeatherSyncStatus('LIVE TELEMETRY READY');
    }
  }

  // Geocode Any Address or Coordinates -> Identify City, State, FAA Region, Airport & Sync Weather
  async function syncRegionAndWeatherFromAddress(rawAddress, missionIdToUpdate = null) {
    const clean = String(rawAddress || '').trim();
    if (!clean) return;

    if (
      clean.toLowerCase() === 'satx' ||
      (clean.toLowerCase().includes('san antonio') && !/\d/.test(clean))
    ) {
      setWeatherLocation(DEFAULT_WEATHER_LOCATION);
      setWeatherCityInput('San Antonio, TX • FAA: ASW (Southwest)');
      fetchLiveWeatherAndKp(DEFAULT_WEATHER_LOCATION);
      return;
    }

    try {
      let lat = null;
      let lon = null;
      let formattedCityState = clean;
      let detectedState = '';

      const coordMatch = clean.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
      if (coordMatch) {
        lat = parseFloat(coordMatch[1]);
        lon = parseFloat(coordMatch[2]);
        const revUrl = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/reverseGeocode?location=${lon},${lat}&f=json`;
        const revRes = await fetch(revUrl).then((r) => (r.ok ? r.json() : null)).catch(() => null);
        if (revRes?.address) {
          const city = revRes.address.City || revRes.address.Subregion || '';
          detectedState = revRes.address.RegionAbbr || revRes.address.Region || '';
          formattedCityState = city && detectedState ? `${city}, ${detectedState}` : clean;
        }
      } else {
        const geoUrl = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=${encodeURIComponent(
          clean
        )}&outFields=City,Region,RegionAbbr&maxLocations=1&f=json`;
        const geoRes = await fetch(geoUrl).then((r) => (r.ok ? r.json() : null));
        if (geoRes?.candidates?.length > 0) {
          const cand = geoRes.candidates[0];
          lat = cand.location.y;
          lon = cand.location.x;
          const city = cand.attributes?.City || '';
          detectedState = cand.attributes?.RegionAbbr || cand.attributes?.Region || '';
          formattedCityState =
            city && detectedState ? `${city}, ${detectedState}` : cand.address || clean;
        }
      }

      if (lat === null || lon === null) return;

      let detectedAirport = 'KSAT';
      const uasfmUrl = `https://services6.arcgis.com/ssFJjBXIUyZDrSYZ/arcgis/rest/services/FAA_UAS_FacilityMap_Data/FeatureServer/0/query?geometry=${lon},${lat}&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=APT1_FAAID,APT1_ICAO&returnGeometry=false&f=json`;
      const uasfmData = await fetch(uasfmUrl).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (uasfmData?.features?.length > 0) {
        const attr = uasfmData.features[0].attributes || {};
        const faaId = attr.APT1_ICAO || attr.APT1_FAAID || '';
        if (faaId) {
          detectedAirport = faaId.length === 3 ? `K${faaId}` : faaId;
        }
      } else if (!formattedCityState.toLowerCase().includes('san antonio')) {
        detectedAirport = 'LOCAL';
      }

      const faaRegion = getFaaRegionFromState(detectedState, formattedCityState);
      const newLoc = {
        name: formattedCityState,
        lat,
        lon,
        faaRegion,
        airportCode: detectedAirport,
      };

      setWeatherLocation(newLoc);
      setWeatherCityInput(`${formattedCityState} • FAA: ${faaRegion}`);
      fetchLiveWeatherAndKp(newLoc);

      const targetId = missionIdToUpdate || selectedMissionId;
      if (targetId) {
        setMissions((prev) =>
          prev.map((m) =>
            m.id === targetId
              ? {
                  ...m,
                  faa_region: faaRegion,
                  controlling_airport:
                    detectedAirport !== 'LOCAL' ? detectedAirport : m.controlling_airport,
                }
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
    setWeatherCityInput('San Antonio, TX • FAA: ASW (Southwest)');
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
        }
      }
    } catch (e) {}

    async function loadFromCloud() {
      if (!hasSupabaseConfig) return;
      try {
        const rows = await supabaseRequest(
          `/rest/v1/tasks?select=id,title,category&category=eq.__DRONE_DECK_STATE__&limit=1`
        );
        if (rows && rows.length > 0) {
          setCloudRowId(rows[0].id);
          const cloudPayload = JSON.parse(rows[0].title);
          const cleanCloud = sanitizeSavedState(cloudPayload);
          if (cleanCloud) {
            setMissions(cleanCloud.missions);
            setShots(cleanCloud.shots);
            setGear(cleanCloud.gear);
            setCustomStamps(cleanCloud.customStamps || []);
            setDeletedMissionIds(cleanCloud.deletedMissionIds);
            setDeletedShotIds(cleanCloud.deletedShotIds);
            try {
              localStorage.setItem(MASTER_STORAGE_KEY, JSON.stringify(cleanCloud));
            } catch (e) {}
          }
          setSyncStatus('LIVE SUPABASE SYNC');
        } else if (localLoaded) {
          setSyncStatus('LIVE SUPABASE READY');
        }
      } catch (e) {
        setSyncStatus('LOCAL + AUTO-SYNC');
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

  async function persistAll(
    nextMissions,
    nextShots,
    nextGear,
    nextDeletedMissions = deletedMissionIds,
    nextDeletedShots = deletedShotIds,
    nextCustomStamps = customStamps
  ) {
    const payload = {
      initialized: true,
      missions: nextMissions,
      shots: nextShots,
      gear: nextGear,
      customStamps: nextCustomStamps,
      deletedMissionIds: nextDeletedMissions,
      deletedShotIds: nextDeletedShots,
      updatedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(MASTER_STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {}

    if (!hasSupabaseConfig) return;
    try {
      setSyncStatus('SAVING...');
      if (cloudRowId) {
        await supabaseRequest(`/rest/v1/tasks?id=eq.${cloudRowId}`, {
          method: 'PATCH',
          body: JSON.stringify({ title: JSON.stringify(payload) }),
        });
      } else {
        const existing = await supabaseRequest(
          `/rest/v1/tasks?select=id&category=eq.__DRONE_DECK_STATE__&limit=1`
        );
        if (existing && existing.length > 0) {
          setCloudRowId(existing[0].id);
          await supabaseRequest(`/rest/v1/tasks?id=eq.${existing[0].id}`, {
            method: 'PATCH',
            body: JSON.stringify({ title: JSON.stringify(payload) }),
          });
        } else {
          const created = await supabaseRequest('/rest/v1/tasks', {
            method: 'POST',
            body: JSON.stringify([
              {
                title: JSON.stringify(payload),
                category: '__DRONE_DECK_STATE__',
                priority: 'EASY WIN',
                entry_type: 'list',
                status: 'completed',
              },
            ]),
          });
          if (created && created[0]?.id) {
            setCloudRowId(created[0].id);
          }
        }
      }
      setSyncStatus('LIVE SUPABASE SYNC');
    } catch (e) {
      setSyncStatus('SAVED LOCALLY');
    }
  }

  const q1Target = useMemo(() => {
    if (selectedStop) {
      const cls = selectedStop.airspace_class || activeMission?.airspace_class || 'G';
      const ceil = selectedStop.grid_ceiling_ft ?? activeMission?.grid_ceiling_ft ?? 400;
      const planned = selectedStop.user_modified_alt
        ? selectedStop.planned_altitude_ft ?? ceil
        : ceil;
      return {
        isStop: true,
        label: selectedStop.shot_name,
        airspace_class: cls,
        laanc_status: selectedStop.laanc_status || deriveSmartLaancStatus(cls, ceil),
        grid_ceiling_ft: ceil,
        planned_altitude_ft: planned,
        location_address:
          selectedStop.location_address || activeMission?.location_address || '',
        laanc_ref_code: selectedStop.laanc_ref_code ?? activeMission?.laanc_ref_code ?? '',
        site_hazards: selectedStop.site_hazards ?? activeMission?.site_hazards ?? '',
        active_notams: selectedStop.active_notams ?? activeMission?.active_notams ?? '',
        controlling_airport:
          selectedStop.controlling_airport || activeMission?.controlling_airport || 'KSAT',
        notam_cleared: Boolean(selectedStop.notam_cleared ?? activeMission?.notam_cleared),
      };
    }
    const cls = activeMission?.airspace_class || 'G';
    const ceil = activeMission?.grid_ceiling_ft ?? 400;
    const planned = activeMission?.user_modified_alt
      ? activeMission?.planned_altitude_ft ?? ceil
      : ceil;
    return {
      isStop: false,
      label: activeMission ? `${activeMission.title} (Shoot Anchor)` : 'Shoot Anchor',
      airspace_class: cls,
      laanc_status: activeMission?.laanc_status || deriveSmartLaancStatus(cls, ceil),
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
    if (field === 'laanc_status') {
      extra.user_modified_laanc = true;
    } else if (field === 'airspace_class') {
      extra.laanc_status = deriveSmartLaancStatus(value, q1Target.grid_ceiling_ft);
      extra.user_modified_laanc = false;
    } else if (field === 'grid_ceiling_ft') {
      extra.laanc_status = deriveSmartLaancStatus(q1Target.airspace_class, value);
      extra.user_modified_laanc = false;
      extra.planned_altitude_ft = value;
      extra.user_modified_alt = false;
    } else if (field === 'planned_altitude_ft') {
      extra.user_modified_alt = true;
    }

    if (selectedStop) {
      updateShotField(selectedStop.id, { [field]: value, ...extra });
    } else {
      updateMissionField(field, value, extra);
    }
  }

  function updateMissionField(field, value, extra = {}) {
    if (!activeMission) return;
    const nextMissions = missions.map((m) =>
      m.id === activeMission.id ? { ...m, [field]: value, ...extra } : m
    );
    setMissions(nextMissions);
    persistAll(nextMissions, shots, gear);
  }

  function updateShotField(shotId, updates) {
    const nextShots = shots.map((s) => (s.id === shotId ? { ...s, ...updates } : s));
    setShots(nextShots);
    persistAll(missions, nextShots, gear);
  }

  function toggleArchiveMission(missionId, e) {
    if (e) e.stopPropagation();
    const target = missions.find((m) => m.id === missionId);
    if (!target) return;
    const nextArchivedState = !target.is_archived;
    const nextMissions = missions.map((m) =>
      m.id === missionId ? { ...m, is_archived: nextArchivedState } : m
    );
    setMissions(nextMissions);
    if (selectedMissionId === missionId && nextArchivedState) {
      setSelectedMissionId(null);
    }
    persistAll(nextMissions, shots, gear);
  }

  function handleCreateCustomStamp(e) {
    e.preventDefault();
    const cleanLabel = newStampLabelInput.trim();
    if (!cleanLabel) return;
    const newId = `STAMP_${Date.now()}`;
    const newStampObj = {
      id: newId,
      label: cleanLabel.startsWith('🏷️') ? cleanLabel : `🏷️ ${cleanLabel.toUpperCase()}`,
      colorKey: newStampColorKey,
    };
    const nextStamps = [...customStamps, newStampObj];
    setCustomStamps(nextStamps);
    setNewShotStampType(newId);
    setNewStampLabelInput('');
    setShowStampCreator(false);
    persistAll(missions, shots, gear, deletedMissionIds, deletedShotIds, nextStamps);
  }

  function handleDeleteCustomStamp(stampId) {
    const nextStamps = customStamps.filter((cs) => cs.id !== stampId);
    setCustomStamps(nextStamps);
    if (newShotStampType === stampId) setNewShotStampType('DRONE');
    if (shotFilter === stampId) setShotFilter('ALL');
    persistAll(missions, shots, gear, deletedMissionIds, deletedShotIds, nextStamps);
  }

  async function queryOfficialFaaGridAndNotams(overrideAddress = null, overrideMissionId = null) {
    const rawAddr = (overrideAddress || q1Target.location_address || q1Target.label || '').trim();
    if (!rawAddr) {
      setFaaLookupStatus('⚠️ Enter a street address, intersection, or coordinates first.');
      return;
    }
    setFaaLookupLoading(true);
    setFaaLookupStatus('📡 Geocoding & querying official FAA ArcGIS UASFM + Special Use Airspace...');

    try {
      let searchAddr = rawAddr.split('/')[0].replace(/\(.*?\)/g, '').trim();
      const regionSuffix = weatherLocation?.name || 'San Antonio, TX';
      if (
        !searchAddr.includes(',') &&
        !/^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?$/.test(searchAddr)
      ) {
        searchAddr = `${searchAddr}, ${regionSuffix}`;
      }

      let lat = null;
      let lon = null;
      let detectedCityState = '';
      let detectedStateAbbr = '';

      const coordMatch = searchAddr.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
      if (coordMatch) {
        lat = parseFloat(coordMatch[1]);
        lon = parseFloat(coordMatch[2]);
        const revUrl = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/reverseGeocode?location=${lon},${lat}&f=json`;
        const revRes = await fetch(revUrl).then((r) => (r.ok ? r.json() : null)).catch(() => null);
        if (revRes?.address) {
          const city = revRes.address.City || revRes.address.Subregion || '';
          detectedStateAbbr = revRes.address.RegionAbbr || revRes.address.Region || '';
          detectedCityState = city && detectedStateAbbr ? `${city}, ${detectedStateAbbr}` : searchAddr;
        }
      } else {
        const arcGeoUrl = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=${encodeURIComponent(
          searchAddr
        )}&outFields=City,Region,RegionAbbr&maxLocations=1&f=json`;
        const geoRes = await fetch(arcGeoUrl).then((r) => (r.ok ? r.json() : null));
        if (geoRes?.candidates?.length > 0) {
          const cand = geoRes.candidates[0];
          lat = cand.location.y;
          lon = cand.location.x;
          const city = cand.attributes?.City || '';
          detectedStateAbbr = cand.attributes?.RegionAbbr || cand.attributes?.Region || '';
          detectedCityState =
            city && detectedStateAbbr ? `${city}, ${detectedStateAbbr}` : cand.address || searchAddr;
        }
      }

      if (lat === null || lon === null) {
        setFaaLookupStatus('⚠️ Could not geocode address. Try adding City, State or lat,lon.');
        setFaaLookupLoading(false);
        return;
      }

      const uasfmUrl = `https://services6.arcgis.com/ssFJjBXIUyZDrSYZ/arcgis/rest/services/FAA_UAS_FacilityMap_Data/FeatureServer/0/query?geometry=${lon},${lat}&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json`;
      const classAirspaceUrl = `https://services6.arcgis.com/ssFJjBXIUyZDrSYZ/arcgis/rest/services/Class_Airspace/FeatureServer/0/query?geometry=${lon},${lat}&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=CLASS,IDENT,NAME,LOWER_VAL,UPPER_VAL&returnGeometry=false&f=json`;
      const dodSuaUrl = `https://services6.arcgis.com/ssFJjBXIUyZDrSYZ/arcgis/rest/services/DoD_Mar_13/FeatureServer/0/query?geometry=${lon},${lat}&geometryType=esriGeometryPoint&inSR=4326&distance=3000&units=esriSRUnit_Meter&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json`;

      const [uasfmData, classData, dodData] = await Promise.all([
        fetch(uasfmUrl).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(classAirspaceUrl).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(dodSuaUrl).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);

      let detectedCeiling = 400;
      let detectedAirport = q1Target.controlling_airport || 'KSAT';
      let detectedClass = 'G';
      const notamAlerts = [];

      if (uasfmData?.features?.length > 0) {
        const attr = uasfmData.features[0].attributes || {};
        if (attr.CEILING !== undefined && attr.CEILING !== null) {
          detectedCeiling = Number(attr.CEILING);
        }
        const faaId = attr.APT1_FAAID || attr.APT1_ICAO || '';
        if (faaId) {
          detectedAirport = faaId.length === 3 ? `K${faaId}` : faaId;
        }
        if (attr.APT1_NAME) {
          notamAlerts.push(
            `FAA UASFM Grid: ${attr.APT1_NAME} (${detectedAirport}) — Max LAANC Ceiling: ${detectedCeiling} ft AGL.`
          );
        }
      } else {
        notamAlerts.push(
          `Outside FAA controlled LAANC grid (400 ft Part 107 ceiling).`
        );
      }

      if (classData?.features?.length > 0) {
        const surfaceFeature =
          classData.features.find(
            (f) => Number(f.attributes?.LOWER_VAL ?? 9999) === 0
          ) || classData.features[0];
        const cAttr = surfaceFeature.attributes || {};
        if (cAttr.CLASS) {
          detectedClass = String(cAttr.CLASS).toUpperCase().trim();
        }
        if (cAttr.NAME) {
          notamAlerts.push(
            `Airspace Boundary: ${cAttr.NAME} (Class ${detectedClass}, Floor: ${cAttr.LOWER_VAL ?? 0} ft).`
          );
        }
      }

      if (dodData?.features?.length > 0) {
        const dodNames = dodData.features
          .map((f) => f.attributes?.NAME || f.attributes?.FACILITY || 'Military / DOD Facility')
          .join(', ');
        notamAlerts.push(
          `⚠️ DOD / NATIONAL SECURITY UAS RESTRICTION WITHIN 3KM: ${dodNames} — Check active NOTAMs & TFRs!`
        );
      }

      const faaRegion = getFaaRegionFromState(detectedStateAbbr, detectedCityState || searchAddr);
      notamAlerts.unshift(`FAA Region: ${faaRegion}`);

      const smartLaanc = deriveSmartLaancStatus(detectedClass, detectedCeiling);
      const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const combinedNotamNote = `[FAA Grid Scan ${timestamp} @ ${lat.toFixed(4)}, ${lon.toFixed(4)}] ${notamAlerts.join(' | ')}`;

      const nextWeatherLoc = {
        name: detectedCityState || searchAddr,
        lat,
        lon,
        faaRegion,
        airportCode: detectedAirport,
      };
      setWeatherLocation(nextWeatherLoc);
      setWeatherCityInput(`${nextWeatherLoc.name} • FAA: ${faaRegion}`);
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

      setFaaLookupStatus(
        `✅ Official FAA Data: ${faaRegion} • Airport: ${detectedAirport} • Class ${detectedClass} • ${detectedCeiling} ft Ceiling`
      );
    } catch (err) {
      setFaaLookupStatus('⚠️ FAA ArcGIS query timed out — use the one-click Aloft / FAA NOTAM buttons below.');
    } finally {
      setFaaLookupLoading(false);
    }
  }

  function handleOpenAloft() {
    const addr = q1Target.location_address || q1Target.label || weatherLocation.name;
    try {
      navigator.clipboard.writeText(addr);
      setCopiedNotice(`📋 Copied "${addr}" — Paste (Ctrl+V) in Aloft!`);
      setTimeout(() => setCopiedNotice(''), 5000);
    } catch (e) {}
    window.open(PERSONAL_ALOFT_URL, '_blank', 'noopener,noreferrer');
  }

  function handleOpenFaaNotamSearch() {
    const icao = q1Target.controlling_airport || weatherLocation.airportCode || 'KSAT';
    try {
      navigator.clipboard.writeText(icao);
      setCopiedNotice(`📋 Copied "${icao}" — Paste into FAA NOTAM Search location box!`);
      setTimeout(() => setCopiedNotice(''), 5000);
    } catch (e) {}
    window.open('https://notams.aim.faa.gov/notamSearch/nsapp.html#/', '_blank', 'noopener,noreferrer');
  }

  function handleOpenSatelliteRecon() {
    const addr = q1Target.location_address || q1Target.label || weatherLocation.name;
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      addr
    )}&basemap=satellite`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function startEditingShot(shot) {
    setEditingShotId(shot.id);
    setEditShotDraft({
      shot_name: shot.shot_name || '',
      location_address: shot.location_address || '',
      airframe: shot.airframe || 'Mavic 4 Pro',
      movement_type: shot.movement_type || 'Orbit',
      stamp_type: getShotCategory(shot),
      custom_stamp: shot.custom_stamp || '',
      notes: shot.notes || '',
    });
  }

  function saveEditedShot(shotId) {
    updateShotField(shotId, {
      shot_name: editShotDraft.shot_name.trim() || 'Untitled Stop',
      location_address: editShotDraft.location_address.trim(),
      airframe: editShotDraft.airframe,
      movement_type: editShotDraft.movement_type,
      stamp_type: editShotDraft.stamp_type,
      custom_stamp:
        editShotDraft.stamp_type === 'CUSTOM' ? editShotDraft.custom_stamp.trim() : '',
      notes: editShotDraft.notes.trim(),
    });
    setEditingShotId(null);
  }

  function toggleAllGroundShots() {
    const targetScope =
      viewMode === 'all'
        ? shots
        : shots.filter((s) => activeMission && s.mission_id === activeMission.id);
    const groundInScope = targetScope.filter(
      (s) =>
        s.movement_type === 'POV / Ground' ||
        s.airframe === 'Osmo Pocket 3' ||
        getShotCategory(s) === 'POV' ||
        getShotCategory(s) === 'SKIP'
    );
    const allCurrentlyDeactivated =
      groundInScope.length > 0 && groundInScope.every((s) => s.is_deactivated);
    const targetIds = new Set(groundInScope.map((s) => s.id));

    const nextShots = shots.map((s) =>
      targetIds.has(s.id) ? { ...s, is_deactivated: !allCurrentlyDeactivated } : s
    );
    setShots(nextShots);
    persistAll(missions, nextShots, gear);
  }

  function handleSelectStop(shot) {
    setSelectedStopId(shot.id);
    setFaaLookupStatus('');
    if (shot.mission_id && shot.mission_id !== selectedMissionId) {
      setSelectedMissionId(shot.mission_id);
    }
  }

  function handleAddShot(e) {
    e.preventDefault();
    if (!newShotName.trim() || !activeMission) return;
    const inheritedClass = activeMission.airspace_class || 'G';
    const inheritedCeil = activeMission.grid_ceiling_ft ?? 400;
    const smartLaanc = deriveSmartLaancStatus(inheritedClass, inheritedCeil);

    const newShot = {
      id: `shot-${Date.now()}`,
      mission_id: activeMission.id,
      shot_name: newShotName.trim(),
      location_address:
        newShotAddress.trim() || activeMission.location_address || weatherLocation.name,
      airspace_class: inheritedClass,
      grid_ceiling_ft: inheritedCeil,
      planned_altitude_ft: inheritedCeil,
      user_modified_alt: false,
      laanc_status: smartLaanc,
      user_modified_laanc: false,
      laanc_ref_code: '',
      site_hazards: 'Verify overhead utilities, trees, and transit traffic before launch.',
      active_notams: 'Click "Query FAA Grid + NOTAMs" to scan exact coordinates for this stop.',
      controlling_airport: activeMission.controlling_airport || weatherLocation.airportCode || 'KSAT',
      notam_cleared: false,
      movement_type: newShotMove,
      airframe: newShotAirframe,
      stamp_type: newShotStampType,
      custom_stamp: newShotStampType === 'CUSTOM' ? newShotCustomStamp.trim() : '',
      altitude_ft: inheritedCeil,
      fps: fps,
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
    setNewShotAddress('');
    setNewShotNotes('');
    setNewShotCustomStamp('');
    persistAll(missions, nextShots, gear);
  }

  function handleDeleteShot(shotId) {
    const nextShots = shots.filter((s) => s.id !== shotId);
    const nextDeletedShots = Array.from(new Set([...deletedShotIds, shotId]));
    if (selectedStopId === shotId) setSelectedStopId(null);
    setShots(nextShots);
    setDeletedShotIds(nextDeletedShots);
    persistAll(missions, nextShots, gear, deletedMissionIds, nextDeletedShots);
  }

  function handleCreateMission(e) {
    e.preventDefault();
    if (!newMissionTitle.trim()) return;
    const anchorAddress = newMissionAddress.trim() || 'San Antonio, TX';
    const newMissionId = `mission-${Date.now()}`;
    const initialRegion = getFaaRegionFromState('', anchorAddress);
    const newMission = {
      id: newMissionId,
      title: newMissionTitle.trim(),
      client_name: newMissionClient.trim() || 'Commercial Shoot',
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
      faa_region: initialRegion,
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
    setNewMissionAddress('');
    setShowNewMission(false);
    persistAll(nextMissions, shots, gear);

    setTimeout(() => {
      queryOfficialFaaGridAndNotams(anchorAddress, newMissionId);
    }, 150);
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
    persistAll(nextMissions, nextShots, gear, nextDeletedMissions, deletedShotIds);
  }

  function handleRestoreViaDefaults() {
    const existingMissionIds = new Set(missions.map((m) => m.id));
    const existingShotIds = new Set(shots.map((s) => s.id));
    const restoredMissions = [
      ...missions,
      ...DEFAULT_MISSIONS.filter((d) => !existingMissionIds.has(d.id)),
    ];
    const restoredShots = [
      ...shots,
      ...DEFAULT_SHOTS.filter((d) => !existingShotIds.has(d.id)),
    ];
    setMissions(restoredMissions);
    setShots(restoredShots);
    setDeletedMissionIds([]);
    setDeletedShotIds([]);
    persistAll(restoredMissions, restoredShots, gear, [], []);
  }

  function cycleGearStatus(item) {
    const order = ['Storage', 'NEEDS CHARGING', 'Charged', 'Packed', 'Needs Format'];
    const nextIdx = (order.indexOf(item.status) + 1) % order.length;
    const nextStatus = order[nextIdx];
    const nextGear = gear.map((g) => (g.id === item.id ? { ...g, status: nextStatus } : g));
    setGear(nextGear);
    persistAll(missions, shots, nextGear);
  }

  function handleAddGearItem(e) {
    e.preventDefault();
    if (!newGearName.trim()) return;
    const newItem = {
      id: `gear-${Date.now()}`,
      item_name: newGearName.trim(),
      category: newGearCategory,
      status: 'Packed',
    };
    const nextGear = [...gear, newItem];
    setGear(nextGear);
    setNewGearName('');
    persistAll(missions, shots, nextGear);
  }

  function handleDeleteGearItem(gearId) {
    const nextGear = gear.filter((g) => g.id !== gearId);
    setGear(nextGear);
    persistAll(missions, shots, nextGear);
  }

  function togglePreFlightCheck(checkId) {
    setPreFlightChecks((prev) =>
      prev.map((c) => (c.id === checkId ? { ...c, checked: !c.checked } : c))
    );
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
    if (cat === 'CUSTOM') {
      return {
        label: `🏷️ ${shot.custom_stamp || 'CUSTOM TARGET'}`,
        style: STAMP_COLOR_STYLES.emerald,
      };
    }
    const found = allStampOptions.find((p) => p.id === cat) || BASE_STAMP_PRESETS[0];
    return { label: found.label, style: found.style };
  }

  const activeMissionsList = useMemo(
    () => missions.filter((m) => !m.is_archived),
    [missions]
  );
  const archivedMissionsList = useMemo(
    () => missions.filter((m) => m.is_archived),
    [missions]
  );

  // Deactivated stops stay in their exact route order (grayed out) unless deleted
  const displayedShots = useMemo(() => {
    const activeIds = new Set(activeMissionsList.map((m) => m.id));
    const base =
      viewMode === 'all'
        ? shots.filter((s) => activeIds.has(s.mission_id))
        : shots.filter((s) => activeMission && s.mission_id === activeMission.id);
    return shotFilter === 'ALL'
      ? base
      : shotFilter === 'DEACTIVATED'
      ? base.filter((s) => s.is_deactivated)
      : base.filter((s) => getShotCategory(s) === shotFilter);
  }, [shots, activeMission, activeMissionsList, viewMode, shotFilter]);

  const isAirspaceGo =
    (q1Target.laanc_status === 'Approved' || q1Target.laanc_status === 'Not Needed') &&
    q1Target.grid_ceiling_ft > 0 &&
    q1Target.planned_altitude_ft <= q1Target.grid_ceiling_ft;
  const isWeatherGo =
    activeMission &&
    (activeMission.wind_mph || 0) <= 22 &&
    (activeMission.gust_mph || 0) <= 27 &&
    (activeMission.kp_index || 0) <= 4;
  const packedGearCount = gear.filter((g) => g.status === 'Packed' || g.status === 'Charged').length;
  const isMasterGo = Boolean(isAirspaceGo && isWeatherGo && q1Target.notam_cleared && allPreFlightChecked);

  // ============================================================================
  // HOME LANDING SCREEN (ACTIVE SHOOTS & ARCHIVE MENU)
  // ============================================================================
  if (!selectedMissionId) {
    const menuMissions =
      missionMenuTab === 'archived' ? archivedMissionsList : activeMissionsList;

    return (
      <div className="min-h-screen bg-black text-slate-100 p-4 sm:p-6 font-sans flex flex-col justify-between">
        <div className="max-w-6xl mx-auto w-full">
          {/* LANDING TOP HEADER */}
          <header className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-5 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <a
                  href="/"
                  className="rounded-lg border border-amber-500/60 bg-black px-3.5 py-2 text-xs sm:text-sm font-bold text-amber-300 transition hover:bg-amber-500 hover:text-black"
                >
                  ⬅️ Back to Life HQ
                </a>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono uppercase tracking-widest text-amber-400">
                      FAA PART 107 COMMAND HUB
                    </span>
                    <span className="rounded bg-black border border-amber-500/60 px-2.5 py-0.5 text-[11px] font-mono font-bold text-amber-300">
                      👨‍✈️ Pilot in Command: Ricardo Ruiz
                    </span>
                    <span className="rounded bg-black border border-emerald-500/50 px-2 py-0.5 text-[10px] font-mono text-emerald-300">
                      {syncStatus}
                    </span>
                    <span className="rounded bg-black border border-sky-500/50 px-2 py-0.5 text-[10px] font-mono text-sky-300">
                      📡 {weatherSyncStatus}
                    </span>
                    {/* TOP TELEMETRY PILL ON HOME MENU */}
                    <span className="rounded bg-black border border-emerald-400/70 px-2.5 py-0.5 text-[11px] font-mono font-extrabold text-emerald-300">
                      🕒 {liveLocalTime} • 🌡️ {liveTempF}°F • ☁️ Clouds: {liveCloudCover}% • 🌧️ Precip: {livePrecipProb}%
                    </span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white mt-1">
                    🚁 DRONE SHOOT COMMAND DECK — MISSION MENU
                  </h1>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => setShowNewMission(!showNewMission)}
                  className="rounded-lg border border-sky-400 bg-sky-500 px-4 py-2 text-xs sm:text-sm font-extrabold text-black hover:bg-sky-400 transition shadow"
                >
                  + Create New Shoot
                </button>
                <button
                  onClick={() => {
                    const firstActive = activeMissionsList[0] || missions[0];
                    if (firstActive) {
                      setSelectedMissionId(firstActive.id);
                      setViewMode('all');
                    }
                  }}
                  className="rounded-lg border border-purple-400/60 bg-black px-3.5 py-2 text-xs sm:text-sm font-bold text-purple-300 hover:bg-purple-600 hover:text-white transition"
                >
                  🗺️ Open Master All-Stops View
                </button>
              </div>
            </div>

            {/* TRAVEL / FAA REGION & LOCAL WEATHER BAR ON HOME MENU */}
            <form
              onSubmit={handleChangeWeatherCity}
              className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-300">
                <span className="text-sky-400 font-bold">🌎 Active FAA Region & Weather:</span>
                <span className="rounded bg-black border border-slate-700 px-2.5 py-1 font-bold text-amber-300">
                  📍 {weatherLocation.name} ({weatherLocation.airportCode || 'KSAT'})
                </span>
                <span className="rounded bg-black border border-sky-500/40 px-2.5 py-1 font-bold text-sky-300">
                  🏛️ FAA: {weatherLocation.faaRegion || 'ASW (Southwest)'}
                </span>
                <span className="rounded bg-black border border-emerald-500/60 px-2.5 py-1 font-bold text-emerald-300">
                  🕒 {liveLocalTime} • 🌡️ {liveTempF}°F • ☁️ Clouds: {liveCloudCover}% • 🌧️ Precip: {livePrecipProb}%
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  placeholder="City, State or Lat,Lon..."
                  value={weatherCityInput}
                  onChange={(e) => setWeatherCityInput(e.target.value)}
                  className="rounded border border-slate-700 bg-black px-2.5 py-1 text-xs text-white w-56"
                />
                <button
                  type="submit"
                  className="rounded bg-sky-500 px-2.5 py-1 text-xs font-extrabold text-black hover:bg-sky-400"
                >
                  ✈️ Sync Region
                </button>
                <button
                  type="button"
                  onClick={handleResetToSatx}
                  className="rounded border border-amber-500/50 bg-black px-2.5 py-1 text-xs font-bold text-amber-300 hover:bg-amber-500 hover:text-black transition"
                  title="Reset weather & FAA Region back to San Antonio, TX (ASW)"
                >
                  📍 Default SATX
                </button>
              </div>
            </form>

            {/* NEW SHOOT FORM */}
            {showNewMission && (
              <form
                onSubmit={handleCreateMission}
                className="mt-4 grid grid-cols-1 sm:grid-cols-4 gap-2.5 rounded-lg border border-sky-500/50 bg-black p-3.5"
              >
                <input
                  type="text"
                  placeholder="Shoot / Route Title (e.g. Grand Ole Opry)"
                  value={newMissionTitle}
                  onChange={(e) => setNewMissionTitle(e.target.value)}
                  className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
                  required
                />
                <input
                  type="text"
                  placeholder="Client (e.g. Encima Media / VIA)"
                  value={newMissionClient}
                  onChange={(e) => setNewMissionClient(e.target.value)}
                  className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="Anchor Address, City, or Lat,Lon (Auto-sets FAA Region)"
                  value={newMissionAddress}
                  onChange={(e) => setNewMissionAddress(e.target.value)}
                  className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
                  required
                />
                <button
                  type="submit"
                  className="rounded bg-emerald-500 px-4 py-2 text-xs font-extrabold text-black hover:bg-emerald-400"
                >
                  🚀 Create & Auto-Scan Region
                </button>
              </form>
            )}
          </header>

          {/* ACTIVE vs ARCHIVED SHOOT MENU TABS */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setMissionMenuTab('active')}
                className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-extrabold border transition ${
                  missionMenuTab === 'active'
                    ? 'border-sky-400 bg-sky-500 text-black shadow'
                    : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-sky-500/50'
                }`}
              >
                📂 Active Shoots ({activeMissionsList.length})
              </button>
              <button
                onClick={() => setMissionMenuTab('archived')}
                className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-extrabold border transition ${
                  missionMenuTab === 'archived'
                    ? 'border-amber-400 bg-amber-500 text-black shadow'
                    : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-amber-500/50'
                }`}
              >
                🗄️ Archived Shoots ({archivedMissionsList.length})
              </button>
            </div>

            <div className="flex items-center gap-3">
              {deletedMissionIds.length > 0 && missionMenuTab === 'archived' && (
                <button
                  onClick={handleRestoreViaDefaults}
                  className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-mono text-slate-300 hover:border-sky-400 hover:text-sky-300 transition"
                  title="Restore deleted default VIA routes"
                >
                  ↺ Restore Default VIA Templates
                </button>
              )}
              <span className="text-xs font-mono text-slate-400">
                Gear Ready: {packedGearCount}/{gear.length} Items
              </span>
            </div>
          </div>

          {menuMissions.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center">
              <p className="text-sm font-bold text-slate-300">
                {missionMenuTab === 'archived'
                  ? 'No archived shoots yet. Click "🗄️ Archive" on any shoot card when you finish a job to store it here.'
                  : 'No active shoots. Click "+ Create New Shoot" above or restore a shoot from your Archive tab.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {menuMissions.map((m) => {
                const missionStops = shots.filter((s) => s.mission_id === m.id);
                const capturedCount = missionStops.filter((s) => s.is_captured).length;
                const droneReqCount = missionStops.filter((s) => getShotCategory(s) === 'DRONE').length;

                return (
                  <div
                    key={m.id}
                    onClick={() => {
                      setSelectedMissionId(m.id);
                      setSelectedStopId(null);
                      setViewMode('route');
                    }}
                    className="group rounded-xl border border-slate-800 bg-slate-900 p-4 cursor-pointer hover:border-sky-400 transition shadow-md flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="rounded bg-black border border-sky-500/40 px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase text-sky-300">
                          {m.client_name || 'Commercial Shoot'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="rounded bg-black border border-slate-700 px-2 py-0.5 text-[10px] font-mono font-bold text-amber-300">
                            Class {m.airspace_class || 'G'} • {m.grid_ceiling_ft ?? 400}ft
                          </span>
                          <button
                            type="button"
                            onClick={(e) => toggleArchiveMission(m.id, e)}
                            className="rounded border border-amber-500/40 bg-black px-2 py-0.5 text-[10px] font-bold text-amber-300 hover:bg-amber-500 hover:text-black transition"
                            title={m.is_archived ? 'Restore shoot to Active menu' : 'Archive shoot for future reference'}
                          >
                            {m.is_archived ? '♻️ Restore' : '🗄️ Archive'}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteMission(m.id, e)}
                            className="rounded px-1.5 py-0.5 text-xs text-slate-500 hover:bg-red-950 hover:text-red-300"
                            title="Permanently Delete Shoot"
                          >
                            ✕
                          </button>
                        </div>
                      </div>

                      <h3 className="text-base font-extrabold text-white group-hover:text-amber-300 transition">
                        📍 {m.title}
                      </h3>

                      <p className="mt-1 text-xs font-mono text-slate-300 truncate">
                        Anchor: {m.location_address || weatherLocation.name}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-mono">
                        <span className="rounded bg-black px-2 py-1 text-slate-300 border border-slate-800">
                          📋 {missionStops.length} Stops ({capturedCount} Captured)
                        </span>
                        <span className="rounded bg-black px-2 py-1 text-red-300 border border-red-900/50">
                          🚁 {droneReqCount} Drone Targets
                        </span>
                        <span
                          className={`rounded bg-black px-2 py-1 border ${
                            m.laanc_status === 'Approved' || m.laanc_status === 'Not Needed'
                              ? 'text-emerald-300 border-emerald-800/60'
                              : m.laanc_status === 'Not Approved' ||
                                m.laanc_status === 'No Fly - Check Further Coord'
                              ? 'text-rose-300 border-rose-800/60'
                              : 'text-amber-300 border-amber-800/60'
                          }`}
                        >
                          LAANC: {m.laanc_status}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                      <span className="text-[11px] font-mono text-slate-400">
                        {m.controlling_airport || 'KSAT'} • FAA: {m.faa_region || 'ASW (Southwest)'}
                      </span>
                      <span className="rounded-lg bg-sky-500 px-3 py-1 text-xs font-extrabold text-black group-hover:bg-amber-400 transition">
                        🎯 Open Shoot Deck →
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* BRANDED FOOTER */}
        <footer className="mt-10 border-t border-slate-800 pt-4 text-center">
          <p className="text-xs font-mono font-bold tracking-[0.25em] text-sky-400 uppercase">
            RICH RUIZ TECHNOLOGIES
          </p>
        </footer>
      </div>
    );
  }

  // ============================================================================
  // 4-QUADRANT SHOOT COMMAND DECK VIEW
  // ============================================================================
  return (
    <div className="min-h-screen bg-black text-slate-100 p-3 sm:p-5 font-sans flex flex-col justify-between">
      <div>
        {/* TOP COMMAND HEADER */}
        <header className="mb-4 rounded-xl border border-slate-800 bg-slate-900 p-3.5 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <a
                href="/"
                className="rounded-lg border border-amber-500/60 bg-black px-3 py-1.5 text-xs sm:text-sm font-bold text-amber-300 transition hover:bg-amber-500 hover:text-black"
              >
                ⬅️ Back to Life HQ
              </a>
              <button
                onClick={() => {
                  setSelectedMissionId(null);
                  setSelectedStopId(null);
                }}
                className="rounded-lg border border-sky-400/60 bg-black px-3 py-1.5 text-xs sm:text-sm font-bold text-sky-300 transition hover:bg-sky-500 hover:text-black"
              >
                📂 Shoot Menu
              </button>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono uppercase tracking-widest text-amber-400">
                    FAA PART 107 FLIGHT DECK
                  </span>
                  <span className="rounded bg-black border border-amber-500/60 px-2.5 py-0.5 text-[11px] font-mono font-bold text-amber-300">
                    👨‍✈️ Pilot in Command: Ricardo Ruiz
                  </span>
                  <span className="rounded bg-black border border-emerald-600/50 px-2 py-0.5 text-[10px] font-mono text-emerald-300">
                    {syncStatus}
                  </span>
                </div>
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-white mt-0.5">
                  🚁 {activeMission?.title || 'DRONE SHOOT COMMAND'}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeMission && (
                <button
                  onClick={() => toggleArchiveMission(activeMission.id)}
                  className="rounded-lg border border-amber-500/60 bg-black px-3 py-2 text-xs font-bold text-amber-300 hover:bg-amber-500 hover:text-black transition"
                  title="Archive or Restore this shoot"
                >
                  {activeMission.is_archived ? '♻️ Restore Shoot' : '🗄️ Archive Shoot'}
                </button>
              )}

              <button
                onClick={() => setShowNewMission(!showNewMission)}
                className="rounded-lg border border-sky-500/60 bg-black px-3 py-2 text-xs font-bold text-sky-300 hover:bg-sky-500 hover:text-black transition"
              >
                + New Shoot
              </button>

              <button
                onClick={() => setShowPreFlightModal(true)}
                className={`rounded-lg border px-3 py-2 text-xs font-extrabold transition ${
                  allPreFlightChecked
                    ? 'border-emerald-400 bg-emerald-500 text-black'
                    : 'border-amber-400 bg-black text-amber-300 hover:bg-amber-500 hover:text-black'
                }`}
              >
                🛡️ Pre-Flight Checklist ({preFlightChecks.filter((c) => c.checked).length}/{preFlightChecks.length})
              </button>

              <div
                className={`rounded-lg px-3.5 py-2 text-xs font-black uppercase tracking-wider border ${
                  isMasterGo
                    ? 'border-emerald-500 bg-black text-emerald-300'
                    : 'border-amber-500 bg-black text-amber-300'
                }`}
              >
                {isMasterGo ? '🟢 FLIGHT STATUS: GO FOR LAUNCH' : '🟡 PRE-FLIGHT CHECKS PENDING'}
              </div>
            </div>
          </div>

          {/* ROUTE QUICK-SWITCH PILLS */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-800 pt-2.5">
            <span className="text-[11px] font-mono uppercase text-slate-400 mr-1">
              Active Shoots:
            </span>
            {activeMissionsList.map((m) => {
              const active = activeMission?.id === m.id && viewMode === 'route';
              return (
                <button
                  key={m.id}
                  onClick={() => {
                    setSelectedMissionId(m.id);
                    setSelectedStopId(null);
                    setViewMode('route');
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    active
                      ? 'bg-amber-500 text-black font-bold shadow'
                      : 'bg-black border border-slate-800 text-slate-300 hover:border-sky-400'
                  }`}
                >
                  {m.title}
                </button>
              );
            })}
            <button
              onClick={() => setViewMode(viewMode === 'all' ? 'route' : 'all')}
              className={`ml-auto rounded-md px-3 py-1 text-xs font-bold border transition ${
                viewMode === 'all'
                  ? 'border-purple-400 bg-purple-600 text-white shadow-md'
                  : 'border-purple-500/50 bg-black text-purple-300 hover:bg-purple-900/50'
              }`}
            >
              🗺️ {viewMode === 'all' ? `Viewing All Active Stops (Full Screen)` : `Master All Stops View`}
            </button>
          </div>

          {/* NEW SHOOT FORM */}
          {showNewMission && (
            <form
              onSubmit={handleCreateMission}
              className="mt-3 grid grid-cols-1 sm:grid-cols-4 gap-2 rounded-lg border border-sky-500/40 bg-black p-3"
            >
              <input
                type="text"
                placeholder="Shoot / Route Title (e.g. Grand Ole Opry)"
                value={newMissionTitle}
                onChange={(e) => setNewMissionTitle(e.target.value)}
                className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                required
              />
              <input
                type="text"
                placeholder="Client (e.g. Encima Media / VIA)"
                value={newMissionClient}
                onChange={(e) => setNewMissionClient(e.target.value)}
                className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              />
              <input
                type="text"
                placeholder="Anchor Address, Intersection, or Coordinates"
                value={newMissionAddress}
                onChange={(e) => setNewMissionAddress(e.target.value)}
                className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                required
              />
              <button
                type="submit"
                className="rounded bg-sky-500 px-3 py-1.5 text-xs font-extrabold text-black hover:bg-sky-400"
              >
                🚀 Save & Scan Region
              </button>
            </form>
          )}
        </header>

        {/* 4-QUADRANT FULL-VIEW COMMAND GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* LEFT COLUMN (QUADRANTS 1, 2, 3) - 5 COLS */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {activeMission && (
              <section
                className={`rounded-xl border p-4 shadow transition ${
                  q1Target.isStop
                    ? 'border-amber-500/70 bg-slate-900'
                    : 'border-slate-800 bg-slate-900'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
                    Q1 // AIRSPACE, LAANC, ACTIVE NOTAMs & NOTES
                  </h2>
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                      isAirspaceGo
                        ? 'bg-black text-emerald-300 border border-emerald-600/50'
                        : q1Target.laanc_status === 'Not Approved' ||
                          q1Target.laanc_status === 'No Fly - Check Further Coord'
                        ? 'bg-black text-rose-300 border border-rose-600/50'
                        : 'bg-black text-amber-300 border border-amber-600/50'
                    }`}
                  >
                    {isAirspaceGo
                      ? 'AIRSPACE CLEARED'
                      : q1Target.laanc_status === 'No Fly - Check Further Coord'
                      ? '⛔ 0 FT GRID // FURTHER COORD'
                      : q1Target.laanc_status === 'Not Approved'
                      ? '❌ LAANC NOT APPROVED'
                      : 'COORDINATION NEEDED'}
                  </span>
                </div>

                {/* ACTIVE STOP vs SHOOT ANCHOR BANNER */}
                <div className="mb-2.5 flex items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-black px-3 py-2">
                  <div className="min-w-0">
                    <span className="block text-[10px] font-mono uppercase tracking-wider text-amber-300">
                      {q1Target.isStop ? '🎯 INSPECTING SELECTED STOP:' : '📍 SHOOT PRIMARY ANCHOR:'}
                    </span>
                    <span className="block truncate text-xs sm:text-sm font-extrabold text-white">
                      {q1Target.label}
                    </span>
                  </div>
                  {q1Target.isStop && (
                    <button
                      onClick={() => {
                        setSelectedStopId(null);
                        setFaaLookupStatus('');
                      }}
                      className="shrink-0 rounded border border-amber-400/60 bg-amber-500/20 px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-500 hover:text-black transition"
                      title="Reset Quadrant 1 back to the Shoot Primary Anchor"
                    >
                      ↩ Shoot Anchor
                    </button>
                  )}
                </div>

                {/* DUAL REDUNDANCY BAR: LIVE FAA ARCGIS QUERY + PERSONAL ALOFT + FAA NOTAM SEARCH + SATELLITE */}
                <div className="mb-3 rounded-lg border border-sky-500/30 bg-black p-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => queryOfficialFaaGridAndNotams()}
                      disabled={faaLookupLoading}
                      className="rounded-md bg-sky-500 px-2.5 py-1 text-[11px] font-extrabold text-black hover:bg-sky-400 disabled:opacity-50 transition"
                      title="Geocode address and query Official FAA ArcGIS UAS Facility Map + Class Airspace + FAA Region"
                    >
                      {faaLookupLoading ? '📡 Scanning FAA...' : '📡 Query FAA Grid + NOTAMs'}
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenAloft}
                      className="rounded-md border border-amber-500/60 bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-amber-300 hover:bg-amber-500 hover:text-black transition"
                      title="Copy stop address and open your Aloft Airspace account"
                    >
                      ✈️ Aloft LAANC
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenFaaNotamSearch}
                      className="rounded-md border border-rose-500/60 bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-rose-300 hover:bg-rose-500 hover:text-black transition"
                      title="Copy airport ICAO and open official FAA NOTAM Search"
                    >
                      📋 FAA NOTAMs ({q1Target.controlling_airport || weatherLocation.airportCode || 'KSAT'})
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenSatelliteRecon}
                      className="rounded-md border border-emerald-500/60 bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500 hover:text-black transition"
                      title="Open Google Maps Satellite View for this stop"
                    >
                      🛰️ Satellite
                    </button>
                  </div>

                  {copiedNotice && (
                    <p className="mt-1.5 text-[11px] font-mono text-amber-300">{copiedNotice}</p>
                  )}
                  {faaLookupStatus && (
                    <p className="mt-1.5 text-[11px] font-mono text-sky-300">{faaLookupStatus}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-3">
                  <div className="rounded-lg bg-black p-2.5 border border-slate-800">
                    <label className="block text-[10px] font-mono uppercase text-slate-400">
                      Airspace Class
                    </label>
                    <select
                      value={q1Target.airspace_class}
                      onChange={(e) => updateQ1Field('airspace_class', e.target.value)}
                      className="mt-1 w-full bg-transparent text-sm font-extrabold text-white focus:outline-none"
                    >
                      <option className="bg-black" value="G">Class G (Uncontrolled)</option>
                      <option className="bg-black" value="E">Class E</option>
                      <option className="bg-black" value="D">Class D</option>
                      <option className="bg-black" value="C">Class C</option>
                      <option className="bg-black" value="B">Class B</option>
                    </select>
                  </div>

                  <div
                    className={`rounded-lg p-2.5 border ${
                      q1Target.laanc_status === 'Not Approved' ||
                      q1Target.laanc_status === 'No Fly - Check Further Coord'
                        ? 'border-rose-500/70 bg-black'
                        : 'border-slate-800 bg-black'
                    }`}
                  >
                    <label className="block text-[10px] font-mono uppercase text-slate-400">
                      LAANC Status
                    </label>
                    <select
                      value={q1Target.laanc_status}
                      onChange={(e) => updateQ1Field('laanc_status', e.target.value)}
                      className={`mt-1 w-full bg-transparent text-xs font-extrabold focus:outline-none ${
                        q1Target.laanc_status === 'Approved' || q1Target.laanc_status === 'Not Needed'
                          ? 'text-emerald-300'
                          : q1Target.laanc_status === 'Not Approved' ||
                            q1Target.laanc_status === 'No Fly - Check Further Coord'
                          ? 'text-rose-300'
                          : 'text-amber-300'
                      }`}
                    >
                      <option className="bg-black" value="Not Needed">Not Needed</option>
                      <option className="bg-black" value="Pending Coord">Pending Coord</option>
                      <option className="bg-black" value="No Fly - Check Further Coord">
                        No Fly - Check Further Coord
                      </option>
                      <option className="bg-black" value="Approved">Approved ✅</option>
                      <option className="bg-black" value="Not Approved">Not Approved ❌</option>
                      <option className="bg-black" value="UNCONFIRMED">UNCONFIRMED</option>
                    </select>
                  </div>

                  <div className="rounded-lg bg-black p-2.5 border border-slate-800">
                    <label className="block text-[10px] font-mono uppercase text-slate-400">
                      Grid Ceiling (FT)
                    </label>
                    <input
                      type="number"
                      value={q1Target.grid_ceiling_ft}
                      onChange={(e) =>
                        updateQ1Field('grid_ceiling_ft', parseInt(e.target.value || '0', 10))
                      }
                      className="mt-1 w-full bg-transparent text-sm font-extrabold text-sky-300 focus:outline-none"
                    />
                  </div>

                  <div className="rounded-lg bg-black p-2.5 border border-slate-800">
                    <label className="block text-[10px] font-mono uppercase text-slate-400">
                      Max Planned Alt
                    </label>
                    <input
                      type="number"
                      value={q1Target.planned_altitude_ft}
                      onChange={(e) =>
                        updateQ1Field('planned_altitude_ft', parseInt(e.target.value || '0', 10))
                      }
                      className="mt-1 w-full bg-transparent text-sm font-extrabold text-emerald-300 focus:outline-none"
                      title="Automatically defaults to match Grid Ceiling unless manually adjusted"
                    />
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-28 text-slate-400 font-mono">
                      {q1Target.isStop ? 'Stop Address:' : 'Primary Anchor:'}
                    </span>
                    <input
                      type="text"
                      value={q1Target.location_address}
                      onChange={(e) => updateQ1Field('location_address', e.target.value)}
                      onBlur={(e) => syncRegionAndWeatherFromAddress(e.target.value)}
                      className="flex-1 rounded border border-slate-800 bg-black px-2.5 py-1 text-slate-100"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-28 text-slate-400 font-mono">LAANC Ref / POC:</span>
                    <input
                      type="text"
                      placeholder="Auth # or Onsite Contact Phone"
                      value={q1Target.laanc_ref_code}
                      onChange={(e) => updateQ1Field('laanc_ref_code', e.target.value)}
                      className="flex-1 rounded border border-slate-800 bg-black px-2.5 py-1 text-slate-100"
                    />
                  </div>

                  {/* DEDICATED ACTIVE NOTAMs & TFRs BOX */}
                  <div className="rounded-lg border border-rose-500/40 bg-black p-2.5">
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-mono font-bold uppercase text-rose-300">
                        🚨 Active NOTAMs & TFRs for {q1Target.isStop ? 'This Stop' : 'This Shoot'}:
                      </label>
                      <span className="text-[10px] font-mono font-bold text-sky-300">
                        {q1Target.controlling_airport || weatherLocation.airportCode || 'KSAT'} • {weatherLocation.faaRegion || 'ASW'}
                      </span>
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Log active NOTAMs, TFRs, crane notices, or military flight windows for this stop..."
                      value={q1Target.active_notams}
                      onChange={(e) => updateQ1Field('active_notams', e.target.value)}
                      className="w-full rounded border border-rose-500/30 bg-slate-900 p-2 text-xs text-rose-100 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sky-400 font-mono font-bold uppercase mb-1">
                      NOTES:
                    </label>
                    <textarea
                      rows={2}
                      value={q1Target.site_hazards}
                      onChange={(e) => updateQ1Field('site_hazards', e.target.value)}
                      className="w-full rounded border border-slate-800 bg-black p-2 text-xs text-amber-200"
                    />
                  </div>

                  <div className="pt-1 flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={Boolean(q1Target.notam_cleared)}
                        onChange={(e) => updateQ1Field('notam_cleared', e.target.checked)}
                        className="h-4 w-4 accent-emerald-500"
                      />
                      <span className="font-semibold text-slate-200">
                        Active NOTAMs & TFRs Reviewed & Cleared for {q1Target.isStop ? 'This Stop' : 'Shoot'}
                      </span>
                    </label>
                  </div>
                </div>
              </section>
            )}

            {/* QUADRANT 2: 180-SHUTTER / ND CALCULATOR & SHOOT-LOCAL TIME/TEMP/CLOUDS/PRECIP */}
            <section className="rounded-xl border border-slate-800 bg-slate-900 p-4 shadow">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div>
                  <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-sky-400">
                    Q2 // 180° SHUTTER, ND OPTICS & LIVE WEATHER
                  </h2>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    <span className="text-[10px] font-mono text-emerald-300">
                      📡 {weatherSyncStatus}
                    </span>
                    <span className="rounded bg-black border border-amber-500/50 px-2 py-0.5 text-[11px] font-mono font-extrabold text-amber-300">
                      🕒 {liveLocalTime} • 🌡️ {liveTempF}°F • ☁️ Clouds: {liveCloudCover}% • 🌧️ Precip: {livePrecipProb}%
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() =>
                      syncRegionAndWeatherFromAddress(
                        q1Target.location_address || weatherLocation.name
                      )
                    }
                    className="rounded border border-sky-500/60 bg-black px-2 py-1 text-[11px] font-bold text-sky-300 hover:bg-sky-500 hover:text-black transition"
                    title="Sync FAA Region & Weather directly from current Anchor / Stop Address"
                  >
                    🔄 Sync Weather
                  </button>
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                      isWeatherGo
                        ? 'bg-black text-emerald-300 border border-emerald-600/50'
                        : 'bg-black text-red-300 border border-red-600/50'
                    }`}
                  >
                    {isWeatherGo ? 'WIND & KP SAFE' : 'HIGH WIND / KP'}
                  </span>
                </div>
              </div>

              {/* AUTO-SYNCED FAA REGION & CITY BAR */}
              <form
                onSubmit={handleChangeWeatherCity}
                className="mb-3 flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-800 bg-black p-2"
              >
                <span className="text-[10px] font-mono uppercase text-slate-400">
                  📍 FAA Region:
                </span>
                <input
                  type="text"
                  placeholder="Auto-syncs to Anchor Address or type City, State / Lat,Lon"
                  value={weatherCityInput}
                  onChange={(e) => setWeatherCityInput(e.target.value)}
                  className="flex-1 min-w-[140px] rounded border border-slate-800 bg-slate-900 px-2 py-1 text-xs text-amber-300 font-semibold"
                />
                <button
                  type="submit"
                  className="rounded bg-sky-500 px-2.5 py-1 text-[11px] font-extrabold text-black hover:bg-sky-400"
                >
                  ✈️ Set Region
                </button>
                <button
                  type="button"
                  onClick={handleResetToSatx}
                  className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-bold text-slate-300 hover:border-amber-400 hover:text-amber-300"
                  title="Reset back to San Antonio, TX (FAA ASW)"
                >
                  SATX Default
                </button>
              </form>

              <div className="grid grid-cols-2 gap-2.5 mb-3">
                <div className="rounded-lg bg-black p-2.5 border border-slate-800">
                  <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                    Target Frame Rate (FPS)
                  </label>
                  <div className="flex gap-1">
                    {[24, 30, 48, 60].map((val) => (
                      <button
                        key={val}
                        onClick={() => setFps(val)}
                        className={`flex-1 rounded py-1 text-xs font-bold ${
                          fps === val
                            ? 'bg-sky-500 text-black'
                            : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg bg-black p-2.5 border border-slate-800">
                  <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                    Ambient Sky Condition
                  </label>
                  <select
                    value={lighting}
                    onChange={(e) => setLighting(e.target.value)}
                    className="w-full rounded bg-slate-900 px-2 py-1 text-xs font-bold text-amber-300 focus:outline-none"
                  >
                    <option value="Overcast">☁️ Overcast / Cloud Deck</option>
                    <option value="Golden Hour">🌅 Golden Hour</option>
                    <option value="Partly Cloudy">⛅ Partly Cloudy</option>
                    <option value="Sunny">☀️ Direct Sun</option>
                    <option value="Harsh Midday Sun">🔆 Harsh Midday Glare</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 mb-3">
                <div className="rounded-lg border border-sky-500/40 bg-black p-2.5 text-center">
                  <span className="block text-[10px] font-mono uppercase text-sky-300">
                    180° Target Shutter
                  </span>
                  <span className="text-lg font-black text-white">1/{fps * 2} sec</span>
                </div>
                <div className="rounded-lg border border-amber-500/40 bg-black p-2.5 text-center">
                  <span className="block text-[10px] font-mono uppercase text-amber-300">
                    Recommended Mavic 4 Filter
                  </span>
                  <span className="text-lg font-black text-amber-300">{recommendedNd}</span>
                </div>
              </div>

              {/* READ-ONLY LIVE TELEMETRY LOCKED TO WEATHER & NOAA FEEDS */}
              {activeMission && (
                <div className="grid grid-cols-3 gap-2">
                  <div
                    className="rounded bg-black p-2 border border-slate-800 select-none"
                    title="Locked to Live Open-Meteo Telemetry Feed"
                  >
                    <span className="block text-[10px] font-mono text-slate-400">
                      🔒 Wind (MPH)
                    </span>
                    <span className="mt-0.5 block text-sm font-extrabold text-white">
                      {activeMission.wind_mph ?? 8} MPH
                    </span>
                  </div>
                  <div
                    className="rounded bg-black p-2 border border-slate-800 select-none"
                    title="Locked to Live Open-Meteo Telemetry Feed"
                  >
                    <span className="block text-[10px] font-mono text-slate-400">
                      🔒 Gusts (MPH)
                    </span>
                    <span className="mt-0.5 block text-sm font-extrabold text-amber-300">
                      {activeMission.gust_mph ?? 12} MPH
                    </span>
                  </div>
                  <div
                    className="rounded bg-black p-2 border border-slate-800 select-none"
                    title="Locked to Live NOAA SWPC Planetary K-Index Feed"
                  >
                    <span className="block text-[10px] font-mono text-slate-400">
                      🔒 NOAA KP Index
                    </span>
                    <span className="mt-0.5 block text-sm font-extrabold text-emerald-300">
                      KP {activeMission.kp_index ?? 2}
                    </span>
                  </div>
                </div>
              )}
            </section>

            {/* QUADRANT 3: KIT, BATTERY & POWER MATRIX */}
            <section className="rounded-xl border border-slate-800 bg-slate-900 p-4 shadow">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
                    Q3 // MULTI-RIG GEAR & POWER MATRIX
                  </h2>
                  <span className="text-[11px] font-mono text-slate-400">
                    {packedGearCount}/{gear.length} Ready (Click item to cycle status)
                  </span>
                </div>
                <button
                  onClick={() => setHideGearList(!hideGearList)}
                  className="rounded-md border border-slate-700 bg-black px-2.5 py-1 text-xs font-bold text-slate-200 hover:border-emerald-400 hover:text-emerald-300 transition"
                >
                  {hideGearList ? '👁️ Show Gear List' : '🙈 Hide Gear List'}
                </button>
              </div>

              {!hideGearList && (
                <>
                  <form
                    onSubmit={handleAddGearItem}
                    className="mt-3 flex gap-1.5 rounded-lg border border-slate-800 bg-black p-2"
                  >
                    <input
                      type="text"
                      placeholder="New gear item name..."
                      value={newGearName}
                      onChange={(e) => setNewGearName(e.target.value)}
                      className="flex-1 rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                      required
                    />
                    <select
                      value={newGearCategory}
                      onChange={(e) => setNewGearCategory(e.target.value)}
                      className="rounded border border-slate-800 bg-slate-900 px-2 py-1.5 text-xs text-slate-300"
                    >
                      <option value="Airframe">Airframe</option>
                      <option value="Battery">Battery</option>
                      <option value="Controller">Controller</option>
                      <option value="Power">Power</option>
                      <option value="Optics">Optics</option>
                      <option value="Media">Media</option>
                      <option value="Safety">Safety</option>
                      <option value="Compliance">Compliance</option>
                    </select>
                    <button
                      type="submit"
                      className="rounded bg-emerald-500 px-3 py-1.5 text-xs font-extrabold text-black hover:bg-emerald-400"
                    >
                      + Add Gear
                    </button>
                  </form>

                  <div className="mt-2.5 space-y-1.5">
                    {gear.map((item) => {
                      const statusColors = {
                        Packed: 'border-emerald-500/60 bg-emerald-950/60 text-emerald-300',
                        Charged: 'border-sky-500/60 bg-sky-950/60 text-sky-300',
                        Storage: 'border-slate-700 bg-slate-800 text-slate-300',
                        'NEEDS CHARGING': 'border-orange-500/80 bg-orange-950/80 text-orange-300',
                        'Needs Format': 'border-red-500/60 bg-red-950/60 text-red-300',
                      };
                      return (
                        <div
                          key={item.id}
                          onClick={() => cycleGearStatus(item)}
                          className="flex items-center justify-between rounded-lg border border-slate-800 bg-black px-3 py-2 cursor-pointer hover:border-sky-500/60 transition"
                        >
                          <div className="min-w-0 pr-2">
                            <span className="text-xs font-bold text-slate-100">
                              {item.item_name}
                            </span>
                            <span className="ml-2 text-[10px] font-mono uppercase text-slate-400">
                              [{item.category}]
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={`rounded px-2.5 py-0.5 text-[11px] font-bold border ${
                                statusColors[item.status] || statusColors.Storage
                              }`}
                            >
                              {item.status === 'NEEDS CHARGING' ? '⚡ NEEDS CHARGING' : item.status}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteGearItem(item.id);
                              }}
                              className="rounded border border-red-500/40 bg-red-950/40 px-2 py-0.5 text-[10px] font-bold text-red-300 hover:bg-red-600 hover:text-white transition"
                              title="Remove item from gear matrix"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </section>
          </div>

          {/* RIGHT COLUMN (SECTION 04: STAMP CREATOR, PIN EDITOR & STRICT 5-ENTRY SCROLL) - 7 COLS */}
          <div className="lg:col-span-7">
            <section className="rounded-xl border border-slate-800 bg-slate-900 p-4 shadow h-full flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-sky-400">
                    04 // MISSION STOPS, STAMPS, PINS & OFFLOAD TRACKER
                  </h2>
                  <p className="text-xs text-amber-300/90 font-medium">
                    💡 Click any stop to load Q1 Airspace • Showing {viewMode === 'all' ? 'All Stops (Full Screen)' : '5 Stops (Scroll for More)'}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowStampCreator(!showStampCreator)}
                    className="rounded-md border border-emerald-500/60 bg-black px-2.5 py-1 text-xs font-bold text-emerald-300 hover:bg-emerald-500 hover:text-black transition"
                    title="Create a reusable custom Stamp preset for your dropdown & filter bar"
                  >
                    🏷️ + New Stamp
                  </button>
                  <button
                    onClick={toggleAllGroundShots}
                    className="rounded-md border border-slate-700 bg-black px-2.5 py-1 text-xs font-bold text-slate-200 hover:border-amber-400 hover:text-amber-300 transition"
                    title="Gray out or restore all Ground / Osmo Pocket stops at once"
                  >
                    🎥 Toggle All Ground/POV Stops
                  </button>
                </div>
              </div>

              {/* REUSABLE CUSTOM STAMP CREATOR PANEL */}
              {showStampCreator && (
                <div className="mb-3 rounded-lg border border-emerald-500/50 bg-black p-3">
                  <form onSubmit={handleCreateCustomStamp} className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-bold text-emerald-300">
                      🏷️ Create Saved Stamp:
                    </span>
                    <input
                      type="text"
                      placeholder="Stamp Title (e.g. GOLDEN HOUR / FPV INTERIOR)"
                      value={newStampLabelInput}
                      onChange={(e) => setNewStampLabelInput(e.target.value)}
                      className="flex-1 min-w-[180px] rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-white"
                      required
                    />
                    <select
                      value={newStampColorKey}
                      onChange={(e) => setNewStampColorKey(e.target.value)}
                      className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-bold text-amber-300"
                    >
                      <option value="emerald">🟢 Emerald Badge</option>
                      <option value="red">🔴 Red Badge</option>
                      <option value="sky">🔵 Cyan Badge</option>
                      <option value="purple">🟣 Purple Badge</option>
                      <option value="amber">🟡 Amber Badge</option>
                      <option value="orange">🟠 Orange Badge</option>
                    </select>
                    <button
                      type="submit"
                      className="rounded bg-emerald-500 px-3 py-1 text-xs font-extrabold text-black hover:bg-emerald-400"
                    >
                      💾 Save Stamp Preset
                    </button>
                  </form>

                  {customStamps.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-slate-800 pt-2">
                      <span className="text-[10px] font-mono uppercase text-slate-400">
                        Your Saved Stamps:
                      </span>
                      {customStamps.map((cs) => (
                        <span
                          key={cs.id}
                          className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[10px] font-bold ${
                            STAMP_COLOR_STYLES[cs.colorKey] || STAMP_COLOR_STYLES.emerald
                          }`}
                        >
                          {cs.label}
                          <button
                            type="button"
                            onClick={() => handleDeleteCustomStamp(cs.id)}
                            className="hover:text-white"
                            title="Delete custom stamp"
                          >
                            ✕
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-1 mb-3">
                {[
                  { id: 'ALL', label: 'All Stops' },
                  { id: 'DRONE', label: '🚁 Drone Req' },
                  { id: 'POV', label: '🎥 Osmo / Ground' },
                  { id: 'COMBO', label: '🚁+🎥 Combo' },
                  { id: 'ARCHIVE', label: '🗄️ Check Archive' },
                  { id: 'SKIP', label: '⏭️ OK to Skip' },
                  ...customStamps.map((cs) => ({ id: cs.id, label: cs.label })),
                  { id: 'DEACTIVATED', label: '⏸️ Deactivated Only' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setShotFilter(tab.id)}
                    className={`rounded px-2.5 py-1 text-xs font-bold transition ${
                      shotFilter === tab.id
                        ? 'bg-amber-500 text-black'
                        : 'bg-black text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* ADD STOP BAR WITH STAMP SELECTOR & SEPARATE ADDRESS PIN + YELLOW NOTE PIN */}
              <form
                onSubmit={handleAddShot}
                className="mb-3 grid grid-cols-1 sm:grid-cols-12 gap-2 rounded-lg border border-slate-800 bg-black p-2.5"
              >
                <input
                  type="text"
                  placeholder="Stop / Shot Title (e.g. HEB Pleasanton)"
                  value={newShotName}
                  onChange={(e) => setNewShotName(e.target.value)}
                  className="sm:col-span-3 rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                  required
                />
                <input
                  type="text"
                  placeholder="📍 Street Address or Intersection"
                  value={newShotAddress}
                  onChange={(e) => setNewShotAddress(e.target.value)}
                  className="sm:col-span-3 rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200"
                />
                <select
                  value={newShotStampType}
                  onChange={(e) => setNewShotStampType(e.target.value)}
                  className="sm:col-span-3 rounded border border-slate-800 bg-slate-900 px-2 py-1.5 text-xs font-bold text-amber-300"
                  title="Select Top-Left Stamp Badge"
                >
                  {allStampOptions.map((st) => (
                    <option key={st.id} value={st.id}>
                      Stamp: {st.label}
                    </option>
                  ))}
                </select>
                <select
                  value={newShotAirframe}
                  onChange={(e) => setNewShotAirframe(e.target.value)}
                  className="sm:col-span-3 rounded border border-slate-800 bg-slate-900 px-2 py-1.5 text-xs text-sky-300"
                >
                  <option value="Mavic 4 Pro">Mavic 4 Pro</option>
                  <option value="DJI Neo 2">DJI Neo 2</option>
                  <option value="Osmo Pocket 3">Osmo Pocket 3</option>
                  <option value="Nikon DSLR">Nikon DSLR</option>
                </select>

                {newShotStampType === 'CUSTOM' && (
                  <input
                    type="text"
                    placeholder="🏷️ Enter Custom Stamp Label (e.g. PRIORITY CLIENT SHOT)"
                    value={newShotCustomStamp}
                    onChange={(e) => setNewShotCustomStamp(e.target.value)}
                    className="sm:col-span-4 rounded border border-emerald-500/60 bg-slate-900 px-2.5 py-1.5 text-xs text-emerald-300 font-bold"
                  />
                )}

                <select
                  value={newShotMove}
                  onChange={(e) => setNewShotMove(e.target.value)}
                  className={`${
                    newShotStampType === 'CUSTOM' ? 'sm:col-span-2' : 'sm:col-span-3'
                  } rounded border border-slate-800 bg-slate-900 px-2 py-1.5 text-xs text-slate-200`}
                >
                  <option value="Orbit">Orbit</option>
                  <option value="Reveal">Reveal</option>
                  <option value="Top-Down">Top-Down</option>
                  <option value="Waypoint">Waypoint</option>
                  <option value="POV / Ground">POV / Ground</option>
                </select>

                <input
                  type="text"
                  placeholder="📌 Optional Yellow Pin Note (Leave blank if not needed)"
                  value={newShotNotes}
                  onChange={(e) => setNewShotNotes(e.target.value)}
                  className={`${
                    newShotStampType === 'CUSTOM' ? 'sm:col-span-4' : 'sm:col-span-7'
                  } rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-amber-200`}
                />

                <button
                  type="submit"
                  className="sm:col-span-2 rounded bg-emerald-500 px-2 py-1.5 text-xs font-extrabold text-black hover:bg-emerald-400"
                >
                  + Add Stop
                </button>
              </form>

              {/* STRICT 5-ENTRY VIEWPORT HEIGHT (h-[520px] overflow-y-auto) UNLESS MASTER ALL STOPS IS ENGAGED */}
              <div
                className={`space-y-2 pr-1 transition-all ${
                  viewMode === 'all' ? 'max-h-none overflow-visible' : 'h-[520px] overflow-y-auto'
                }`}
              >
                {displayedShots.map((shot) => {
                  const cat = getShotCategory(shot);
                  const stampDisplay = getStampDisplay(shot);
                  const isSelected = selectedStopId === shot.id;
                  const isDeactivated = Boolean(shot.is_deactivated);
                  const isEditing = editingShotId === shot.id;
                  const laanc =
                    shot.laanc_status ||
                    deriveSmartLaancStatus(shot.airspace_class, shot.grid_ceiling_ft);
                  const laancBadgeStyles = {
                    UNCONFIRMED: 'border-rose-500/60 bg-rose-950/60 text-rose-300',
                    'Not Needed': 'border-emerald-500/60 bg-emerald-950/60 text-emerald-300',
                    'Pending Coord': 'border-amber-500/60 bg-amber-950/60 text-amber-300',
                    'No Fly - Check Further Coord': 'border-rose-500 bg-rose-950 text-rose-200',
                    Approved: 'border-emerald-400 bg-emerald-900/70 text-emerald-200',
                    'Not Approved': 'border-rose-500 bg-rose-950 text-rose-200',
                  };
                  const parentMission = missions.find((m) => m.id === shot.mission_id);

                  return (
                    <div
                      key={shot.id}
                      onClick={() => handleSelectStop(shot)}
                      className={`rounded-lg border p-3 cursor-pointer transition ${
                        isDeactivated
                          ? 'border-slate-800/50 bg-black/50 opacity-45 grayscale hover:opacity-75'
                          : isSelected
                          ? 'border-amber-400 bg-black ring-1 ring-amber-400/60 shadow-md'
                          : shot.is_captured
                          ? 'border-emerald-600/50 bg-black hover:border-emerald-500'
                          : cat === 'SKIP'
                          ? 'border-slate-800 bg-black opacity-75 hover:opacity-100 hover:border-slate-600'
                          : 'border-slate-800 bg-black hover:border-sky-500/60'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex-1 min-w-[220px]">
                          <div className="flex flex-wrap items-center gap-2">
                            {isDeactivated && (
                              <span className="rounded border border-slate-600 bg-slate-800 px-2 py-0.5 text-[10px] font-extrabold uppercase text-slate-300">
                                ⏸️ DEACTIVATED (SKIP FOR MY SHOOT)
                              </span>
                            )}
                            {isSelected && (
                              <span className="rounded bg-amber-400 px-2 py-0.5 text-[10px] font-black uppercase text-black">
                                🎯 LOADED IN Q1
                              </span>
                            )}
                            {stampDisplay && (
                              <span
                                className={`rounded px-2 py-0.5 text-[10px] font-extrabold uppercase border ${stampDisplay.style}`}
                              >
                                {stampDisplay.label}
                              </span>
                            )}
                            <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-mono font-bold text-sky-300">
                              Class {shot.airspace_class || 'G'} • {shot.grid_ceiling_ft ?? 400}ft Ceiling ({shot.controlling_airport || 'KSAT'})
                            </span>
                            <span
                              className={`rounded border px-2 py-0.5 text-[10px] font-mono font-bold ${
                                laancBadgeStyles[laanc] || laancBadgeStyles['Pending Coord']
                              }`}
                            >
                              LAANC: {laanc}
                            </span>
                            {shot.notam_cleared && (
                              <span className="rounded border border-emerald-500/60 bg-emerald-950/70 px-2 py-0.5 text-[10px] font-mono font-bold text-emerald-300">
                                NOTAMs CLEARED ✅
                              </span>
                            )}
                            {viewMode === 'all' && parentMission && (
                              <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-amber-300">
                                {parentMission.title}
                              </span>
                            )}
                            <span className="text-[11px] font-mono text-slate-400">
                              [{shot.airframe || 'Mavic 4 Pro'} • {shot.movement_type}]
                            </span>
                          </div>

                          {!isEditing ? (
                            <>
                              <h3
                                className={`mt-1 text-sm font-bold ${
                                  isDeactivated
                                    ? 'line-through text-slate-400'
                                    : shot.is_captured
                                    ? 'line-through text-emerald-300'
                                    : 'text-white'
                                }`}
                              >
                                {shot.shot_name}
                              </h3>

                              {shot.location_address && (
                                <p className="mt-0.5 text-[11px] font-mono text-slate-300">
                                  📍 {shot.location_address}
                                </p>
                              )}

                              {shot.notes && (
                                <p className="mt-0.5 text-xs text-amber-200/90 font-medium">
                                  📌 {shot.notes}
                                </p>
                              )}

                              {shot.active_notams && shot.active_notams !== 'None logged.' && (
                                <p className="mt-1 rounded border border-rose-500/30 bg-rose-950/30 px-2 py-1 text-[11px] font-mono text-rose-200">
                                  🚨 NOTAM / Airspace Advisory: {shot.active_notams}
                                </p>
                              )}
                            </>
                          ) : (
                            /* INLINE STOP QUICK-EDITOR */
                            <div
                              className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-lg border border-amber-500/50 bg-slate-900 p-2.5"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div>
                                <label className="block text-[10px] font-mono uppercase text-slate-400">
                                  Stop / Shot Name
                                </label>
                                <input
                                  type="text"
                                  value={editShotDraft.shot_name}
                                  onChange={(e) =>
                                    setEditShotDraft((prev) => ({ ...prev, shot_name: e.target.value }))
                                  }
                                  className="mt-0.5 w-full rounded border border-slate-700 bg-black px-2 py-1 text-xs text-white"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-mono uppercase text-slate-400">
                                  📍 Location Pin (Street Address / Intersection)
                                </label>
                                <input
                                  type="text"
                                  value={editShotDraft.location_address}
                                  onChange={(e) =>
                                    setEditShotDraft((prev) => ({
                                      ...prev,
                                      location_address: e.target.value,
                                    }))
                                  }
                                  className="mt-0.5 w-full rounded border border-slate-700 bg-black px-2 py-1 text-xs text-white"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-mono uppercase text-amber-300">
                                  Top-Left Stamp Badge
                                </label>
                                <select
                                  value={editShotDraft.stamp_type}
                                  onChange={(e) =>
                                    setEditShotDraft((prev) => ({
                                      ...prev,
                                      stamp_type: e.target.value,
                                    }))
                                  }
                                  className="mt-0.5 w-full rounded border border-slate-700 bg-black px-2 py-1 text-xs font-bold text-amber-300"
                                >
                                  {allStampOptions.map((st) => (
                                    <option key={st.id} value={st.id}>
                                      {st.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              {editShotDraft.stamp_type === 'CUSTOM' ? (
                                <div>
                                  <label className="block text-[10px] font-mono uppercase text-emerald-300">
                                    🏷️ Custom Stamp Text
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="e.g. CLIENT PRIORITY / GOLDEN HOUR"
                                    value={editShotDraft.custom_stamp}
                                    onChange={(e) =>
                                      setEditShotDraft((prev) => ({
                                        ...prev,
                                        custom_stamp: e.target.value,
                                      }))
                                    }
                                    className="mt-0.5 w-full rounded border border-emerald-500/60 bg-black px-2 py-1 text-xs font-bold text-emerald-300"
                                  />
                                </div>
                              ) : (
                                <div>
                                  <label className="block text-[10px] font-mono uppercase text-slate-400">
                                    Camera / Rig
                                  </label>
                                  <select
                                    value={editShotDraft.airframe}
                                    onChange={(e) =>
                                      setEditShotDraft((prev) => ({ ...prev, airframe: e.target.value }))
                                    }
                                    className="mt-0.5 w-full rounded border border-slate-700 bg-black px-2 py-1 text-xs text-amber-300"
                                  >
                                    <option value="Mavic 4 Pro">Mavic 4 Pro</option>
                                    <option value="DJI Neo 2">DJI Neo 2</option>
                                    <option value="Osmo Pocket 3">Osmo Pocket 3</option>
                                    <option value="Nikon DSLR">Nikon DSLR</option>
                                  </select>
                                </div>
                              )}
                              <div>
                                <label className="block text-[10px] font-mono uppercase text-slate-400">
                                  Movement / Shot Type
                                </label>
                                <select
                                  value={editShotDraft.movement_type}
                                  onChange={(e) =>
                                    setEditShotDraft((prev) => ({
                                      ...prev,
                                      movement_type: e.target.value,
                                    }))
                                  }
                                  className="mt-0.5 w-full rounded border border-slate-700 bg-black px-2 py-1 text-xs text-sky-300"
                                >
                                  <option value="Orbit">Orbit</option>
                                  <option value="Reveal">Reveal</option>
                                  <option value="Top-Down">Top-Down</option>
                                  <option value="Waypoint">Waypoint</option>
                                  <option value="POV / Ground">POV / Ground</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-[10px] font-mono uppercase text-amber-200">
                                  📌 Yellow Pin Note (Clear to hide pin)
                                </label>
                                <input
                                  type="text"
                                  placeholder="Optional shoot direction or note..."
                                  value={editShotDraft.notes}
                                  onChange={(e) =>
                                    setEditShotDraft((prev) => ({ ...prev, notes: e.target.value }))
                                  }
                                  className="mt-0.5 w-full rounded border border-slate-700 bg-black px-2 py-1 text-xs text-amber-200"
                                />
                              </div>
                              <div className="sm:col-span-2 flex justify-end gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() => setEditingShotId(null)}
                                  className="rounded border border-slate-700 bg-black px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-800"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => saveEditedShot(shot.id)}
                                  className="rounded bg-emerald-500 px-3 py-1 text-xs font-extrabold text-black hover:bg-emerald-400"
                                >
                                  💾 Save Stamp & Pins
                                </button>
                              </div>
                            </div>
                          )}
                        </div>

                        <div
                          className="flex flex-wrap items-center gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() =>
                              isEditing ? setEditingShotId(null) : startEditingShot(shot)
                            }
                            className={`rounded-md px-2.5 py-1 text-xs font-bold border transition ${
                              isEditing
                                ? 'border-sky-400 bg-sky-500 text-black'
                                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-sky-400 hover:text-sky-300'
                            }`}
                            title="Edit Stamp Badge, Location Pin, Yellow Note Pin, or Rig"
                          >
                            {isEditing ? '✖ Close' : '✏️ Edit'}
                          </button>

                          <button
                            onClick={() =>
                              updateShotField(shot.id, { is_deactivated: !isDeactivated })
                            }
                            className={`rounded-md px-2.5 py-1 text-xs font-bold border transition ${
                              isDeactivated
                                ? 'border-amber-400 bg-amber-500 text-black hover:bg-amber-400'
                                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-400 hover:text-amber-300'
                            }`}
                            title={
                              isDeactivated
                                ? 'Add this stop back to your active shoot list'
                                : 'Gray out this stop if you are not filming it'
                            }
                          >
                            {isDeactivated ? '➕ Add Back' : '⏸️ Deactivate'}
                          </button>

                          {!isDeactivated && (
                            <>
                              <button
                                onClick={() =>
                                  updateShotField(shot.id, { is_captured: !shot.is_captured })
                                }
                                className={`rounded-md px-2.5 py-1 text-xs font-bold border transition ${
                                  shot.is_captured
                                    ? 'border-emerald-500 bg-emerald-500 text-black'
                                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-emerald-500'
                                }`}
                              >
                                {shot.is_captured ? '✅ Captured' : '⬜ Mark Captured'}
                              </button>

                              <button
                                onClick={() =>
                                  updateShotField(shot.id, { is_offloaded: !shot.is_offloaded })
                                }
                                className={`rounded-md px-2.5 py-1 text-xs font-bold border transition ${
                                  shot.is_offloaded
                                    ? 'border-sky-400 bg-sky-400 text-black'
                                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-sky-400'
                                }`}
                                title="Logged to SD / Backup Offload"
                              >
                                {shot.is_offloaded ? '💾 Offloaded' : '💾 Offload'}
                              </button>
                            </>
                          )}

                          <button
                            onClick={() => handleDeleteShot(shot.id)}
                            className="rounded px-2 py-1 text-xs text-slate-500 hover:bg-red-950/60 hover:text-red-300"
                            title="Permanently Delete Stop"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* PRE-FLIGHT SAFETY & CALIBRATION CHECKLIST MODAL */}
      {showPreFlightModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setShowPreFlightModal(false)}
        >
          <div
            className="w-full max-w-xl rounded-xl border border-sky-500/60 bg-slate-900 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400">
                  FAA PART 107 SAFETY PROTOCOL // PIC: RICARDO RUIZ
                </span>
                <h2 className="text-lg font-extrabold text-white">
                  🛡️ PRE-FLIGHT CALIBRATION & SAFETY CHECKLIST
                </h2>
              </div>
              <button
                onClick={() => setShowPreFlightModal(false)}
                className="rounded-lg border border-slate-700 bg-black px-2.5 py-1 text-xs font-bold text-slate-300 hover:text-white"
              >
                ✕ Close
              </button>
            </div>

            <div className="mt-4 space-y-2">
              {preFlightChecks.map((item) => (
                <label
                  key={item.id}
                  className={`flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition ${
                    item.checked
                      ? 'border-emerald-500/60 bg-black text-emerald-300'
                      : 'border-slate-800 bg-black text-slate-200 hover:border-sky-500/50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => togglePreFlightCheck(item.id)}
                    className="h-4 w-4 accent-emerald-500"
                  />
                  <span className="text-xs sm:text-sm font-semibold">{item.label}</span>
                </label>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setPreFlightChecks((prev) => prev.map((c) => ({ ...c, checked: true })))
                  }
                  className="rounded border border-emerald-500/60 bg-black px-3 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500 hover:text-black transition"
                >
                  ✅ Check All
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPreFlightChecks((prev) => prev.map((c) => ({ ...c, checked: false })))
                  }
                  className="rounded border border-slate-700 bg-black px-3 py-1.5 text-xs font-bold text-slate-300 hover:bg-slate-800 transition"
                >
                  ↺ Reset All
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowPreFlightModal(false)}
                className="rounded-lg bg-sky-500 px-4 py-1.5 text-xs font-extrabold text-black hover:bg-sky-400 transition"
              >
                Done ({preFlightChecks.filter((c) => c.checked).length}/{preFlightChecks.length} Verified)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BRANDED FOOTER */}
      <footer className="mt-8 border-t border-slate-800 pt-4 text-center">
        <p className="text-xs font-mono font-bold tracking-[0.25em] text-sky-400 uppercase">
          RICH RUIZ TECHNOLOGIES
        </p>
      </footer>
    </div>
  );
}

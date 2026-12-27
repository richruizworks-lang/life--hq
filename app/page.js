'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';

const GMAIL_USER = 'one80carm@gmail.com';
const DRONE_DECK_URL = '/drone';

const TRAVEL_CITIES = [
  { label: 'Fort Lauderdale, FL', tz: 'America/New_York', lat: 26.1224, lon: -80.1373 },
  { label: 'New York, NY', tz: 'America/New_York', lat: 40.7128, lon: -74.0060 },
  { label: 'New Orleans, LA', tz: 'America/Chicago', lat: 29.9511, lon: -90.0715 },
  { label: 'Pensacola, FL', tz: 'America/Chicago', lat: 30.4213, lon: -87.2169 },
  { label: 'Chicago, IL', tz: 'America/Chicago', lat: 41.8781, lon: -87.6298 },
  { label: 'Albuquerque, NM', tz: 'America/Denver', lat: 35.0844, lon: -106.6504 },
  { label: 'Denver, CO', tz: 'America/Denver', lat: 39.7392, lon: -104.9903 },
  { label: 'Phoenix, AZ', tz: 'America/Phoenix', lat: 33.4484, lon: -112.0740 },
  { label: 'Las Vegas, NV', tz: 'America/Los_Angeles', lat: 36.1699, lon: -115.1398 },
  { label: 'Los Angeles, CA', tz: 'America/Los_Angeles', lat: 34.0522, lon: -118.2437 },
  { label: 'Honolulu, HI', tz: 'Pacific/Honolulu', lat: 21.3069, lon: -157.8583 },
  { label: 'Mexico City, MX', tz: 'America/Mexico_City', lat: 19.4326, lon: -99.1332 },
  { label: 'Montreal, QC', tz: 'America/Toronto', lat: 45.5017, lon: -73.5673 },
  { label: 'Toronto, ON', tz: 'America/Toronto', lat: 43.6532, lon: -79.3832 },
  { label: 'Vancouver, BC', tz: 'America/Vancouver', lat: 49.2827, lon: -123.1207 },
  { label: 'London, UK', tz: 'Europe/London', lat: 51.5072, lon: -0.1276 },
  { label: 'Glasgow, UK', tz: 'Europe/London', lat: 55.8642, lon: -4.2518 },
  { label: 'Dublin, IE', tz: 'Europe/Dublin', lat: 53.3498, lon: -6.2603 },
  { label: 'Lisbon, PT', tz: 'Europe/Lisbon', lat: 38.7223, lon: -9.1393 },
  { label: 'Madrid, ES', tz: 'Europe/Madrid', lat: 40.4168, lon: -3.7038 },
  { label: 'Paris, FR', tz: 'Europe/Paris', lat: 48.8566, lon: 2.3522 },
  { label: 'Munich, DE', tz: 'Europe/Berlin', lat: 48.1351, lon: 11.5820 },
  { label: 'Athens, GR', tz: 'Europe/Athens', lat: 37.9838, lon: 23.7275 },
  { label: 'Tokyo, JP', tz: 'Asia/Tokyo', lat: 35.6762, lon: 139.6503 },
  { label: 'Sydney, AU', tz: 'Australia/Sydney', lat: -33.8688, lon: 151.2093 },
];
const SPORTS_HQ_URL = 'https://sports-hq-amber.vercel.app/';

const URGENT_PRIORITY = 'DEADLINE APPROACHING NEEDS IMMEDIATE ATTENTION';
const JOB_PRIORITY = '$$$JOB$$$';
const JUST_DO_IT_PRIORITY = 'JUST DO IT';
const EASY_WIN_PRIORITY = 'EASY WIN';

const PRIORITY_OPTIONS = [
  { value: EASY_WIN_PRIORITY, label: `\u26A1 ${EASY_WIN_PRIORITY}` },
  { value: JUST_DO_IT_PRIORITY, label: `\u{1F680} ${JUST_DO_IT_PRIORITY}` },
  { value: JOB_PRIORITY, label: `\u{1F4B5} ${JOB_PRIORITY}` },
  { value: URGENT_PRIORITY, label: `\u{1F525} ${URGENT_PRIORITY}` },
];

const DAILY_QUOTES = [
  'Focus on progress, not perfection.',
  'Discipline is choosing between what you want now and what you want most.',
  'Small daily improvements over time lead to stunning results.',
  'Action is the foundational key to all success.',
  'Do something today that your future self will thank you for.',
  'Momentum is built one completed task at a time.',
  "Don't wait for inspiration. Create it through action.",
  'Consistency beats intensity every single time.',
  'Your future is created by what you do today, not tomorrow.',
  'Win the morning, win the day.',
  'Done is better than perfect.',
  'Focus on being productive instead of busy.',
  'The secret of getting ahead is getting started.',
  'Energy flows where intention goes.',
  'Make each day your masterpiece.',
  'Success is the sum of small efforts repeated day in and day out.',
  "You don't have to be great to start, but you have to start to be great.",
  'Stay focused, ignore the noise, and execute.',
  'Every strike brings me closer to the next home run.',
  "Hard work beats talent when talent doesn't work hard.",
  'Own your schedule or your schedule will own you.',
  'Dream big. Start small. Act now.',
  'Great things never came from comfort zones.',
  'Push yourself, because no one else is going to do it for you.',
  'Turn your intentions into actions today.',
  'What you do every day matters more than what you do once in a while.',
  'One step at a time is all it takes to get there.',
  'Be stronger than your strongest excuse.',
  'Execution is everything.',
  'Keep showing up.',
  'Stack the wins, no matter how small.',
];

// Deterministic Snowflakes for Christmas Theme
const SNOWFLAKES = Array.from({ length: 36 }, (_, i) => ({
  id: i,
  left: `${(i * 2.85) % 100}%`,
  duration: `${9 + (i % 8) * 1.5}s`,
  delay: `-${(i * 1.3) % 12}s`,
  size: `${10 + (i % 4) * 4}px`,
  opacity: 0.25 + (i % 4) * 0.12,
}));


const CATEGORIES = [
  'Personal',
  'Personal Growth',
  'Home',
  'Work / Production',
  'Drone / Gear',
  'Broadcast',
  'Family',
  'Finance',
];

const DEFAULT_LIST_GROUPS = [
  'General',
  'Work / Production',
  'Travel',
  'Drone / Gear',
  'Broadcast',
  'Home',
  'Personal',
];

const ENTRY_TYPES = [
  { value: 'task', label: 'TASK' },
  { value: 'event', label: 'EVENT' },
  { value: 'reminder', label: 'REMINDER' },
];

const RECURRENCE_OPTIONS = [
  { value: 'none', label: 'One-time' },
  { value: 'daily', label: 'Daily (Every Day)' },
  { value: 'weekdays', label: 'Weekdays (Mon-Fri)' },
  { value: 'weekly', label: 'Weekly (Every 7 Days)' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'custom', label: 'Custom (Every X Days)' },
];

const ALERT_OPTIONS = [
  { value: 'none', label: '\u{1F515} No Alert' },
  { value: '0', label: '\u{1F514} At Scheduled Time' },
  { value: '5', label: '\u{1F514} 5m Before' },
  { value: '15', label: '\u{1F514} 15m Before' },
  { value: '30', label: '\u{1F514} 30m Before' },
  { value: '60', label: '\u{1F514} 1h Before' },
];

function getWeatherMeta(code) {
  if (code === 0) return { icon: '\u2600\uFE0F', label: 'Clear' };
  if (code <= 2) return { icon: '\u26C5', label: 'Partly Cloudy' };
  if (code === 3) return { icon: '\u2601\uFE0F', label: 'Overcast' };
  if (code === 45 || code === 48) return { icon: '\u{1F32B}\uFE0F', label: 'Fog' };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { icon: '\u{1F327}\uFE0F', label: 'Rain' };
  }
  if (code >= 71 && code <= 77) return { icon: '\u2744\uFE0F', label: 'Snow' };
  if (code >= 95) return { icon: '\u26C8\uFE0F', label: 'Storms' };
  return { icon: '\u{1F324}\uFE0F', label: 'Fair' };
}

function playAlertChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // Ignore audio context restrictions
  }
}

function getDaysDiff(fromDateStr, toDateStr) {
  if (!fromDateStr || !toDateStr) return null;
  const [y1, m1, d1] = fromDateStr.slice(0, 10).split('-').map(Number);
  const [y2, m2, d2] = toDateStr.slice(0, 10).split('-').map(Number);
  if (!y1 || !y2) return null;
  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((utc2 - utc1) / (1000 * 60 * 60 * 24));
}

function buildGmailInboxUrl() {
  return `https://mail.google.com/mail/u/?authuser=${encodeURIComponent(GMAIL_USER)}#inbox`;
}

function buildGmailComposeUrl(subject = '', body = '', to = '') {
  const base = `https://mail.google.com/mail/?view=cm&fs=1&authuser=${encodeURIComponent(GMAIL_USER)}`;
  const params = [];
  if (to) params.push(`to=${encodeURIComponent(to)}`);
  if (subject) params.push(`su=${encodeURIComponent(subject)}`);
  if (body) params.push(`body=${encodeURIComponent(body)}`);
  return params.length > 0 ? `${base}&${params.join('&')}` : base;
}

function buildGoogleCalendarHomeUrl() {
  return `https://calendar.google.com/calendar/r?authuser=${encodeURIComponent(GMAIL_USER)}`;
}

function buildGoogleCalendarEventUrl(item, todayStr) {
  const base = `https://calendar.google.com/calendar/r/eventedit?authuser=${encodeURIComponent(
    GMAIL_USER
  )}&src=${encodeURIComponent(GMAIL_USER)}`;
  const typeLabel = (item.entryTypeTag || 'task').toUpperCase();
  const text = `[${typeLabel}] ${item.cleanTitle}`;
  const detailsLines = [
    `Category: ${item.actualCategory || 'Personal'}`,
    `Priority: ${item.displayPriority || item.priority || JUST_DO_IT_PRIORITY}`,
  ];
  if (item.details) {
    detailsLines.push('', item.details);
  }

  const datePart = item.due_date ? item.due_date.slice(0, 10) : todayStr || '';
  const cleanDate = datePart.replace(/-/g, '');
  let datesParam = '';

  if (item.dueTime && item.dueTime.includes(':')) {
    const [hh, mm] = item.dueTime.split(':').map(Number);
    const startH = String(hh || 0).padStart(2, '0');
    const startM = String(mm || 0).padStart(2, '0');
    const endHourNum = ((hh || 0) + 1) % 24;
    const endH = String(endHourNum).padStart(2, '0');
    datesParam = `${cleanDate}T${startH}${startM}00/${cleanDate}T${endH}${startM}00`;
  } else {
    const [yyyy, mm, dd] = datePart.split('-').map(Number);
    const nextDay =
      yyyy && mm && dd
        ? toDateInputValue(new Date(yyyy, mm - 1, dd + 1)).replace(/-/g, '')
        : cleanDate;
    datesParam = `${cleanDate}/${nextDay}`;
  }

  return `${base}&text=${encodeURIComponent(text)}&dates=${datesParam}&details=${encodeURIComponent(
    detailsLines.join('\n')
  )}`;
}

function LifeHQPage() {
  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  const hasSupabaseConfig = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

  const [rawItems, setRawItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // 5-Day Weather Forecast State (San Antonio, TX)
  const [forecast, setForecast] = useState([]);
  const [weatherLoading, setWeatherLoading] = useState(true);

  // Customizable Email Reminder Modal State
  const [emailModal, setEmailModal] = useState(null); // { to, subject, body } | null

  // Browser Push Notification Permission & Active Banner State
  const [notifPermission, setNotifPermission] = useState('default');
  const [pushBusy, setPushBusy] = useState(false);
  const [activeAlertToast, setActiveAlertToast] = useState(null);
  const firedAlertsRef = useRef({});

  // Custom Event Banner Drawer State (Defaults to false / hidden)
  const [showBannerCreator, setShowBannerCreator] = useState(false);
  const [bannerText, setBannerText] = useState('');
  const [bannerDate, setBannerDate] = useState('');
  const [bannerWindow, setBannerWindow] = useState('3');
  const [bannerUrl, setBannerUrl] = useState('');

  // Navigation & Filtering State
  const [viewMode, setViewMode] = useState('today'); // 'today' | 'calendar' | 'archive'
  const [calendarSubMode, setCalendarSubMode] = useState('month'); // 'month' | 'week'
  const [activeTab, setActiveTab] = useState('today'); // 'today' | 'tomorrow' | 'rotw' | 'weekend' | 'nextweek' | 'later'
  const [categoryFilter, setCategoryFilter] = useState('All Categories');

  // EXPLICIT SHOW STATES — ALL HARD-DEFAULTED TO FALSE (HIDDEN ON ALL SCREENS)
  const [showEntryForm, setShowEntryForm] = useState(false);
  const [showCompletedSection, setShowCompletedSection] = useState(false);
  const [showLimboSection, setShowLimboSection] = useState(false);
  const [showCustomListsSection, setShowCustomListsSection] = useState(false);
  const [showSportsHQSection, setShowSportsHQSection] = useState(false);
  const [showNormSection, setShowNormSection] = useState(false);

  useEffect(() => {
    function handleNormShortcut(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setShowNormSection((prev) => !prev);
      }
    }
    window.addEventListener('keydown', handleNormShortcut);
    return () => window.removeEventListener('keydown', handleNormShortcut);
  }, []);
  const [normNote, setNormNote] = useState('');
  const [normSavedNotes, setNormSavedNotes] = useState([]);
  const [normEditingId, setNormEditingId] = useState(null);
  const [normSendingId, setNormSendingId] = useState(null);
  const [normSentId, setNormSentId] = useState(null);
  const [normSaveStatus, setNormSaveStatus] = useState('Synced');
  const normSaveTimerRef = useRef(null);
  const normNoteIdRef = useRef(null);
  const normHydratedRef = useRef(false);

  useEffect(() => {
    if (loading) return;
    const found = rawItems.find((i) => {
      if (!i.category) return false;
      try {
        const parsed = JSON.parse(i.category);
        return Boolean(parsed && parsed._isNormNote);
      } catch {
        return false;
      }
    });

    if (found) {
      normNoteIdRef.current = found.id;
      if (!normHydratedRef.current) {
        try {
          const parsed = JSON.parse(found.category);
          const cloudDraft = typeof parsed.text === 'string' ? parsed.text : '';
          const cloudNotes = Array.isArray(parsed.notes) ? parsed.notes : [];
          setNormNote(cloudDraft);
          setNormSavedNotes(cloudNotes);
          try {
            localStorage.setItem('lifehq_norm_state', JSON.stringify({ text: cloudDraft, notes: cloudNotes }));
          } catch {}
        } catch {}
        normHydratedRef.current = true;
      }
    } else if (!normHydratedRef.current) {
      try {
        const savedState = localStorage.getItem('lifehq_norm_state');
        if (savedState) {
          const parsed = JSON.parse(savedState);
          if (typeof parsed.text === 'string') setNormNote(parsed.text);
          if (Array.isArray(parsed.notes)) setNormSavedNotes(parsed.notes);
        } else {
          const legacyNote = localStorage.getItem('lifehq_norm_note');
          if (legacyNote !== null) setNormNote(legacyNote);
        }
      } catch {}
      normHydratedRef.current = true;
    }
  }, [rawItems, loading]);

  async function saveNormStateToSupabase(nextDraft, nextNotes) {
    try {
      localStorage.setItem('lifehq_norm_state', JSON.stringify({ text: nextDraft, notes: nextNotes }));
    } catch {}
    if (!hasSupabaseConfig) {
      setNormSaveStatus('Local only');
      return;
    }
    const payload = JSON.stringify({ _isNormNote: true, text: nextDraft, notes: nextNotes });
    try {
      if (normNoteIdRef.current) {
        await supabaseRequest('/rest/v1/tasks?id=eq.' + normNoteIdRef.current, {
          method: 'PATCH',
          body: JSON.stringify({ category: payload }),
        });
      } else {
        const created = await supabaseRequest('/rest/v1/tasks', {
          method: 'POST',
          body: JSON.stringify([
            {
              title: 'NORM_MCDONALD_SCRATCHPAD',
              entry_type: 'task',
              priority: 'Low',
              category: payload,
              due_date: toDateInputValue(new Date()),
              completed_at: null,
              status: 'open',
            },
          ]),
        });
        if (Array.isArray(created) && created[0] && created[0].id) {
          normNoteIdRef.current = created[0].id;
        }
      }
      setNormSaveStatus('Synced');
    } catch {
      setNormSaveStatus('Sync error');
    }
  }

  function handleNormNoteChange(val) {
    setNormNote(val);
    setNormSaveStatus('Saving...');
    if (normSaveTimerRef.current) clearTimeout(normSaveTimerRef.current);
    normSaveTimerRef.current = setTimeout(() => {
      saveNormStateToSupabase(val, normSavedNotes);
    }, 700);
  }

  function handleSaveNormNote() {
    const trimmed = normNote.trim();
    if (!trimmed) return;
    if (normSaveTimerRef.current) clearTimeout(normSaveTimerRef.current);

    let nextNotes;
    if (normEditingId) {
      nextNotes = normSavedNotes.map((n) =>
        n.id === normEditingId ? { ...n, text: trimmed } : n
      );
      setNormEditingId(null);
    } else {
      const stamp = new Date().toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
      nextNotes = [{ id: String(Date.now()), text: trimmed, createdAt: stamp }, ...normSavedNotes];
    }

    setNormSavedNotes(nextNotes);
    setNormNote('');
    setNormSaveStatus('Saving...');
    saveNormStateToSupabase('', nextNotes);
  }

  function handleEditNormNote(note) {
    setNormEditingId(note.id);
    setNormNote(note.text);
  }

  function handleCancelNormEdit() {
    setNormEditingId(null);
    setNormNote('');
  }

  function handleDeleteNormNote(id) {
    if (normSaveTimerRef.current) clearTimeout(normSaveTimerRef.current);
    const nextNotes = normSavedNotes.filter((n) => n.id !== id);
    const nextDraft = normEditingId === id ? '' : normNote;
    if (normEditingId === id) {
      setNormEditingId(null);
      setNormNote('');
    }
    setNormSavedNotes(nextNotes);
    setNormSaveStatus('Saving...');
    saveNormStateToSupabase(nextDraft, nextNotes);
  }

  async function handleSendNormToTasks(note) {
    if (!note || !note.text || !hasSupabaseConfig) return;
    setNormSendingId(note.id);
    try {
      const created = await supabaseRequest('/rest/v1/tasks', {
        method: 'POST',
        body: JSON.stringify([
          {
            title: note.text,
            entry_type: 'task',
            priority: 'Medium',
            category: 'Personal',
            due_date: toDateInputValue(new Date()),
            completed_at: null,
            status: 'open',
          },
        ]),
      });
      if (Array.isArray(created) && created[0]) {
        setRawItems((prev) => [created[0], ...prev]);
      }
      setNormSentId(note.id);
      setTimeout(() => {
        setNormSentId((curr) => (curr === note.id ? null : curr));
      }, 2000);
    } catch {
      setNormSaveStatus('Task error');
    } finally {
      setNormSendingId(null);
    }
  }

  // Snooze & Reschedule Mini-Picker State
  const [snoozingId, setSnoozingId] = useState(null);
  const [reschedulingId, setReschedulingId] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [rescheduleAllDay, setRescheduleAllDay] = useState(true);
  const [showBulkReschedule, setShowBulkReschedule] = useState(false);
  const [bulkRescheduleDate, setBulkRescheduleDate] = useState('');

  // Interactive Built-In Calendar State (SSR-safe initial null)
  const [calendarMonthDate, setCalendarMonthDate] = useState(null);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState('');

  // Date, Day of Week & Live Time Strings
  const [todayStr, setTodayStr] = useState('');
  const [tomorrowStr, setTomorrowStr] = useState('');
  const [nowTimeStr, setNowTimeStr] = useState('');
  const [liveNow, setLiveNow] = useState(null);
  const [travelCityLabel, setTravelCityLabel] = useState('Fort Lauderdale, FL');
  const [homeTemp, setHomeTemp] = useState(null);
  const [travelTemp, setTravelTemp] = useState(null);

  const activeTravelCity = useMemo(
    () => TRAVEL_CITIES.find((c) => c.label === travelCityLabel) || TRAVEL_CITIES[0],
    [travelCityLabel]
  );

  useEffect(() => {
    try {
      const savedCity = localStorage.getItem('lifehq_travel_city');
      if (savedCity && TRAVEL_CITIES.some((c) => c.label === savedCity)) {
        setTravelCityLabel(savedCity);
      }
    } catch {}
    setLiveNow(new Date());
    const secTimer = setInterval(() => setLiveNow(new Date()), 1000);
    return () => clearInterval(secTimer);
  }, []);

  useEffect(() => {
    let active = true;
    async function fetchHomeTemp() {
      try {
        const res = await fetch(
          'https://api.open-meteo.com/v1/forecast?latitude=29.4241&longitude=-98.4936&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&temperature_unit=fahrenheit&timezone=America%2FChicago&forecast_days=5'
        );
        if (!res.ok) return;
        const json = await res.json();
        const cw = json && (json.current_weather || json.current); if (active && cw) {
          setHomeTemp({
            temp: Math.round(cw.temperature ?? cw.temperature_2m),
            icon: getWeatherMeta(cw.weathercode ?? cw.weather_code).icon,
          });
        }
      } catch {}
    }
    fetchHomeTemp();
    const t = setInterval(fetchHomeTemp, 900000);
    return () => {
      active = false;
      clearInterval(t);
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function fetchTravelTemp() {
      try {
        const res = await fetch(
          'https://api.open-meteo.com/v1/forecast?latitude=' + activeTravelCity.lat + '&longitude=' + activeTravelCity.lon + '&current=temperature_2m,weather_code&temperature_unit=fahrenheit'
        );
        if (!res.ok) return;
        const json = await res.json();
        const cw = json && (json.current_weather || json.current); if (active && cw) {
          setTravelTemp({
            temp: Math.round(cw.temperature ?? cw.temperature_2m),
            icon: getWeatherMeta(cw.weathercode ?? cw.weather_code).icon,
          });
        }
      } catch {}
    }
    fetchTravelTemp();
    const t = setInterval(fetchTravelTemp, 900000);
    return () => {
      active = false;
      clearInterval(t);
    };
  }, [activeTravelCity]);

  function handleTravelCityChange(label) {
    setTravelCityLabel(label);
    try {
      localStorage.setItem('lifehq_travel_city', label);
    } catch {}
  }

  function formatWorldDate(dateObj, timeZone) {
    if (!dateObj) return '--';
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone,
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(dateObj);
    } catch {
      return '--';
    }
  }

  function formatWorldClock(dateObj, timeZone) {
    if (!dateObj) return '--:--';
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone,
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
        timeZoneName: 'short',
      }).format(dateObj);
    } catch {
      return '--:--';
    }
  }
  const [currentDayIndex, setCurrentDayIndex] = useState(null);
  const [dateBoundaries, setDateBoundaries] = useState({
    rotwEnd: '',
    weekendStart: '',
    weekendEnd: '',
    nextWeekStart: '',
    nextWeekEnd: '',
  });

  // Add Task Form State (Defaults to JUST DO IT)
  const [form, setForm] = useState({
    title: '',
    details: '',
    category: 'Personal',
    entry_type: 'task',
    priority: JUST_DO_IT_PRIORITY,
    due_date: '',
    due_time: '',
    end_time: '',
    all_day: true,
    alert_mins: 'none',
    recurrence: 'none',
    custom_days: 3,
  });

  // Inline Edit Form State
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    title: '',
    details: '',
    category: 'Personal',
    entry_type: 'task',
    priority: JUST_DO_IT_PRIORITY,
    due_date: '',
    due_time: '',
    end_time: '',
    all_day: true,
    alert_mins: 'none',
    recurrence: 'none',
    custom_days: 3,
  });

  // Custom Side Lists UI State + Ultrawide Right-Side Pop-Out Panel State
  const [activeListId, setActiveListId] = useState(null);
  const [newListTitle, setNewListTitle] = useState('');
  const [newListType, setNewListType] = useState('one-time');
  const [newListGroup, setNewListGroup] = useState('Work / Production');
  const [customGroupInput, setCustomGroupInput] = useState('');
  const [listGroupFilter, setListGroupFilter] = useState('All');
  const [expandedGroups, setExpandedGroups] = useState({});
  const [newItemText, setNewItemText] = useState('');
  const [poppedOutListId, setPoppedOutListId] = useState(null);
  const [popoutNewItemText, setPopoutNewItemText] = useState('');

  function collapseAllMenus() {
    setShowEntryForm(false);
    setShowCompletedSection(false);
    setShowLimboSection(false);
    setShowCustomListsSection(false);
    setShowSportsHQSection(false);
    setShowNormSection(false);
    setShowBannerCreator(false);
    setActiveListId(null);
    setExpandedGroups({});
  }

  // Re-lock all menus to hidden on any tab, view, or filter change
  useEffect(() => {
    collapseAllMenus();
  }, [activeTab, viewMode, calendarSubMode, categoryFilter]);

  // Fetch Live 5-Day Weather Forecast (San Antonio, TX via Open-Meteo)
  useEffect(() => {
    let active = true;
    async function loadWeather() {
      try {
        setWeatherLoading(true);
        const res = await fetch(
          'https://api.open-meteo.com/v1/forecast?latitude=29.4241&longitude=-98.4936&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&temperature_unit=fahrenheit&timezone=America%2FChicago&forecast_days=5'
        );
        if (!res.ok) throw new Error('Weather fetch failed');
        const json = await res.json();
        if (active && json && json.daily && Array.isArray(json.daily.time)) {
          const days = json.daily.time.map((dateStr, idx) => ({
            dateStr,
            code: json.daily.weather_code[idx],
            high: Math.round(json.daily.temperature_2m_max[idx]),
            low: Math.round(json.daily.temperature_2m_min[idx]),
            rain: json.daily.precipitation_probability_max
              ? json.daily.precipitation_probability_max[idx]
              : 0,
          }));
          setForecast(days);
        }
      } catch {
        // Silently degrade if offline
      } finally {
        if (active) setWeatherLoading(false);
      }
    }
    loadWeather();
    return () => {
      active = false;
    };
  }, []);

  // Initialize Local Dates, Strict Sunday-Saturday Boundaries, Notification Permission, and Live Clock
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotifPermission(Notification.permission);
    }
    try {
      const savedFired = localStorage.getItem('lifehq_fired_alerts');
      if (savedFired) {
        firedAlertsRef.current = JSON.parse(savedFired);
      }
    } catch {
      // Ignore storage errors
    }

    function updateClockAndDates() {
      const now = new Date();
      const tStr = toDateInputValue(now);
      const tmStr = toDateInputValue(addDays(now, 1));
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');

      const dayOfWeek = now.getDay(); // 0 = Sunday ... 6 = Saturday

      setTodayStr(tStr);
      setTomorrowStr(tmStr);
      setNowTimeStr(`${hh}:${mm}`);
      setCurrentDayIndex(dayOfWeek);

      // Strict Sunday-through-Saturday week boundaries
      const daysUntilSaturday = 6 - dayOfWeek;
      const thisSaturday = addDays(now, daysUntilSaturday);
      const thisFriday = addDays(thisSaturday, -1);

      const nextSunday = addDays(thisSaturday, 1);
      const nextSaturday = addDays(thisSaturday, 7);

      setDateBoundaries({
        rotwEnd: toDateInputValue(thisFriday),
        weekendStart: toDateInputValue(thisSaturday),
        weekendEnd: toDateInputValue(thisSaturday),
        nextWeekStart: toDateInputValue(nextSunday),
        nextWeekEnd: toDateInputValue(nextSaturday),
      });
    }

    updateClockAndDates();
    const initialNow = new Date();
    const initDateStr = toDateInputValue(initialNow);
    const initTomorrowStr = toDateInputValue(addDays(initialNow, 1));
    setForm((f) => ({ ...f, due_date: initDateStr, due_time: '',
    end_time: '', all_day: true }));
    setBannerDate(initDateStr);
    setRescheduleDate(initDateStr);
    setBulkRescheduleDate(initTomorrowStr);
    setSelectedCalendarDate(initDateStr);
    setCalendarMonthDate(new Date(initialNow.getFullYear(), initialNow.getMonth(), 1));

    const timer = setInterval(updateClockAndDates, 15000);
    return () => clearInterval(timer);
  }, []);

  // Christmas Theme Active Check (Active through 12/26/2026)
  const isChristmasSeason = useMemo(() => {
    if (!todayStr) return true;
    return todayStr <= '2026-12-26';
  }, [todayStr]);

  // Compute Daily Rotating Quote based on todayStr
  const dailyQuote = useMemo(() => {
    if (!todayStr) return DAILY_QUOTES[0];
    const [yyyy, mm, dd] = todayStr.split('-').map(Number);
    if (!yyyy || !mm || !dd) return DAILY_QUOTES[0];
    const daySeed = yyyy * 372 + mm * 31 + dd;
    return DAILY_QUOTES[daySeed % DAILY_QUOTES.length];
  }, [todayStr]);

  function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  async function subscribeDeviceToPush() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      return { ok: false, error: 'Background push is not supported in this browser.' };
    }
    let vapidKey = (process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '').trim();
    if (!vapidKey) {
      const kRes = await fetch('/api/push/subscribe', { cache: 'no-store' });
      const kData = await kRes.json().catch(() => ({}));
      vapidKey = (kData.publicKey || '').trim();
    }
    if (!vapidKey) {
      return { ok: false, error: 'NEXT_PUBLIC_VAPID_PUBLIC_KEY is missing from this build.' };
    }
    await navigator.serviceWorker.register('/sw.js');
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKey),
      });
    }
    const res = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription: sub.toJSON() }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: data.error || 'Failed to save subscription.' };
    }
    return { ok: true };
  }

  async function requestPushPermission() {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      alert('This browser does not support push notifications.');
      return false;
    }
    try {
      setPushBusy(true);
      let perm = Notification.permission;
      if (perm !== 'granted') {
        perm = await Notification.requestPermission();
      }
      setNotifPermission(perm);
      if (perm !== 'granted') return false;

      const result = await subscribeDeviceToPush();
      if (!result.ok) {
        alert(`Permission granted, but background sync failed: ${result.error}`);
        return true;
      }
      alert('Device registered for background push notifications!');
      return true;
    } catch (err) {
      alert(`Push setup error: ${err.message || err}`);
      return false;
    } finally {
      setPushBusy(false);
    }
  }

  async function handleSendTestPush() {
    try {
      setPushBusy(true);
      const res = await fetch('/api/push/test', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(`Test push failed: ${data.error || res.statusText}`);
        return;
      }
      alert(`Test push sent! (${data.sent}/${data.total} delivered)`);
    } catch (err) {
      alert(`Test push error: ${err.message || err}`);
    } finally {
      setPushBusy(false);
    }
  }

  useEffect(() => {
    loadItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      cache: 'no-store',
    });

    if (!res.ok) {
      const txt = await res.text();
      throw new Error(txt || 'Request failed');
    }

    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) return res.json();
    return null;
  }

  async function loadItems() {
    if (!hasSupabaseConfig) {
      setError('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      try {
        await supabaseRequest('/rest/v1/rpc/normalize_overdue', {
          method: 'POST',
          body: JSON.stringify({}),
        });
      } catch {
        // Ignore if RPC doesn't exist
      }

      const data = await supabaseRequest(
        '/rest/v1/tasks?select=id,title,category,priority,due_date,entry_type,status,created_at,completed_at&order=due_date.asc.nullslast,created_at.desc'
      );

      setRawItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message || 'Failed to load items');
    } finally {
      setLoading(false);
    }
  }

  const items = useMemo(
    () =>
      rawItems.filter((i) => {
        if (!i.category) return true;
        try {
          const parsed = JSON.parse(i.category);
          return !parsed || (!parsed._isCustomList && !parsed._isCustomBanner && !parsed._isNormNote);
        } catch {
          return true;
        }
      }),
    [rawItems]
  );

  const customBanners = useMemo(() => {
    return rawItems
      .filter((i) => {
        if (!i.category) return false;
        try {
          const parsed = JSON.parse(i.category);
          return Boolean(parsed && parsed._isCustomBanner);
        } catch {
          return false;
        }
      })
      .map((row) => {
        const dStr = row.due_date ? row.due_date.slice(0, 10) : '';
        let countdownDays = 3;
        try {
          const parsed = JSON.parse(row.category);
          if (parsed && parsed.countdownDays !== undefined) {
            countdownDays = parsed.countdownDays === 'all' ? 'all' : (Number(parsed.countdownDays) || 3);
          }
        } catch {}
        return {
          id: row.id,
          text: row.title || 'UNTITLED BANNER',
          dateStr: dStr,
          daysAway: todayStr && dStr ? getDaysDiff(todayStr, dStr) : null,
          countdownDays,
        };
      })
      .sort((a, b) => a.dateStr.localeCompare(b.dateStr));
  }, [rawItems, todayStr]);

  const activeTopBanners = useMemo(
    () =>
      customBanners.filter(
        (b) => b.daysAway !== null && b.daysAway >= 0 && b.daysAway <= (Number(b.countdownDays) || 3)
      ),
    [customBanners]
  );

  const customLists = useMemo(() => {
    return rawItems
      .filter((i) => {
        if (!i.category) return false;
        try {
          const parsed = JSON.parse(i.category);
          return Boolean(parsed && parsed._isCustomList);
        } catch {
          return false;
        }
      })
      .sort((a, b) => (a.created_at > b.created_at ? 1 : -1))
      .map((row) => {
        let parsed = { listType: 'one-time', group: 'General', items: [] };
        try {
          const obj = JSON.parse(row.category);
          parsed = {
            listType: obj.listType || 'one-time',
            group: obj.group || 'General',
            items: Array.isArray(obj.items)
              ? obj.items.map((it) =>
                  typeof it === 'string' ? { text: it, checked: false } : it
                )
              : [],
          };
        } catch {
          // Fallback
        }
        return {
          id: row.id,
          title: row.title || 'Untitled List',
          listType: parsed.listType,
          group: parsed.group,
          items: parsed.items,
        };
      });
  }, [rawItems]);

  const availableListGroups = useMemo(() => {
    const set = new Set(DEFAULT_LIST_GROUPS);
    customLists.forEach((l) => {
      if (l.group) set.add(l.group);
    });
    return Array.from(set);
  }, [customLists]);

  const groupedCustomLists = useMemo(() => {
    const filtered =
      listGroupFilter === 'All'
        ? customLists
        : customLists.filter((l) => (l.group || 'General') === listGroupFilter);

    const groups = {};
    filtered.forEach((list) => {
      const gName = list.group || 'General';
      if (!groups[gName]) groups[gName] = [];
      groups[gName].push(list);
    });
    return groups;
  }, [customLists, listGroupFilter]);

  function addOneHourToTime(hhmm) {
    if (!hhmm || !hhmm.includes(':')) return '';
    const [h, m] = hhmm.split(':').map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return '';
    if (h >= 23) return '23:59';
    return `${String(h + 1).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  function formatBlockTime12h(hhmm) {
    if (!hhmm || !hhmm.includes(':')) return '';
    const [h, m] = hhmm.split(':').map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hr12 = h % 12 === 0 ? 12 : h % 12;
    return `${hr12}:${String(m).padStart(2, '0')} ${ampm}`;
  }

  function deriveStatus(item, extractedTime, inLimbo = false, extractedEndTime = '') {
    if (item.completed_at || item.status === 'completed') return 'completed';
    if (inLimbo) return 'limbo';
    if (!todayStr || !item.due_date) return 'open';

    const dPart = item.due_date.slice(0, 10);
    if (dPart < todayStr) return 'overdue';
    const overdueBoundary = extractedEndTime || extractedTime;
    if (dPart === todayStr && overdueBoundary && nowTimeStr && overdueBoundary < nowTimeStr) {
      return 'overdue';
    }
    return 'open';
  }

  const normalizedItems = useMemo(
    () =>
      items.map((i) => {
        const parsedTitle = parseTitleAndDetails(i.title);
        const meta = parseCategoryMeta(i.category);
        const dateOnly = i.due_date ? i.due_date.slice(0, 10) : '';
        const endTimePart = meta.endTime || '';
        const timePart =
          meta.dueTime ||
          (i.due_date && i.due_date.includes('T') ? i.due_date.split('T')[1].slice(0, 5) : '');
        const fullDueDateTime = dateOnly
          ? timePart
            ? `${dateOnly}T${timePart}`
            : dateOnly
          : '';

        let displayPriority = JUST_DO_IT_PRIORITY;
        if (meta.customPriority) {
          displayPriority = meta.customPriority;
        } else if (meta.urgent || i.priority === URGENT_PRIORITY) {
          displayPriority = URGENT_PRIORITY;
        } else if ((i.priority || '').toLowerCase() === 'low') {
          displayPriority = EASY_WIN_PRIORITY;
        }

        const isLimbo = Boolean(meta.inLimbo);

        return {
          ...i,
          cleanTitle: parsedTitle.title,
          details: parsedTitle.details,
          actualCategory: meta.category,
          entryTypeTag: meta.entryType || 'task',
          recurrenceType: meta.recType,
          recurrenceDays: meta.recDays,
          dueTime: timePart,
          endTime: endTimePart,
          isAllDay: !timePart,
          alertMins: meta.alertMins || 'none',
          inLimbo: isLimbo,
          fullDueDateTime,
          displayPriority,
          isUrgent: displayPriority === URGENT_PRIORITY,
          isJob: displayPriority === JOB_PRIORITY,
          status: deriveStatus(i, timePart, isLimbo, endTimePart),
        };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, todayStr, nowTimeStr]
  );

  const activeBlockTasks = useMemo(() => {
    if (!todayStr || !nowTimeStr) return [];
    return normalizedItems.filter((i) => {
      if (i.status === 'completed' || i.inLimbo) return false;
      const dPart = i.due_date ? i.due_date.slice(0, 10) : '';
      if (dPart !== todayStr || !i.dueTime) return false;
      if (i.endTime) {
        return i.dueTime <= nowTimeStr && nowTimeStr <= i.endTime;
      }
      return i.dueTime === nowTimeStr;
    });
  }, [normalizedItems, todayStr, nowTimeStr]);

  // Live Push Notification Engine
  useEffect(() => {
    if (!todayStr || !nowTimeStr || normalizedItems.length === 0) return;

    const [nowH, nowM] = nowTimeStr.split(':').map(Number);
    const currentTotalMins = (nowH || 0) * 60 + (nowM || 0);

    normalizedItems.forEach((item) => {
      if (item.status === 'completed' || item.inLimbo) return;
      if (!item.dueTime || item.alertMins === 'none') return;

      const dPart = item.due_date ? item.due_date.slice(0, 10) : todayStr;
      if (dPart !== todayStr) return;

      const [itemH, itemM] = item.dueTime.split(':').map(Number);
      const itemTotalMins = (itemH || 0) * 60 + (itemM || 0);
      const leadMins = Number(item.alertMins) || 0;
      const triggerTotalMins = itemTotalMins - leadMins;

      const alertKey = `${item.id}_${dPart}_${item.dueTime}_${item.alertMins}`;

      if (
        currentTotalMins >= triggerTotalMins &&
        currentTotalMins <= itemTotalMins + 5 &&
        !firedAlertsRef.current[alertKey]
      ) {
        firedAlertsRef.current[alertKey] = true;
        try {
          localStorage.setItem('lifehq_fired_alerts', JSON.stringify(firedAlertsRef.current));
        } catch {
          // Ignore storage errors
        }

        const timeFormatted = formatDueBadge(item.fullDueDateTime, todayStr, tomorrowStr);
        const alertTitle = `\u23F0 Upcoming ${item.entryTypeTag.toUpperCase()}: ${item.cleanTitle}`;
        const alertBody = `${
          leadMins === 0 ? 'Starting now' : `Coming up in ${leadMins} min`
        } (${timeFormatted}) \u2022 ${item.actualCategory}`;

        playAlertChime();
        setActiveAlertToast({
          title: alertTitle,
          body: alertBody,
        });

        if (
          typeof window !== 'undefined' &&
          'Notification' in window &&
          Notification.permission === 'granted'
        ) {
          try {
            new Notification(alertTitle, {
              body: alertBody,
              tag: alertKey,
            });
          } catch {
            // Fallback to in-app toast banner
          }
        }
      }
    });
  }, [normalizedItems, todayStr, tomorrowStr, nowTimeStr]);

  const availableCategories = useMemo(() => {
    const set = new Set(CATEGORIES);
    normalizedItems.forEach((i) => {
      if (i.actualCategory) set.add(i.actualCategory);
    });
    return Array.from(set);
  }, [normalizedItems]);

  const matchesCategory = (item) => {
    if (categoryFilter === 'All Categories') return true;
    return item.actualCategory === categoryFilter;
  };

  const limboItems = useMemo(
    () =>
      normalizedItems.filter(
        (i) => i.status !== 'completed' && i.inLimbo && matchesCategory(i)
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [normalizedItems, categoryFilter]
  );

  const dueTodayItems = useMemo(
    () =>
      normalizedItems
        .filter((i) => {
          if (i.status === 'completed' || i.inLimbo || !matchesCategory(i)) return false;
          const dPart = i.due_date ? i.due_date.slice(0, 10) : '';
          return !dPart || dPart === todayStr || i.status === 'overdue';
        })
        .sort(compareTasksByDateAndTime),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [normalizedItems, todayStr, categoryFilter]
  );

  const dueTomorrowItems = useMemo(
    () =>
      normalizedItems
        .filter((i) => {
          if (i.status === 'completed' || i.inLimbo || !matchesCategory(i)) return false;
          const dPart = i.due_date ? i.due_date.slice(0, 10) : '';
          return dPart === tomorrowStr;
        })
        .sort(compareTasksByDateAndTime),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [normalizedItems, tomorrowStr, categoryFilter]
  );

  const rotwItems = useMemo(
    () =>
      normalizedItems
        .filter((i) => {
          if (i.status === 'completed' || i.inLimbo || !matchesCategory(i)) return false;
          const dPart = i.due_date ? i.due_date.slice(0, 10) : '';
          return dPart > tomorrowStr && dPart <= dateBoundaries.rotwEnd;
        })
        .sort(compareTasksByDateAndTime),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [normalizedItems, tomorrowStr, dateBoundaries, categoryFilter]
  );

  const weekendItems = useMemo(
    () =>
      normalizedItems
        .filter((i) => {
          if (i.status === 'completed' || i.inLimbo || !matchesCategory(i)) return false;
          const dPart = i.due_date ? i.due_date.slice(0, 10) : '';
          return (
            dPart >= dateBoundaries.weekendStart &&
            dPart <= dateBoundaries.weekendEnd
          );
        })
        .sort(compareTasksByDateAndTime),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [normalizedItems, dateBoundaries, categoryFilter]
  );

  const nextWeekItems = useMemo(
    () =>
      normalizedItems
        .filter((i) => {
          if (i.status === 'completed' || i.inLimbo || !matchesCategory(i)) return false;
          const dPart = i.due_date ? i.due_date.slice(0, 10) : '';
          return (
            dPart >= dateBoundaries.nextWeekStart &&
            dPart <= dateBoundaries.nextWeekEnd
          );
        })
        .sort(compareTasksByDateAndTime),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [normalizedItems, dateBoundaries, categoryFilter]
  );

  const laterItems = useMemo(
    () =>
      normalizedItems
        .filter((i) => {
          if (i.status === 'completed' || i.inLimbo || !matchesCategory(i)) return false;
          const dPart = i.due_date ? i.due_date.slice(0, 10) : '';
          return dPart > dateBoundaries.nextWeekEnd;
        })
        .sort(compareTasksByDateAndTime),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [normalizedItems, dateBoundaries, categoryFilter]
  );

  const completedTodayItems = useMemo(
    () =>
      normalizedItems.filter((i) => {
        if (i.status !== 'completed' || !matchesCategory(i)) return false;
        if (!i.completed_at) return true;
        return toDateInputValue(i.completed_at) === todayStr;
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [normalizedItems, todayStr, categoryFilter]
  );

  const archive14dItems = useMemo(() => {
    if (!todayStr) return [];
    const cutoff = toDateInputValue(addDays(new Date(), -14));
    return normalizedItems
      .filter((i) => {
        if (i.status !== 'completed' || !matchesCategory(i)) return false;
        if (!i.completed_at) return true;
        return toDateInputValue(i.completed_at) >= cutoff;
      })
      .sort((a, b) => (a.completed_at < b.completed_at ? 1 : -1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [normalizedItems, todayStr, categoryFilter]);

  const itemsByDateMap = useMemo(() => {
    const map = {};
    normalizedItems.forEach((item) => {
      if (item.status === 'completed' || item.inLimbo) return;
      if (!matchesCategory(item)) return;
      const dKey = item.due_date ? item.due_date.slice(0, 10) : todayStr;
      if (!dKey) return;
      if (!map[dKey]) map[dKey] = [];
      map[dKey].push(item);
    });
    Object.keys(map).forEach((k) => {
      map[k].sort(compareTasksByDateAndTime);
    });
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [normalizedItems, todayStr, categoryFilter]);

  const bannersByDateMap = useMemo(() => {
    const map = {};
    customBanners.forEach((b) => {
      if (!b.dateStr) return;
      if (!map[b.dateStr]) map[b.dateStr] = [];
      map[b.dateStr].push(b);
    });
    return map;
  }, [customBanners]);

  const calendarCells = useMemo(() => {
    if (calendarSubMode === 'week') {
      const baseDate = selectedCalendarDate
        ? new Date(selectedCalendarDate + 'T00:00:00')
        : new Date(2026, 9, 1);
      const dayOfWeek = baseDate.getDay();
      let sun = new Date(baseDate);
      sun.setDate(baseDate.getDate() - dayOfWeek);

      const cells = [];
      for (let i = 0; i < 7; i++) {
        const dt = new Date(sun);
        dt.setDate(sun.getDate() + i);
        cells.push({
          dateStr: toDateInputValue(dt),
          dayNumber: dt.getDate(),
          dayName: dt.toLocaleDateString('en-US', { weekday: 'short' }),
          inCurrentMonth: true,
        });
      }
      return cells;
    } else {
      const d = calendarMonthDate ? new Date(calendarMonthDate) : new Date(2026, 9, 1);
      const year = d.getFullYear();
      const month = d.getMonth();
      const firstDayIndex = new Date(year, month, 1).getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const prevMonthDays = new Date(year, month, 0).getDate();

      const cells = [];

      for (let i = firstDayIndex - 1; i >= 0; i--) {
        const dt = new Date(year, month - 1, prevMonthDays - i);
        cells.push({
          dateStr: toDateInputValue(dt),
          dayNumber: dt.getDate(),
          inCurrentMonth: false,
        });
      }

      for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
        const dt = new Date(year, month, dayNum);
        cells.push({
          dateStr: toDateInputValue(dt),
          dayNumber: dayNum,
          inCurrentMonth: true,
        });
      }

      const totalNeeded = cells.length > 35 ? 42 : 35;
      let nextMonthDay = 1;
      while (cells.length < totalNeeded) {
        const dt = new Date(year, month + 1, nextMonthDay++);
        cells.push({
          dateStr: toDateInputValue(dt),
          dayNumber: dt.getDate(),
          inCurrentMonth: false,
        });
      }

      return cells;
    }
  }, [calendarMonthDate, calendarSubMode, selectedCalendarDate]);

  const selectedDayItems = useMemo(() => {
    const target = selectedCalendarDate || todayStr;
    return itemsByDateMap[target] || [];
  }, [itemsByDateMap, selectedCalendarDate, todayStr]);

  const selectedDayBanners = useMemo(() => {
    const target = selectedCalendarDate || todayStr;
    return bannersByDateMap[target] || [];
  }, [bannersByDateMap, selectedCalendarDate, todayStr]);

  const visibleItems =
    activeTab === 'today'
      ? dueTodayItems
      : activeTab === 'tomorrow'
      ? dueTomorrowItems
      : activeTab === 'rotw'
      ? rotwItems
      : activeTab === 'weekend'
      ? weekendItems
      : activeTab === 'nextweek'
      ? nextWeekItems
      : laterItems;

  const todayTotalCount = dueTodayItems.length + completedTodayItems.length;
  const todayDoneCount = completedTodayItems.length;
  const todayLeftCount = dueTodayItems.length;
  const progress = todayTotalCount ? Math.round((todayDoneCount / todayTotalCount) * 100) : 0;

  function getStrictDbPriority(p) {
    if (p === URGENT_PRIORITY || p === JOB_PRIORITY) return 'High';
    if (p === EASY_WIN_PRIORITY) return 'Low';
    return 'Medium';
  }

  // --- CLEAN CUSTOMIZABLE EMAIL COMPOSER ---
  function openEmailCustomizer(item) {
    const dueText = formatDueBadge(item.fullDueDateTime, todayStr, tomorrowStr);
    const whenLine = item.isAllDay ? `${dueText} (All Day)` : dueText;
    const bodyLines = [
      'Hi,',
      '',
      `Just a quick reminder about: ${item.cleanTitle}`,
      `When: ${whenLine}`,
    ];
    if (item.details) {
      bodyLines.push('', item.details);
    }
    bodyLines.push('', 'Thanks,', 'Rich');

    setEmailModal({
      to: '',
      subject: `Reminder: ${item.cleanTitle}`,
      body: bodyLines.join('\n'),
    });
  }

  function sendCustomEmail(e) {
    if (e) e.preventDefault();
    if (!emailModal) return;
    const url = buildGmailComposeUrl(emailModal.subject, emailModal.body, emailModal.to);
    window.open(url, '_blank', 'noopener,noreferrer');
    setEmailModal(null);
  }

  // --- SNOOZE FUNCTIONS ---
  async function snoozeItem(item, snoozeType) {
    try {
      setSaving(true);
      setError('');

      const now = new Date();
      let targetDateStr = item.due_date ? item.due_date.slice(0, 10) : todayStr;
      let targetTimeStr = item.dueTime || '';

      if (snoozeType === 'limbo') {
        setSnoozingId(null);
        await moveItemToLimbo(item);
        return;
      } else if (snoozeType === 'tomorrow') {
        const tm = addDays(new Date(), 1);
        targetDateStr = toDateInputValue(tm);
      } else {
        const addHours = snoozeType === '3h' ? 3 : 1;
        if (!targetTimeStr || !targetTimeStr.includes(':')) {
          const h = (now.getHours() + addHours) % 24;
          const m = String(now.getMinutes()).padStart(2, '0');
          targetTimeStr = `${String(h).padStart(2, '0')}:${m}`;
        } else {
          const [hh, mm] = targetTimeStr.split(':').map(Number);
          const totalMins = (hh || 0) * 60 + (mm || 0) + addHours * 60;
          const newH = Math.floor(totalMins / 60) % 24;
          const newM = totalMins % 60;
          targetTimeStr = `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
          if (totalMins >= 1440) {
            const nextDt = addDays(new Date(targetDateStr + 'T00:00:00'), 1);
            targetDateStr = toDateInputValue(nextDt);
          }
        }
      }

      const meta = parseCategoryMeta(item.category);
      const encodedCategory = encodeCategoryMeta(
        meta.category || 'Personal',
        meta.entryType || 'task',
        meta.recType || 'none',
        meta.recDays || 3,
        targetTimeStr,
        item.displayPriority || JUST_DO_IT_PRIORITY,
        meta.alertMins !== 'none' ? meta.alertMins : '0',
        false
      );

      await supabaseRequest(`/rest/v1/tasks?id=eq.${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          category: encodedCategory,
          due_date: targetDateStr,
        }),
      });

      setSnoozingId(null);
      await loadItems();
    } catch (e) {
      setError(e.message || 'Failed to snooze item');
    } finally {
      setSaving(false);
    }
  }

  // --- LIMBO / READY TO RESCHEDULE FUNCTIONS ---
  async function moveItemToLimbo(item) {
    try {
      setSaving(true);
      setError('');

      const meta = parseCategoryMeta(item.category);
      const encodedCategory = encodeCategoryMeta(
        meta.category || 'Personal',
        meta.entryType || 'task',
        meta.recType || 'none',
        meta.recDays || 3,
        meta.dueTime || '',
        item.displayPriority || JUST_DO_IT_PRIORITY,
        meta.alertMins || 'none',
        true // inLimbo = true
      );

      await supabaseRequest(`/rest/v1/tasks?id=eq.${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          category: encodedCategory,
        }),
      });

      await loadItems();
    } catch (e) {
      setError(e.message || 'Failed to move item to Limbo');
    } finally {
      setSaving(false);
    }
  }

  async function moveAllTodayToLimbo() {
    if (dueTodayItems.length === 0) return;

    try {
      setSaving(true);
      setError('');

      await Promise.all(
        dueTodayItems.map((item) => {
          const meta = parseCategoryMeta(item.category);
          const encodedCategory = encodeCategoryMeta(
            meta.category || 'Personal',
            meta.entryType || 'task',
            meta.recType || 'none',
            meta.recDays || 3,
            meta.dueTime || '',
            item.displayPriority || JUST_DO_IT_PRIORITY,
            meta.alertMins || 'none',
            true // inLimbo = true
          );

          return supabaseRequest(`/rest/v1/tasks?id=eq.${item.id}`, {
            method: 'PATCH',
            body: JSON.stringify({
              category: encodedCategory,
            }),
          });
        })
      );

      await loadItems();
    } catch (e) {
      setError(e.message || "Failed to move today's items to Limbo");
    } finally {
      setSaving(false);
    }
  }

  function openReschedulePicker(item) {
    setReschedulingId(item.id);
    setRescheduleDate(todayStr || toDateInputValue(new Date()));
    setRescheduleTime(item.dueTime || '');
    setRescheduleAllDay(!item.dueTime);
  }

  async function confirmRescheduleFromLimbo(item) {
    try {
      setSaving(true);
      setError('');

      const meta = parseCategoryMeta(item.category);
      const targetDate = rescheduleDate || todayStr || toDateInputValue(new Date());
      const targetTime = rescheduleAllDay ? '' : (rescheduleTime || '').trim();

      const encodedCategory = encodeCategoryMeta(
        meta.category || 'Personal',
        meta.entryType || 'task',
        meta.recType || 'none',
        meta.recDays || 3,
        targetTime,
        item.displayPriority || JUST_DO_IT_PRIORITY,
        targetTime ? meta.alertMins || 'none' : 'none',
        false // inLimbo = false
      );

      await supabaseRequest(`/rest/v1/tasks?id=eq.${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          category: encodedCategory,
          due_date: targetDate,
        }),
      });

      setReschedulingId(null);
      await loadItems();
    } catch (e) {
      setError(e.message || 'Failed to reschedule item from Limbo');
    } finally {
      setSaving(false);
    }
  }

  async function confirmBulkRescheduleFromLimbo() {
    if (limboItems.length === 0) return;

    try {
      setSaving(true);
      setError('');

      const targetDate = bulkRescheduleDate || tomorrowStr || todayStr || toDateInputValue(new Date());

      await Promise.all(
        limboItems.map((item) => {
          const meta = parseCategoryMeta(item.category);
          const encodedCategory = encodeCategoryMeta(
            meta.category || 'Personal',
            meta.entryType || 'task',
            meta.recType || 'none',
            meta.recDays || 3,
            meta.dueTime || '',
            item.displayPriority || JUST_DO_IT_PRIORITY,
            meta.alertMins || 'none',
            false // inLimbo = false
          );

          return supabaseRequest(`/rest/v1/tasks?id=eq.${item.id}`, {
            method: 'PATCH',
            body: JSON.stringify({
              category: encodedCategory,
              due_date: targetDate,
            }),
          });
        })
      );

      setShowBulkReschedule(false);
      await loadItems();
    } catch (e) {
      setError(e.message || 'Failed to bulk reschedule Limbo items');
    } finally {
      setSaving(false);
    }
  }

  // --- CUSTOM EVENT BANNER FUNCTIONS ---
  async function handleCreateBanner(e) {
    if (e) e.preventDefault();
    if (!bannerText.trim()) return;

    const targetDate = bannerDate || todayStr || toDateInputValue(new Date());
    const rawUrl = bannerUrl.trim();
    const cleanUrl = rawUrl
      ? /^https?:\/\//i.test(rawUrl)
        ? rawUrl
        : `https://${rawUrl}`
      : '';
    const payload = {
      _isCustomBanner: true,
      countdownDays: Number(bannerWindow) || 3,
      ...(cleanUrl ? { url: cleanUrl } : {}),
    };

    try {
      setSaving(true);
      setError('');

      await supabaseRequest('/rest/v1/tasks', {
        method: 'POST',
        body: JSON.stringify([
          {
            title: bannerText.trim().toUpperCase(),
            entry_type: 'task',
            priority: 'High',
            category: JSON.stringify(payload),
            due_date: targetDate,
            completed_at: null,
            status: 'open',
          },
        ]),
      });

      setBannerText('');
      setBannerUrl('');
      await loadItems();
    } catch (err) {
      setError(err.message || 'Failed to add event banner');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteBanner(bannerId) {
    try {
      setSaving(true);
      setError('');

      await supabaseRequest(`/rest/v1/tasks?id=eq.${bannerId}`, {
        method: 'DELETE',
        headers: { Prefer: 'return=minimal' },
      });

      await loadItems();
    } catch (err) {
      setError(err.message || 'Failed to delete event banner');
    } finally {
      setSaving(false);
    }
  }

  async function addItem(e) {
    e.preventDefault();
    if (!form.title.trim()) return;

    try {
      setSaving(true);
      setError('');

      if (form.alert_mins !== 'none' && notifPermission === 'default') {
        await requestPushPermission();
      }

      const fullTitle = form.details.trim()
        ? `${form.title.trim()} \u2014 ${form.details.trim()}`
        : form.title.trim();

      const datePart = form.due_date || todayStr || toDateInputValue(new Date());
      const timePart = form.all_day ? '' : (form.due_time || '').trim();
      const endTimePart = form.all_day ? '' : (form.end_time || '').trim();
      const customPriority = form.priority || JUST_DO_IT_PRIORITY;
      const alertMinsToSave = timePart ? form.alert_mins : 'none';

      const encodedCategory = encodeCategoryMeta(
        form.category || 'Personal',
        form.entry_type || 'task',
        form.recurrence,
        form.custom_days,
        timePart,
        customPriority,
        alertMinsToSave,
        false,
        endTimePart
      );

      const priorityToSave = getStrictDbPriority(customPriority);

      await supabaseRequest('/rest/v1/tasks', {
        method: 'POST',
        body: JSON.stringify([
          {
            title: fullTitle,
            category: encodedCategory,
            priority: priorityToSave,
            due_date: datePart,
            entry_type: 'task',
            completed_at: null,
            status: 'open',
          },
        ]),
      });

      setForm((f) => ({
        ...f,
        title: '',
        details: '',
        due_time: '',
    end_time: '',
        all_day: true,
        alert_mins: 'none',
        recurrence: 'none',
      }));

      await loadItems();
    } catch (e2) {
      setError(e2.message || 'Failed to add item');
    } finally {
      setSaving(false);
    }
  }

  function startEdit(item) {
    const parsedTitle = parseTitleAndDetails(item.title);
    const meta = parseCategoryMeta(item.category);
    const datePart = item.due_date ? item.due_date.slice(0, 10) : todayStr;
    const timePart = meta.dueTime || '';
    const endTimePart = meta.endTime || '';
    const currentPriority =
      meta.customPriority ||
      (meta.urgent || item.priority === URGENT_PRIORITY
        ? URGENT_PRIORITY
        : (item.priority || '').toLowerCase() === 'low'
        ? EASY_WIN_PRIORITY
        : JUST_DO_IT_PRIORITY);

    setEditingId(item.id);
    setEditForm({
      title: parsedTitle.title,
      details: parsedTitle.details,
      category: meta.category,
      entry_type: meta.entryType || 'task',
      priority: currentPriority,
      due_date: datePart,
      due_time: timePart,
      end_time: endTimePart,
      all_day: !timePart,
      alert_mins: meta.alertMins || 'none',
      recurrence: meta.recType,
      custom_days: meta.recDays,
    });
  }

  async function saveEdit(id) {
    try {
      setSaving(true);
      setError('');

      if (editForm.alert_mins !== 'none' && notifPermission === 'default') {
        await requestPushPermission();
      }

      const fullTitle = editForm.details.trim()
        ? `${editForm.title.trim()} \u2014 ${editForm.details.trim()}`
        : editForm.title.trim();

      const datePart = editForm.due_date || todayStr || toDateInputValue(new Date());
      const timePart = editForm.all_day ? '' : (editForm.due_time || '').trim();
      const endTimePart = editForm.all_day ? '' : (editForm.end_time || '').trim();
      const customPriority = editForm.priority || JUST_DO_IT_PRIORITY;
      const alertMinsToSave = timePart ? editForm.alert_mins : 'none';

      const encodedCategory = encodeCategoryMeta(
        editForm.category || 'Personal',
        editForm.entry_type || 'task',
        editForm.recurrence,
        editForm.custom_days,
        timePart,
        customPriority,
        alertMinsToSave,
        false,
        endTimePart
      );

      const priorityToSave = getStrictDbPriority(customPriority);

      await supabaseRequest(`/rest/v1/tasks?id=eq.${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: fullTitle,
          category: encodedCategory,
          priority: priorityToSave,
          due_date: datePart,
          entry_type: 'task',
        }),
      });

      setEditingId(null);
      await loadItems();
    } catch (e) {
      setError(e.message || 'Failed to update item');
    } finally {
      setSaving(false);
    }
  }

  async function handleSkipTodaysRoutines() {
    if (!todayStr) return;
    const dueTodayRoutines = normalizedItems.filter((i) => {
      if (i.status === 'completed' || i.inLimbo) return false;
      if (!i.recurrenceType || i.recurrenceType === 'none') return false;
      const dPart = i.due_date ? i.due_date.slice(0, 10) : '';
      return Boolean(dPart && dPart <= todayStr);
    });

    if (dueTodayRoutines.length === 0) return;

    const ok = window.confirm(
      `Skip ${dueTodayRoutines.length} routine ${dueTodayRoutines.length === 1 ? 'task' : 'tasks'} due today and move them to their next scheduled day? (One-time tasks won't be touched.)`
    );
    if (!ok) return;

    try {
      setSaving(true);
      setError('');
      for (const item of dueTodayRoutines) {
        let nextDateOnly = calculateNextDueDateOnly(
          item.due_date || todayStr,
          item.recurrenceType,
          item.recurrenceDays
        );
        let guard = 0;
        while (nextDateOnly <= todayStr && guard < 366) {
          nextDateOnly = calculateNextDueDateOnly(
            nextDateOnly,
            item.recurrenceType,
            item.recurrenceDays
          );
          guard++;
        }
        await supabaseRequest(`/rest/v1/tasks?id=eq.${item.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ due_date: nextDateOnly }),
        });
      }
      await loadItems();
    } catch (e) {
      setError(e.message || 'Failed to skip routine tasks');
    } finally {
      setSaving(false);
    }
  }

  async function toggleCompleted(item) {
    try {
      setSaving(true);
      setError('');

      const isCompleting = item.status !== 'completed';
      await supabaseRequest(`/rest/v1/tasks?id=eq.${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          completed_at: isCompleting ? new Date().toISOString() : null,
          status: isCompleting ? 'completed' : 'open',
        }),
      });

      if (isCompleting) {
        if (item.recurrenceType && item.recurrenceType !== 'none') {
          const nextDateOnly = calculateNextDueDateOnly(
            item.due_date || todayStr,
            item.recurrenceType,
            item.recurrenceDays
          );
          const cleanBaseTitle = parseTitleAndDetails(item.title).title;
          const fullNextTitle = item.details
            ? `${cleanBaseTitle} \u2014 ${item.details}`
            : cleanBaseTitle;

          await supabaseRequest('/rest/v1/tasks', {
            method: 'POST',
            body: JSON.stringify([
              {
                title: fullNextTitle,
                category: item.category,
                priority: getStrictDbPriority(item.displayPriority || item.priority),
                due_date: nextDateOnly,
                entry_type: 'task',
                completed_at: null,
                status: 'open',
              },
            ]),
          });
        }
      }

      await loadItems();
    } catch (e) {
      setError(e.message || 'Failed to update task status');
    } finally {
      setSaving(false);
    }
  }

  async function deleteItem(id) {
    try {
      setSaving(true);
      setError('');

      await supabaseRequest(`/rest/v1/tasks?id=eq.${id}`, {
        method: 'DELETE',
        headers: { Prefer: 'return=minimal' },
      });

      await loadItems();
    } catch (e) {
      setError(e.message || 'Failed to delete item');
    } finally {
      setSaving(false);
    }
  }

  // --- SUPABASE-SYNCED CUSTOM LISTS FUNCTIONS ---

  const activeList = customLists.find((l) => l.id === activeListId);
  const poppedOutList = customLists.find((l) => l.id === poppedOutListId);

  async function syncCustomListToSupabase(listId, updatedFields) {
    const target = customLists.find((l) => l.id === listId);
    if (!target) return;

    const payload = {
      _isCustomList: true,
      listType: updatedFields.listType !== undefined ? updatedFields.listType : target.listType,
      group: updatedFields.group !== undefined ? updatedFields.group : target.group || 'General',
      items: updatedFields.items !== undefined ? updatedFields.items : target.items,
    };

    try {
      setSaving(true);
      setError('');

      await supabaseRequest(`/rest/v1/tasks?id=eq.${listId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          category: JSON.stringify(payload),
        }),
      });

      await loadItems();
    } catch (e) {
      setError(e.message || 'Failed to sync custom list');
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateList() {
    if (!newListTitle.trim()) return;

    const finalGroup =
      newListGroup === '__custom__'
        ? customGroupInput.trim() || 'General'
        : newListGroup || 'General';

    const payload = {
      _isCustomList: true,
      listType: newListType,
      group: finalGroup,
      items: [],
    };

    try {
      setSaving(true);
      setError('');

      const safeDueDate = todayStr || toDateInputValue(new Date());

      await supabaseRequest('/rest/v1/tasks', {
        method: 'POST',
        body: JSON.stringify([
          {
            title: newListTitle.trim(),
            entry_type: 'task',
            priority: 'Medium',
            category: JSON.stringify(payload),
            due_date: safeDueDate,
            completed_at: null,
            status: 'open',
          },
        ]),
      });

      setNewListTitle('');
      setNewListType('one-time');
      if (newListGroup === '__custom__') {
        setNewListGroup(finalGroup);
        setCustomGroupInput('');
      }
      await loadItems();
    } catch (e) {
      setError(e.message || 'Failed to create custom list');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteCustomList(listId) {
    try {
      setSaving(true);
      setError('');

      await supabaseRequest(`/rest/v1/tasks?id=eq.${listId}`, {
        method: 'DELETE',
        headers: { Prefer: 'return=minimal' },
      });

      if (activeListId === listId) setActiveListId(null);
      if (poppedOutListId === listId) setPoppedOutListId(null);
      await loadItems();
    } catch (e) {
      setError(e.message || 'Failed to delete custom list');
    } finally {
      setSaving(false);
    }
  }

  async function handleAddListItem() {
    const val = newItemText.trim();
    if (!val || !activeList) return;
    const updatedItems = [...activeList.items, { text: val, checked: false }];
    setNewItemText('');
    await syncCustomListToSupabase(activeList.id, { items: updatedItems });
  }

  async function handleAddPopoutListItem() {
    const val = popoutNewItemText.trim();
    if (!val || !poppedOutList) return;
    const updatedItems = [...poppedOutList.items, { text: val, checked: false }];
    setPopoutNewItemText('');
    await syncCustomListToSupabase(poppedOutList.id, { items: updatedItems });
  }

  async function handleToggleListItem(listId, idx) {
    const target = customLists.find((l) => l.id === listId);
    if (!target) return;
    const updatedItems = target.items.map((it, i) =>
      i === idx ? { ...it, checked: !it.checked } : it
    );
    await syncCustomListToSupabase(listId, { items: updatedItems });
  }

  async function handleRemoveListItem(listId, idx) {
    const target = customLists.find((l) => l.id === listId);
    if (!target) return;
    const updatedItems = target.items.filter((_, i) => i !== idx);
    await syncCustomListToSupabase(listId, { items: updatedItems });
  }

  async function handleResetListChecks(listId) {
    const target = customLists.find((l) => l.id === listId);
    if (!target) return;
    const resetItems = target.items.map((it) => ({ ...it, checked: false }));
    await syncCustomListToSupabase(listId, { items: resetItems });
  }

  function toggleGroupCollapse(groupName) {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupName]: !prev[groupName],
    }));
  }

  function getCustomListEmailUrl(list) {
    const subject = `${list.title}`;
    const itemLines =
      list.items.length > 0
        ? list.items.map((it) => `${it.checked ? '[x]' : '[ ]'} ${it.text}`)
        : ['(No items in this list yet)'];
    const bodyLines = [`${list.title}`, '', ...itemLines];
    return buildGmailComposeUrl(subject, bodyLines.join('\n'));
  }

  function goToPrevPeriod() {
    if (calendarSubMode === 'week') {
      setSelectedCalendarDate((prev) => {
        const d = prev ? new Date(prev + 'T00:00:00') : new Date();
        d.setDate(d.getDate() - 7);
        return toDateInputValue(d);
      });
    } else {
      setCalendarMonthDate((prev) => {
        const d = prev ? new Date(prev) : new Date();
        return new Date(d.getFullYear(), d.getMonth() - 1, 1);
      });
    }
  }

  function goToNextPeriod() {
    if (calendarSubMode === 'week') {
      setSelectedCalendarDate((prev) => {
        const d = prev ? new Date(prev + 'T00:00:00') : new Date();
        d.setDate(d.getDate() + 7);
        return toDateInputValue(d);
      });
    } else {
      setCalendarMonthDate((prev) => {
        const d = prev ? new Date(prev) : new Date();
        return new Date(d.getFullYear(), d.getMonth() + 1, 1);
      });
    }
  }

  function goToCurrentPeriod() {
    const now = new Date();
    setCalendarMonthDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedCalendarDate(toDateInputValue(now));
  }

  return (
    <main
      className={`relative min-h-screen overflow-x-hidden text-zinc-100 ${
        isChristmasSeason
          ? 'bg-[#031109] bg-[radial-gradient(ellipse_at_top,_rgba(153,27,27,0.32)_0%,_rgba(6,78,59,0.28)_45%,_#020804_100%)]'
          : 'bg-black'
      }`}
    >
      {/* CHRISTMAS SEASON ANIMATED SNOW & LIGHTS (Active until 2026-12-26) */}
      {isChristmasSeason && (
        <>
          <style>{`
            @keyframes lifehqSnowfall {
              0% { transform: translateY(-20px) translateX(0px); }
              50% { transform: translateY(50vh) translateX(12px); }
              100% { transform: translateY(105vh) translateX(-12px); }
            }
          `}</style>

          {/* Top Festive Christmas Lights Bar */}
          <div className="pointer-events-none sticky top-0 z-20 flex w-full justify-around overflow-hidden border-b border-red-900/40 bg-black/50 py-1 backdrop-blur-sm">
            {Array.from({ length: 28 }).map((_, idx) => {
              const colors = [
                'bg-red-500 shadow-[0_0_10px_#ef4444]',
                'bg-emerald-400 shadow-[0_0_10px_#34d399]',
                'bg-amber-300 shadow-[0_0_10px_#fcd34d]',
                'bg-sky-400 shadow-[0_0_10px_#38bdf8]',
              ];
              return (
                <span
                  key={idx}
                  className={`h-2.5 w-2 rounded-full animate-pulse ${colors[idx % colors.length]}`}
                  style={{ animationDelay: `${(idx % 4) * 0.35}s` }}
                />
              );
            })}
          </div>

          {/* Gentle Falling Snowflakes Overlay */}
          <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
            {SNOWFLAKES.map((flake) => (
              <span
                key={flake.id}
                className="absolute top-0 select-none text-white"
                style={{
                  left: flake.left,
                  fontSize: flake.size,
                  opacity: flake.opacity,
                  animation: `lifehqSnowfall ${flake.duration} linear infinite`,
                  animationDelay: flake.delay,
                }}
              >
                {'\u2744'}
              </span>
            ))}
          </div>
        </>
      )}

      {/* CUSTOMIZABLE EMAIL REMINDER MODAL */}
      {emailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-xl border border-emerald-700/80 bg-zinc-950 p-5 shadow-[0_0_40px_rgba(16,185,129,0.2)]">
            <div className="mb-3 flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-emerald-400">
                {'\u2709\uFE0F'} Customize Email Reminder
              </h3>
              <button
                type="button"
                onClick={() => setEmailModal(null)}
                className="rounded px-2 py-0.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              >
                {'\u2715'}
              </button>
            </div>
            <form onSubmit={sendCustomEmail} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-400">
                  To (optional):
                </label>
                <input
                  type="email"
                  className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
                  placeholder="recipient@example.com"
                  value={emailModal.to}
                  onChange={(e) => setEmailModal((m) => ({ ...m, to: e.target.value }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-400">
                  Subject:
                </label>
                <input
                  type="text"
                  required
                  className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
                  value={emailModal.subject}
                  onChange={(e) => setEmailModal((m) => ({ ...m, subject: e.target.value }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-400">
                  Message:
                </label>
                <textarea
                  rows={6}
                  required
                  className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
                  value={emailModal.body}
                  onChange={(e) => setEmailModal((m) => ({ ...m, body: e.target.value }))}
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEmailModal(null)}
                  className="rounded-md border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-emerald-500 px-4 py-2 text-xs font-bold text-black transition hover:bg-emerald-400"
                >
                  {'\u2709\uFE0F'} Open in Gmail
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RIGHT-SIDE ULTRAWIDE POP-OUT LIST PANEL */}
      {poppedOutList && (
        <aside className="fixed top-4 right-4 bottom-4 z-40 flex w-[92vw] max-w-[420px] flex-col rounded-xl border-2 border-emerald-500/80 bg-zinc-950/95 p-5 shadow-[0_0_40px_rgba(16,185,129,0.2)] backdrop-blur-md">
          <div className="mb-3 flex items-start justify-between gap-2 border-b border-zinc-800 pb-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                {'\u{1F4C2}'} {poppedOutList.group || 'General'} {'\u2022'}{' '}
                {poppedOutList.items.filter((i) => i.checked).length}/{poppedOutList.items.length} Done
              </p>
              <h3 className="mt-0.5 text-lg font-bold text-white">{poppedOutList.title}</h3>
            </div>
            <button
              type="button"
              onClick={() => setPoppedOutListId(null)}
              className="rounded border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs font-bold text-zinc-300 hover:bg-red-950/60 hover:text-red-300"
              title="Close pop-out panel"
            >
              {'\u2715'} Close
            </button>
          </div>

          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            <a
              href={getCustomListEmailUrl(poppedOutList)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded border border-emerald-800 bg-emerald-950/50 px-2.5 py-1 text-xs text-emerald-300 hover:bg-emerald-900/60"
            >
              {'\u2709\uFE0F'} Email List
            </a>
            <button
              type="button"
              onClick={() => handleResetListChecks(poppedOutList.id)}
              className="rounded border border-emerald-800 bg-emerald-950/50 px-2.5 py-1 text-xs text-emerald-300 hover:bg-emerald-900/60"
            >
              Reset Checks
            </button>
            <select
              value={poppedOutList.listType || 'one-time'}
              onChange={(e) =>
                syncCustomListToSupabase(poppedOutList.id, { listType: e.target.value })
              }
              className="ml-auto rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-[11px] text-purple-300 outline-none"
            >
              <option value="one-time">{'\u2022'} One-Time</option>
              <option value="recurring">{'\u21BB'} Recurring</option>
            </select>
          </div>

          {/* Full-Height Scrollable Checklist */}
          <div className="flex-1 space-y-2 overflow-y-auto pr-1">
            {poppedOutList.items.length === 0 ? (
              <p className="py-6 text-center text-xs text-zinc-500">
                No items in this list yet. Add one below!
              </p>
            ) : (
              poppedOutList.items.map((itemObj, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-md border border-zinc-800/80 bg-zinc-900/70 px-3 py-2 text-sm text-zinc-100"
                >
                  <label className="flex flex-1 cursor-pointer items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={Boolean(itemObj.checked)}
                      onChange={() => handleToggleListItem(poppedOutList.id, idx)}
                      className="h-4 w-4 cursor-pointer rounded border-zinc-700 accent-emerald-500"
                    />
                    <span
                      className={
                        itemObj.checked ? 'text-zinc-500 line-through' : 'text-zinc-100'
                      }
                    >
                      {itemObj.text}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => handleRemoveListItem(poppedOutList.id, idx)}
                    className="ml-2 text-xs text-zinc-500 hover:text-red-400"
                  >
                    {'\u2715'}
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Bottom Quick-Add Bar */}
          <div className="mt-3 flex gap-2 border-t border-zinc-800 pt-3">
            <input
              className="flex-1 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
              placeholder="Add item and press Enter..."
              value={popoutNewItemText}
              onChange={(e) => setPopoutNewItemText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddPopoutListItem();
              }}
            />
            <button
              type="button"
              disabled={saving}
              onClick={handleAddPopoutListItem}
              className="rounded-md bg-emerald-500 px-4 py-2 text-xs font-bold text-black hover:bg-emerald-400 disabled:opacity-50"
            >
              Add
            </button>
          </div>
        </aside>
      )}

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* IN-APP PUSH ALERT TOAST BANNER */}
        {activeAlertToast && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border-2 border-amber-400 bg-amber-950/90 px-4 py-3 text-amber-100 shadow-[0_0_25px_rgba(251,191,36,0.4)]">
            <div>
              <p className="text-sm font-extrabold text-amber-300">{activeAlertToast.title}</p>
              <p className="text-xs text-amber-100">{activeAlertToast.body}</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveAlertToast(null)}
              className="rounded-md bg-amber-400 px-3 py-1 text-xs font-bold text-black hover:bg-amber-300"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* TOP CUSTOM EVENT BANNERS (Today + 3-Day Countdown Window) */}
        {activeTopBanners.length > 0 && (
          <div className="mb-4 space-y-2">
            {activeTopBanners.map((b) => {
              const isTodayEvent = b.daysAway === 0;
              const isSoonEvent = b.daysAway > 0 && b.daysAway <= 3;
              const shortCalendarDate = formatShortCalendarDate(b.dateStr);
              const badgeLabel = isTodayEvent
                ? "\u{1F3AF} DUE TODAY"
                : b.daysAway === 1
                ? `\u23F3 TOMORROW (${shortCalendarDate})`
                : `\u23F3 IN ${b.daysAway} DAYS (${shortCalendarDate})`;

              const cardStyle = isTodayEvent
                ? 'border-red-500 bg-red-950/75 shadow-[0_0_25px_rgba(239,68,68,0.3)]'
                : isSoonEvent
                ? 'border-amber-500/80 bg-amber-950/50 shadow-[0_0_20px_rgba(245,158,11,0.18)]'
                : 'border-sky-500/60 bg-sky-950/50 shadow-[0_0_20px_rgba(56,189,248,0.15)]';

              const badgeStyle = isTodayEvent
                ? 'bg-red-500 text-white'
                : isSoonEvent
                ? 'bg-amber-400 text-black'
                : 'bg-sky-400 text-black';

              return (
                <div
                  key={b.id}
                  className={`flex flex-col sm:flex-row items-center justify-between gap-2 rounded-xl border-2 px-4 py-3 text-center sm:text-left transition ${cardStyle}`}
                >
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                    <span
                      className={`rounded-md px-2.5 py-0.5 text-xs font-black uppercase tracking-wider ${badgeStyle}`}
                    >
                      {badgeLabel}
                    </span>
                    <span className="text-base sm:text-lg font-extrabold tracking-wide text-white">
                      {b.text}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {b.url && (
                      <a
                        href={b.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded border border-sky-400/70 bg-sky-950/80 px-2.5 py-1 text-xs font-semibold text-sky-200 transition hover:bg-sky-400 hover:text-black"
                        title="Open linked page in a new tab"
                      >
                        Open Link {'\u2197'}
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteBanner(b.id)}
                      className="rounded border border-zinc-700 bg-zinc-900/80 px-2.5 py-1 text-xs font-semibold text-zinc-200 hover:bg-red-950/70 hover:border-red-500 hover:text-red-200"
                      title="Dismiss and delete this banner"
                    >
                      {'\u2715'} Dismiss Banner
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <header className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-3xl font-bold tracking-tight text-emerald-400">
                {isChristmasSeason
                  ? "\u{1F384} Rich's Life HQ \u{1F385}"
                  : "Rich's Life HQ"}
              </h1>
              {isChristmasSeason && (
                <span className="rounded-full border border-red-500/60 bg-red-950/70 px-2.5 py-0.5 text-[11px] font-bold text-red-200">
                  {'\u2744'} Holiday Mode
                </span>
              )}
            </div>
            {(() => {
              const rawQ = typeof dailyQuote === 'string' ? dailyQuote : (dailyQuote?.text || dailyQuote?.quote || '');
              const parts = rawQ.includes(' \u2014 ') ? rawQ.split(' \u2014 ') : [rawQ, ''];
              const qText = parts[0];
              const qAuthor = (typeof dailyQuote === 'object' && dailyQuote?.author) ? dailyQuote.author : (parts[1] || 'Daily Mindset');
              return (
                <p className="mt-1 text-sm italic text-emerald-500/80">
                  {'\u201C'}{qText}{'\u201D'}
                  {qAuthor && (
                    <span className="ml-2 not-italic font-semibold text-emerald-300/90">
                      {'\u2014'} {qAuthor}
                    </span>
                  )}
                </p>
              );
            })()}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowBannerCreator((prev) => !prev)}
              className={`rounded-md border px-3 py-1.5 text-xs sm:text-sm font-semibold transition ${
                showBannerCreator
                  ? 'border-sky-400 bg-sky-400 text-black'
                  : 'border-sky-500/60 bg-sky-950/50 text-sky-300 hover:bg-sky-500 hover:text-black'
              }`}
              title="Schedule a top banner with a countdown for an upcoming event or deadline"
            >
              {'\u{1F3AF}'} {showBannerCreator ? 'Close Banners' : '+ Add Banner'}
              {customBanners.length > 0 ? ` (${customBanners.length})` : ''}
            </button>
            <button
              type="button"
              onClick={requestPushPermission}
              className={`rounded-md border px-3 py-1.5 text-xs sm:text-sm font-semibold transition ${
                notifPermission === 'granted'
                  ? 'border-amber-500/50 bg-amber-950/40 text-amber-300'
                  : 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-amber-500 hover:text-amber-300'
              }`}
              title="Enable browser push notifications for upcoming scheduled tasks"
            >
              {notifPermission === 'granted'
                ? '\u{1F514} Alerts Active'
                : '\u{1F514} Enable Push Alerts'}
            </button>
            {notifPermission === 'granted' && (
              <button
                type="button"
                disabled={pushBusy}
                onClick={handleSendTestPush}
                className="rounded-md border border-sky-500/50 bg-sky-950/40 px-2.5 py-1.5 text-xs sm:text-sm font-semibold text-sky-300 transition hover:bg-sky-900/50 disabled:opacity-50"
                title="Send a test background push notification to all subscribed devices"
              >
                {pushBusy ? 'Sending...' : 'Test Push'}
              </button>
            )}
            <a
              href={buildGmailInboxUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-emerald-500/60 bg-emerald-950/50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500 hover:text-black"
              title={`Open Gmail Inbox (${GMAIL_USER})`}
            >
              {'\u{1F4E5}'} Gmail Inbox
            </a>
            <a
              href={buildGmailComposeUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-emerald-500/60 bg-emerald-950/50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500 hover:text-black"
              title={`Compose a new email in Gmail (${GMAIL_USER})`}
            >
              {'\u2709\uFE0F'} Compose Email
            </a>
            <a
              href={buildGoogleCalendarHomeUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-sky-500/60 bg-sky-950/50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-sky-300 transition hover:bg-sky-500 hover:text-black"
              title={`Open Google Calendar (${GMAIL_USER})`}
            >
              {'\u{1F4C6}'} Open GCal
            </a>
            <a
              href="https://gemini.google.com/app"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-purple-500/60 bg-purple-950/50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-purple-300 transition hover:bg-purple-500 hover:text-black"
              title="Open Google Gemini"
            >
              {'\u2728'} Gemini
            </a>
            <a
              href={DRONE_DECK_URL}
              className="rounded-md border border-cyan-500/60 bg-cyan-950/50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-cyan-300 transition hover:bg-cyan-500 hover:text-black"
              title="Open Drone Pre-Flight & Shoot-Prep Deck"
            >
              {'\u{1F6F8}'} Drone Deck
            </a>
            <button
              type="button"
              onClick={() => {
                collapseAllMenus();
                setViewMode('today');
              }}
              className={`rounded-md px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition ${
                viewMode === 'today'
                  ? 'bg-emerald-500 text-black'
                  : 'border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => {
                collapseAllMenus();
                setViewMode('calendar');
              }}
              className={`rounded-md px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition ${
                viewMode === 'calendar'
                  ? 'bg-emerald-500 text-black'
                  : 'border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              {'\u{1F4C5}'} Calendar
            </button>
            <button
              type="button"
              onClick={() => {
                collapseAllMenus();
                setViewMode('archive');
              }}
              className={`rounded-md px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition ${
                viewMode === 'archive'
                  ? 'bg-emerald-500 text-black'
                  : 'border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              Archive (14d)
            </button>
                                    <div className="mt-2 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col justify-between rounded-xl border border-emerald-700/70 bg-zinc-950/90 px-4 py-3 shadow-[0_0_20px_rgba(16,185,129,0.12)]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    {'\u{1F3E0}'} Home • San Antonio, TX
                  </span>
                  {(
                    <span className="rounded-md border border-emerald-800/80 bg-emerald-950/60 px-2 py-0.5 text-xs font-extrabold text-emerald-200">
                      {homeTemp ? homeTemp.icon + ' ' + homeTemp.temp : '--'}°F
                    </span>
                  )}
                </div>
                <span className="mt-1 font-mono text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  {formatWorldClock(liveNow, 'America/Chicago')}
                </span>
              </div>
              <div className="flex flex-col justify-between rounded-xl border border-sky-700/70 bg-zinc-950/90 px-4 py-3 shadow-[0_0_20px_rgba(56,189,248,0.12)]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-1 items-center gap-1.5 min-w-0">
                    <span className="text-xs text-sky-400 shrink-0">{'\u2708\uFE0F'}</span>
                    <select
                      value={travelCityLabel}
                      onChange={(e) => handleTravelCityChange(e.target.value)}
                      className="w-full cursor-pointer bg-transparent text-xs font-bold uppercase tracking-wider text-sky-300 outline-none truncate"
                      title="Choose Travel Clock City"
                    >
                      {TRAVEL_CITIES.map((c) => (
                        <option key={c.label} value={c.label} className="bg-zinc-900 text-white">
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  {(
                    <span className="rounded-md border border-sky-800/80 bg-sky-950/60 px-2 py-0.5 text-xs font-extrabold text-sky-200 shrink-0">
                      {travelTemp ? travelTemp.icon + ' ' + travelTemp.temp : '--'}°F
                    </span>
                  )}
                </div>
                <span className="mt-1 font-mono text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  {formatWorldClock(liveNow, activeTravelCity.tz)}
                </span>
                <span className="mt-0.5 text-xs font-semibold tracking-wide text-sky-300/90">
                  {formatWorldDate(liveNow, activeTravelCity.tz)}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* EXPANDABLE EVENT BANNER MANAGER */}
        {showBannerCreator && (
          <section className="mb-5 rounded-xl border border-sky-800/80 bg-sky-950/20 p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-sky-300">
                  {'\u{1F3AF}'} Custom Event Banner Scheduler
                </h2>
                <p className="text-xs text-zinc-400">
                  Schedule a headline banner for any future date and choose when the top countdown begins (defaults to 3 days before).
                </p>
              </div>
            </div>

            <form
              onSubmit={handleCreateBanner}
              className="grid grid-cols-1 gap-2.5 sm:grid-cols-12"
            >
              <input
                className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-sky-400 sm:col-span-5"
                placeholder="Banner headline (e.g., FLIGHT TO FT. LAUDERDALE @ 2:20 PM)..."
                value={bannerText}
                onChange={(e) => setBannerText(e.target.value)}
                required
              />
              <div className="flex items-center gap-2 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 sm:col-span-3">
                <span className="text-xs text-sky-300 shrink-0">{'\u{1F4C5}'} Date:</span>
                <input
                  type="date"
                  className="w-full bg-transparent text-sm text-white outline-none"
                  value={bannerDate}
                  onChange={(e) => setBannerDate(e.target.value)}
                  required
                />
              </div>
              <select
                aria-label="Countdown window"
                className="rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-2 text-xs sm:text-sm text-white outline-none focus:border-sky-400 sm:col-span-2"
                value={bannerWindow}
                onChange={(e) => setBannerWindow(e.target.value)}
              >
                <option value="3">3 days (default)</option>
                <option value="5">5 days before</option>
                <option value="10">10 days before</option>
                <option value="30">30 days before</option>
              </select>
              <button
                disabled={saving}
                type="submit"
                className="rounded-md bg-sky-400 px-4 py-2 text-sm font-bold text-black transition hover:bg-sky-300 disabled:opacity-50 sm:col-span-2"
              >
                {saving ? 'Saving...' : '+ Save Banner'}
              </button>
              <input
                type="text"
                inputMode="url"
                className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-sky-400 sm:col-span-12"
                placeholder="Optional link (e.g., https://www.backstage.com/casting/...)"
                value={bannerUrl}
                onChange={(e) => setBannerUrl(e.target.value)}
              />
            </form>

            {customBanners.length > 0 && (
              <div className="mt-4 border-t border-sky-900/50 pt-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-sky-400">
                  Scheduled Event Banners ({customBanners.length})
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {customBanners.map((b) => {
                    const isTodayBanner = b.daysAway === 0;
                    const isInCountdown = b.daysAway !== null && b.daysAway > 0 && b.daysAway <= (Number(b.countdownDays) || 3);
                    return (
                      <div
                        key={b.id}
                        className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs ${
                          isTodayBanner
                            ? 'border-sky-400 bg-sky-950/60 text-white'
                            : isInCountdown
                            ? 'border-amber-500/80 bg-amber-950/40 text-amber-100'
                            : 'border-zinc-800 bg-zinc-900/80 text-zinc-200'
                        }`}
                      >
                        <div>
                          <span className="font-bold text-sky-300">
                            {formatShortCalendarDate(b.dateStr)}
                            {b.daysAway !== null && b.daysAway > 0
                              ? ` (in ${b.daysAway}d)`
                              : b.daysAway === 0
                              ? ' (TODAY)'
                              : ''}
                            :
                          </span>{' '}
                          <span className="font-semibold">{b.text}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteBanner(b.id)}
                          className="ml-2 rounded px-2 py-0.5 text-zinc-400 hover:bg-red-950/60 hover:text-red-300"
                        >
                          {'\u2715'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        )}

        {/* 5-DAY WEATHER FORECAST BAR (San Antonio, TX) */}
        <section className="mb-5 rounded-xl border border-emerald-950/90 bg-zinc-950/85 px-4 py-3 backdrop-blur-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              {'\u{1F324}\uFE0F'} San Antonio 5-Day Forecast
            </span>
            {weatherLoading && (
              <span className="text-[11px] text-zinc-500">Loading forecast...</span>
            )}
          </div>
          {forecast.length > 0 ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {forecast.map((day, idx) => {
                const meta = getWeatherMeta(day.code);
                const label = idx === 0 ? 'Today' : formatShortCalendarDate(day.dateStr);
                return (
                  <div
                    key={day.dateStr}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 ${
                      idx === 0
                        ? 'border-emerald-700/70 bg-emerald-950/30'
                        : 'border-zinc-800/80 bg-zinc-900/50'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-zinc-200">{label}</p>
                      <p className="text-[11px] text-zinc-400">
                        {meta.label}
                        {day.rain > 0 ? ` \u2022 ${day.rain}%` : ''}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-lg leading-none">{meta.icon}</span>
                      <p className="mt-0.5 text-xs font-bold text-white">
                        {day.high}°{' '}
                        <span className="font-normal text-zinc-400">/ {day.low}°</span>
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : !weatherLoading ? (
            <p className="text-xs text-zinc-500">Weather forecast unavailable right now.</p>
          ) : null}
        </section>

        {viewMode === 'archive' ? (
          <section className="rounded-xl border border-purple-900/60 bg-purple-950/15 p-5">
            <h2 className="mb-4 text-base font-semibold text-purple-200">
              Completed Archive (Last 14 Days)
            </h2>
            {archive14dItems.length === 0 ? (
              <p className="text-sm text-zinc-400">No archived tasks in the last 14 days.</p>
            ) : (
              <div className="space-y-2.5">
                {archive14dItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-lg border border-purple-900/40 bg-zinc-950/80 p-3"
                  >
                    <div>
                      <p className="font-medium text-zinc-200 line-through">{item.cleanTitle}</p>
                      {item.details && (
                        <p className="mt-1 whitespace-pre-wrap text-xs text-zinc-400">
                          {item.details}
                        </p>
                      )}
                      <div className="mt-1 flex flex-wrap gap-2 text-xs text-zinc-500">
                        <span>{item.actualCategory || 'Personal'}</span>
                        <span>{'\u2022'}</span>
                        <span>Completed: {formatDateTime(item.completed_at)}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleCompleted(item)}
                      className="rounded border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-700"
                    >
                      Reopen
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : viewMode === 'calendar' ? (
          /* --- BUILT-IN INTERACTIVE CALENDAR VIEW --- */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-4">
              <section className="rounded-xl border border-emerald-950 bg-zinc-950/85 backdrop-blur-sm p-4 sm:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="text-xl font-bold text-emerald-400">
                        {calendarSubMode === 'week'
                          ? `Week View (${selectedCalendarDate || todayStr})`
                          : calendarMonthDate
                          ? new Date(calendarMonthDate).toLocaleDateString('en-US', {
                              month: 'long',
                              year: 'numeric',
                            })
                          : 'Loading...'}
                      </h2>

                      <div className="flex rounded-lg border border-zinc-800 bg-zinc-900 p-0.5">
                        <button
                          type="button"
                          onClick={() => setCalendarSubMode('month')}
                          className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                            calendarSubMode === 'month'
                              ? 'bg-emerald-500 text-black'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          Month
                        </button>
                        <button
                          type="button"
                          onClick={() => setCalendarSubMode('week')}
                          className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                            calendarSubMode === 'week'
                              ? 'bg-emerald-500 text-black'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          Week
                        </button>
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-zinc-400">
                      Showing scheduled open items only (Limbo items are hidden). Click any date to inspect or schedule tasks.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={goToPrevPeriod}
                      className="rounded border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                    >
                      {'\u2190'} Prev
                    </button>
                    <button
                      type="button"
                      onClick={goToCurrentPeriod}
                      className="rounded border border-emerald-700 bg-emerald-950/60 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/60"
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={goToNextPeriod}
                      className="rounded border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                    >
                      Next {'\u2192'}
                    </button>
                  </div>
                </div>

                {/* Weekday Headers */}
                <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-bold uppercase tracking-wider text-emerald-500/80 mb-2">
                  <div>Sun</div>
                  <div>Mon</div>
                  <div>Tue</div>
                  <div>Wed</div>
                  <div>Thu</div>
                  <div>Fri</div>
                  <div>Sat</div>
                </div>

                {/* Days Grid */}
                <div className={`grid grid-cols-7 gap-1.5 ${calendarSubMode === 'week' ? 'grid-rows-1' : ''}`}>
                  {calendarCells.map((cell) => {
                    const cellItems = itemsByDateMap[cell.dateStr] || [];
                    const cellBanners = bannersByDateMap[cell.dateStr] || [];
                    const isToday = cell.dateStr === todayStr;
                    const isSelected = cell.dateStr === selectedCalendarDate;
                    const hasOverdue = cellItems.some((i) => i.status === 'overdue');

                    return (
                      <div
                        key={cell.dateStr}
                        onClick={() => {
                          setSelectedCalendarDate(cell.dateStr);
                          setForm((f) => ({ ...f, due_date: cell.dateStr }));
                          setBannerDate(cell.dateStr);
                        }}
                        className={`${
                          calendarSubMode === 'week' ? 'min-h-[220px]' : 'min-h-[88px] sm:min-h-[110px]'
                        } cursor-pointer rounded-lg border p-1.5 sm:p-2 transition flex flex-col justify-between ${
                          isSelected
                            ? 'border-emerald-400 bg-emerald-950/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                            : isToday
                            ? 'border-emerald-700/80 bg-zinc-900/90'
                            : cell.inCurrentMonth
                            ? 'border-zinc-800/80 bg-zinc-900/40 hover:border-zinc-700'
                            : 'border-zinc-900 bg-zinc-950/40 opacity-45'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                              isToday
                                ? 'bg-emerald-500 text-black'
                                : isSelected
                                ? 'text-emerald-300'
                                : 'text-zinc-300'
                            }`}
                          >
                            {cell.dayNumber}
                          </span>
                          {(cellItems.length > 0 || cellBanners.length > 0) && (
                            <span
                              className={`rounded px-1.5 py-0.2 text-[10px] font-bold ${
                                hasOverdue
                                  ? 'bg-red-600 text-white'
                                  : cellBanners.length > 0
                                  ? 'bg-sky-500 text-black'
                                  : 'bg-zinc-800 text-emerald-300'
                              }`}
                            >
                              {cellItems.length + cellBanners.length}
                            </span>
                          )}
                        </div>

                        <div className="mt-1 space-y-1 overflow-hidden">
                          {cellBanners.map((b) => (
                            <div
                              key={b.id}
                              className="truncate rounded border border-sky-400 bg-sky-950/90 px-1 py-0.5 text-[10px] font-extrabold text-sky-200"
                              title={`BANNER: ${b.text}`}
                            >
                              {'\u{1F3AF}'} {b.text}
                            </div>
                          ))}
                          {cellItems.slice(0, calendarSubMode === 'week' ? 8 : 3).map((it) => {
                            const isItemOverdue = it.status === 'overdue';
                            return (
                              <div
                                key={it.id}
                                className={`truncate rounded px-1 py-0.5 text-[10px] font-medium ${
                                  isItemOverdue
                                    ? 'bg-red-950/80 text-red-200 border border-red-700/60'
                                    : it.isUrgent
                                    ? 'bg-orange-950/90 text-orange-200 border border-orange-500/80'
                                    : it.isJob
                                    ? 'bg-emerald-900/90 text-emerald-100 border border-emerald-400/80 font-bold'
                                    : it.entryTypeTag === 'event'
                                    ? 'bg-amber-950/70 text-amber-300 border border-amber-700/40'
                                    : 'bg-emerald-950/70 text-emerald-300'
                                }`}
                                title={it.cleanTitle}
                              >
                                {it.dueTime ? `${it.dueTime} ` : ''}
                                {it.cleanTitle}
                              </div>
                            );
                          })}
                          {cellItems.length > (calendarSubMode === 'week' ? 8 : 3) && (
                            <div className="text-[10px] font-semibold text-zinc-400 pl-1">
                              +{cellItems.length - (calendarSubMode === 'week' ? 8 : 3)} more
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Right Column: Selected Day Inspector + Quick Add */}
            <div className="space-y-6">
              <section className="rounded-xl border border-emerald-950 bg-zinc-950/85 backdrop-blur-sm p-5">
                <div className="mb-3 flex items-center justify-between border-b border-zinc-800 pb-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                      Selected Date
                    </p>
                    <h3 className="text-lg font-bold text-white">
                      {formatDueBadge(selectedCalendarDate || todayStr, todayStr, tomorrowStr)}
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-emerald-950 border border-emerald-800 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                    {selectedDayItems.length} {selectedDayItems.length === 1 ? 'Open Entry' : 'Open Entries'}
                  </span>
                  </div>
                </div>

                {selectedDayBanners.length > 0 && (
                  <div className="mb-3 space-y-1.5">
                    {selectedDayBanners.map((b) => (
                      <div
                        key={b.id}
                        className="flex items-center justify-between rounded-lg border border-sky-400 bg-sky-950/60 px-3 py-2 text-xs text-sky-100"
                      >
                        <span className="font-bold">{'\u{1F3AF}'} {b.text}</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteBanner(b.id)}
                          className="ml-2 text-sky-300 hover:text-red-300"
                        >
                          {'\u2715'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mb-4 space-y-2 max-h-[480px] overflow-y-auto pr-1">
                  {selectedDayItems.length === 0 ? (
                    <p className="text-xs text-zinc-500 py-4 text-center border border-dashed border-zinc-800 rounded-lg">
                      No open entries scheduled for this day. Use the form below to add one!
                    </p>
                  ) : (
                    selectedDayItems.map((item) => {
                      const isOverdue = item.status === 'overdue';
                      return (
                        <div
                          key={item.id}
                          className={`rounded-lg border p-2.5 ${
                            isOverdue
                              ? 'border-red-600/80 bg-red-950/30'
                              : item.isUrgent
                              ? 'border-orange-500/80 bg-orange-950/25'
                              : item.isJob
                              ? 'border-emerald-400/80 bg-emerald-950/30'
                              : 'border-zinc-800 bg-zinc-900/60'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2.5">
                              <input
                                type="checkbox"
                                checked={false}
                                onChange={() => toggleCompleted(item)}
                                className="mt-1 h-4 w-4 cursor-pointer accent-emerald-500"
                                title="Check off to complete and remove from calendar"
                              />
                              <div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="rounded bg-amber-500/10 border border-amber-500/30 px-1.5 py-0.2 text-[9px] font-bold text-amber-300 uppercase">
                                    {item.entryTypeTag}
                                  </span>
                                  <p
                                    className={`text-sm font-semibold ${
                                      isOverdue ? 'text-red-200' : 'text-white'
                                    }`}
                                  >
                                    {item.cleanTitle}
                                  </p>
                                  {isOverdue && (
                                    <span className="rounded bg-red-600 px-1.5 py-0.2 text-[9px] font-extrabold uppercase text-white">
                                      OVERDUE
                                    </span>
                                  )}
                                </div>
                                <div className="mt-1">
                                  <PriorityBadge priority={item.displayPriority} />
                                </div>
                                <p className="mt-0.5 text-xs text-emerald-400">
                                  {item.dueTime
                                    ? `\u23F0 ${formatDueBadge(item.fullDueDateTime, todayStr, tomorrowStr)}`
                                    : '\u{1F4C5} All Day'}
                                  {item.dueTime && item.alertMins !== 'none' && (
                                    <span className="ml-1.5 text-amber-300">
                                      {'\u2022 \u{1F514}'} {formatAlertLabel(item.alertMins)}
                                    </span>
                                  )}
                                </p>
                                {item.details && (
                                  <p className="mt-1 text-xs text-zinc-400 whitespace-pre-wrap">
                                    {item.details}
                                  </p>
                                )}
                                <div className="mt-1.5 flex flex-wrap gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setSnoozingId(snoozingId === item.id ? null : item.id)}
                                    className="rounded border border-amber-600/80 bg-amber-950/60 px-2 py-0.5 text-[10px] font-semibold text-amber-200 hover:bg-amber-800/60"
                                    title="Snooze entry (+1h, +3h, Tomorrow, or To Limbo)"
                                  >
                                    {'\u{1F4A4}'} Snooze
                                  </button>
                                  <a
                                    href={buildGoogleCalendarEventUrl(item, todayStr)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="rounded border border-sky-800 bg-sky-950/50 px-2 py-0.5 text-[10px] font-semibold text-sky-300 hover:bg-sky-800/60"
                                  >
                                    + GCal
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => openEmailCustomizer(item)}
                                    className="rounded border border-emerald-800 bg-emerald-950/50 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 hover:bg-emerald-800/60"
                                  >
                                    {'\u2709\uFE0F'} Email
                                  </button>
                                  <button
                                    onClick={() => deleteItem(item.id)}
                                    className="rounded border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[10px] text-red-400 hover:bg-red-950/50"
                                  >
                                    Delete
                                  </button>
                                </div>

                                {snoozingId === item.id && (
                                  <div className="mt-2 flex flex-wrap items-center gap-1 rounded border border-amber-500/60 bg-amber-950/80 p-2 text-[11px]">
                                    <span className="font-bold text-amber-300 w-full mb-1">
                                      {'\u{1F4A4}'} Snooze Until:
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => snoozeItem(item, '1h')}
                                      className="rounded bg-zinc-800 px-2 py-1 text-amber-200 hover:bg-zinc-700"
                                    >
                                      +1 Hour
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => snoozeItem(item, '3h')}
                                      className="rounded bg-zinc-800 px-2 py-1 text-amber-200 hover:bg-zinc-700"
                                    >
                                      +3 Hours
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => snoozeItem(item, 'tomorrow')}
                                      className="rounded bg-zinc-800 px-2 py-1 text-amber-200 hover:bg-zinc-700"
                                    >
                                      Tomorrow
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => snoozeItem(item, 'limbo')}
                                      className="rounded bg-purple-900 px-2 py-1 text-purple-200 hover:bg-purple-800"
                                    >
                                      To Limbo
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setSnoozingId(null)}
                                      className="ml-auto text-zinc-400 hover:text-white px-1"
                                    >
                                      {'\u2715'}
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Quick Add Form for Selected Calendar Date */}
                <form onSubmit={addItem} className="space-y-2.5 border-t border-zinc-800 pt-4">
                  <p className="text-xs font-semibold text-emerald-400">
                    + Schedule on {selectedCalendarDate || todayStr}
                  </p>
                  <input
                    className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
                    placeholder="Title..."
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    required
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      className="rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-semibold text-amber-300 outline-none"
                      value={form.entry_type}
                      onChange={(e) => setForm((f) => ({ ...f, entry_type: e.target.value }))}
                    >
                      {ENTRY_TYPES.map((et) => (
                        <option key={et.value} value={et.value}>
                          {et.label}
                        </option>
                      ))}
                    </select>
                    <select
                      className="rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-white outline-none"
                      value={form.category}
                      onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    >
                      {availableCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center justify-between gap-1.5 rounded-md border border-emerald-800/70 bg-zinc-900 px-2.5 py-1.5">
                      <span className="text-[10px] font-semibold text-emerald-400 shrink-0">
                        {'\u23F0'} Time:
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((f) => ({
                            ...f,
                            all_day: true,
                            due_time: '',
    end_time: '',
                            alert_mins: 'none',
                          }))
                        }
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase transition ${
                          form.all_day
                            ? 'bg-emerald-500 text-black'
                            : 'bg-zinc-800 text-zinc-400 hover:text-white'
                        }`}
                      >
                        ALL DAY
                      </button>
                      <input
                        type="time"
                        className="w-full bg-transparent text-xs text-white outline-none"
                        value={form.due_time}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            due_time: e.target.value,
                            all_day: !e.target.value,
                          }))
                        }
                      />
                    </div>
                    {!form.all_day && form.due_time && (
                      <select
                        className="rounded-md border border-amber-700/70 bg-zinc-900 px-2.5 py-1.5 text-xs text-amber-300 outline-none"
                        value={form.alert_mins}
                        onChange={(e) => setForm((f) => ({ ...f, alert_mins: e.target.value }))}
                      >
                        {ALERT_OPTIONS.map((ao) => (
                          <option key={ao.value} value={ao.value}>
                            {ao.label}
                          </option>
                        ))}
                      </select>
                    )}
                    <select
                      className="rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-white outline-none"
                      value={form.priority}
                      onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
                    >
                      {PRIORITY_OPTIONS.map((po) => (
                        <option key={po.value} value={po.value}>
                          {po.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-white placeholder-zinc-500 outline-none"
                    placeholder="Notes or details (optional)..."
                    value={form.details}
                    onChange={(e) => setForm((f) => ({ ...f, details: e.target.value }))}
                  />
                  <button
                    disabled={saving}
                    type="submit"
                    className="w-full rounded-md bg-emerald-500 py-2 text-xs font-bold text-black transition hover:bg-emerald-400 disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Add to Calendar'}
                  </button>
                </form>
              </section>
            </div>
          </div>
        ) : (
          /* --- STANDARD DASHBOARD VIEW --- */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Left Main Column: Progress -> Add Entry -> Tabs -> Open Entries -> Completed -> Limbo */}
            <div className="lg:col-span-2 space-y-6">
              <section className="rounded-xl border border-emerald-950 bg-zinc-950/85 backdrop-blur-sm p-5 shadow-[0_0_25px_rgba(16,185,129,0.05)]">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-5 shrink-0">
                    <ProgressRing
                      percent={progress}
                      done={todayDoneCount}
                      total={todayTotalCount}
                    />
                    <div>
                      <p className="text-xs font-medium text-emerald-400">
                        Daily Progress (Scheduled Today)
                      </p>
                      <p className="mt-0.5 text-lg font-bold text-white">
                        {todayDoneCount} done, {todayLeftCount} left
                      </p>
                    </div>
                  </div>

                  {activeBlockTasks.length > 0 && (
                    <div className="flex-1 sm:max-w-md rounded-xl border border-amber-400/80 bg-amber-950/45 px-4 py-3 shadow-[0_0_25px_rgba(245,158,11,0.4)]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-amber-300">
                          <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse shadow-[0_0_8px_#fbbf24]" />
                          Active Time Block
                        </span>
                        <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                          {formatBlockTime12h(activeBlockTasks[0].dueTime)}
                          {activeBlockTasks[0].endTime
                            ? ` \u2013 ${formatBlockTime12h(activeBlockTasks[0].endTime)}`
                            : ''}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <p className="truncate text-sm sm:text-base font-bold text-white">
                          {activeBlockTasks[0].cleanTitle}
                        </p>
                        <button
                          type="button"
                          onClick={() => toggleCompleted(activeBlockTasks[0])}
                          className="shrink-0 rounded-md border border-emerald-400/60 bg-emerald-500/20 px-2.5 py-1 text-[11px] font-extrabold text-emerald-200 transition hover:bg-emerald-500/35"
                          title="Mark active block complete"
                        >
                          {'\u2713'} Done
                        </button>
                      </div>
                      {activeBlockTasks.length > 1 && (
                        <p className="mt-0.5 text-[11px] font-medium text-amber-300/80">
                          +{activeBlockTasks.length - 1} more active block{activeBlockTasks.length > 2 ? 's' : ''}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </section>

              {/* Collapsible Add Task Bar — Defaults to Hidden */}
              <section className="rounded-xl border border-emerald-950 bg-zinc-950/85 backdrop-blur-sm">
                <div className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-emerald-400">
                      {'\u2795'} Add New Entry
                    </h2>
                    {!showEntryForm && (
                      <span className="text-xs text-zinc-500">
                        (Hidden — click Show to add an entry)
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowEntryForm((prev) => !prev)}
                    className="rounded border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-emerald-300 transition hover:bg-zinc-800"
                  >
                    {showEntryForm ? 'Hide' : '+ Show Entry Form'}
                  </button>
                </div>

                {showEntryForm && (
                  <div className="border-t border-emerald-950/80 p-3.5">
                    <form
                      onSubmit={addItem}
                      className="grid grid-cols-1 gap-2.5 sm:grid-cols-12"
                    >
                      <input
                        className="rounded-md border border-zinc-800 bg-zinc-900/90 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500 sm:col-span-5"
                        placeholder="Add an entry..."
                        value={form.title}
                        onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                        required
                      />

                      <select
                        className="rounded-md border border-zinc-800 bg-zinc-900/90 px-3 py-2 text-sm text-amber-300 font-semibold outline-none focus:border-emerald-500 sm:col-span-2"
                        value={form.entry_type}
                        onChange={(e) => setForm((f) => ({ ...f, entry_type: e.target.value }))}
                      >
                        {ENTRY_TYPES.map((et) => (
                          <option key={et.value} value={et.value}>
                            {et.label}
                          </option>
                        ))}
                      </select>

                      <select
                        className="rounded-md border border-zinc-800 bg-zinc-900/90 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500 sm:col-span-2"
                        value={form.category}
                        onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                      >
                        {availableCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>

                      <select
                        className="rounded-md border border-zinc-800 bg-zinc-900/90 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500 sm:col-span-3"
                        value={form.priority}
                        onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
                      >
                        {PRIORITY_OPTIONS.map((po) => (
                          <option key={po.value} value={po.value}>
                            {po.label}
                          </option>
                        ))}
                      </select>

                      <textarea
                        rows={2}
                        className="rounded-md border border-zinc-800 bg-zinc-900/90 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500 sm:col-span-12"
                        placeholder="Additional details or notes (optional)..."
                        value={form.details}
                        onChange={(e) => setForm((f) => ({ ...f, details: e.target.value }))}
                      />

                      <div className="flex flex-wrap items-center gap-2 rounded-md border border-emerald-800/80 bg-zinc-900/90 px-3 py-2 sm:col-span-12">
                        <span className="text-xs font-semibold text-emerald-400 shrink-0">
                          {'\u23F0'} Time:
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              all_day: true,
                              due_time: '',
    end_time: '',
                              alert_mins: 'none',
                            }))
                          }
                          className={`rounded px-2 py-0.5 text-[11px] font-extrabold uppercase transition shrink-0 ${
                            form.all_day
                              ? 'bg-emerald-500 text-black shadow'
                              : 'border border-zinc-700 bg-zinc-800 text-zinc-400 hover:text-white'
                          }`}
                          title="Schedule as an All-Day entry"
                        >
                          ALL DAY
                        </button>
                        <input
                          type="time"
                          className="w-auto min-w-[125px] rounded border border-zinc-800 bg-zinc-950/70 px-2 py-1 text-xs sm:text-sm text-white outline-none focus:border-emerald-500"
                          value={form.due_time}
                          onChange={(e) => {
                            const val = e.target.value;
                            setForm((f) => ({
                              ...f,
                              due_time: val,
                              end_time: val ? (f.end_time && f.end_time > val ? f.end_time : addOneHourToTime(val)) : '',
                              all_day: !val,
                            }));
                          }}
                          title="Start time (automatically switches off ALL DAY)"
                        />
                        <span className="text-[10px] font-bold text-zinc-500 shrink-0">to</span>
                        <input
                          type="time"
                          className="w-auto min-w-[125px] rounded border border-zinc-800 bg-zinc-950/70 px-2 py-1 text-xs sm:text-sm text-emerald-300 outline-none focus:border-emerald-500"
                          value={form.end_time || ''}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              end_time: e.target.value,
                              all_day: !f.due_time && !e.target.value,
                            }))
                          }
                          title="End time (overdue alert fires after this time)"
                        />
                      </div>

                      <select
                        disabled={form.all_day || !form.due_time}
                        className={`rounded-md border px-2.5 py-2 text-xs font-semibold outline-none sm:col-span-3 ${
                          form.all_day || !form.due_time
                            ? 'border-zinc-800 bg-zinc-900/40 text-zinc-600 cursor-not-allowed'
                            : 'border-amber-700/80 bg-zinc-900/90 text-amber-300 focus:border-amber-500'
                        }`}
                        value={form.all_day ? 'none' : form.alert_mins}
                        onChange={(e) => setForm((f) => ({ ...f, alert_mins: e.target.value }))}
                        title="Pick a time above to enable push notification alerts"
                      >
                        {ALERT_OPTIONS.map((ao) => (
                          <option key={ao.value} value={ao.value}>
                            {ao.label}
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center justify-between gap-1 rounded-md border border-zinc-800 bg-zinc-900/90 px-2 py-1.5 sm:col-span-3">
                        <input
                          type="date"
                          className="w-full bg-transparent text-xs text-white outline-none"
                          value={form.due_date}
                          onChange={(e) => setForm((f) => ({ ...f, due_date: e.target.value }))}
                          title="Scheduled Date (defaults to Today)"
                        />
                      </div>

                      <select
                        className="rounded-md border border-zinc-800 bg-zinc-900/90 px-2.5 py-2 text-xs text-emerald-300 outline-none focus:border-emerald-500 sm:col-span-3"
                        value={form.recurrence}
                        onChange={(e) => setForm((f) => ({ ...f, recurrence: e.target.value }))}
                      >
                        {RECURRENCE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>

                      {form.recurrence === 'custom' ? (
                        <div className="flex items-center gap-1 sm:col-span-1">
                          <input
                            type="number"
                            min="1"
                            max="365"
                            className="w-full rounded-md border border-zinc-800 bg-zinc-900/90 px-2 py-2 text-sm text-white outline-none focus:border-emerald-500"
                            value={form.custom_days}
                            onChange={(e) =>
                              setForm((f) => ({ ...f, custom_days: e.target.value }))
                            }
                            placeholder="Days"
                          />
                        </div>
                      ) : null}

                      <button
                        disabled={saving}
                        className={`rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-black transition hover:bg-emerald-400 disabled:opacity-50 ${
                          form.recurrence === 'custom' ? 'sm:col-span-1' : 'sm:col-span-3'
                        }`}
                        type="submit"
                      >
                        {saving ? '...' : 'Add'}
                      </button>
                    </form>
                  </div>
                )}
              </section>

              {/* TAB NAVIGATION */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  <TabButton
                    active={activeTab === 'today'}
                    onClick={() => {
                      collapseAllMenus();
                      setActiveTab('today');
                    }}
                    label="Today"
                  />
                  <TabButton
                    active={activeTab === 'tomorrow'}
                    onClick={() => {
                      collapseAllMenus();
                      setActiveTab('tomorrow');
                    }}
                    label="Tomorrow"
                  />
                  <TabButton
                    active={activeTab === 'rotw'}
                    onClick={() => {
                      collapseAllMenus();
                      setActiveTab('rotw');
                    }}
                    label="R.O.T.W."
                  />
                  <TabButton
                    active={activeTab === 'weekend'}
                    onClick={() => {
                      collapseAllMenus();
                      setActiveTab('weekend');
                    }}
                    label="Weekend"
                  />
                  <TabButton
                    active={activeTab === 'nextweek'}
                    onClick={() => {
                      collapseAllMenus();
                      setActiveTab('nextweek');
                    }}
                    label="Next Week"
                  />
                  <TabButton
                    active={activeTab === 'later'}
                    onClick={() => {
                      collapseAllMenus();
                      setActiveTab('later');
                    }}
                    label="Later"
                  />
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <span className="text-emerald-500">Filter:</span>
                  <select
                    value={categoryFilter}
                    onChange={(e) => {
                      collapseAllMenus();
                      setCategoryFilter(e.target.value);
                    }}
                    className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-sm text-zinc-200 outline-none focus:border-emerald-500"
                  >
                    <option value="All Categories">All Categories</option>
                    {availableCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <section className="rounded-xl border border-emerald-950 bg-zinc-950/85 backdrop-blur-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-950/80 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-emerald-400">Open Entries</h2>
                    {(() => {
                      const routineCount = normalizedItems.filter((i) => {
                        if (i.status === 'completed' || i.inLimbo) return false;
                        if (!i.recurrenceType || i.recurrenceType === 'none') return false;
                        const dPart = i.due_date ? i.due_date.slice(0, 10) : '';
                        return Boolean(dPart && dPart <= todayStr);
                      }).length;
                      return (
                        <button
                          type="button"
                          disabled={saving || routineCount === 0}
                          onClick={handleSkipTodaysRoutines}
                          className="rounded-full border border-amber-500/40 bg-amber-950/60 px-2.5 py-0.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-900/60 disabled:cursor-not-allowed disabled:opacity-40"
                          title={
                            routineCount > 0
                              ? "Move today's (and overdue) recurring tasks to their next scheduled day without marking them done"
                              : "No recurring tasks due today"
                          }
                        >
                          {'\u{1F6CB}\uFE0F'} Day Off ({routineCount > 0 ? `Skip ${routineCount}` : '0 due'})
                        </button>
                      );
                    })()}
                  </div>
                    <span className="rounded-full border border-emerald-800/60 bg-emerald-950/70 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                      {visibleItems.length}
                    </span>
                  </div>

                  {activeTab === 'today' && dueTodayItems.length > 0 && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={moveAllTodayToLimbo}
                      className="rounded-md border border-purple-500/80 bg-purple-950/70 px-3.5 py-1 text-xs font-extrabold tracking-wider text-purple-200 shadow-[0_0_12px_rgba(168,85,247,0.25)] transition hover:bg-purple-600 hover:text-white disabled:opacity-50"
                      title="Sweep all of today's open entries into Limbo at once"
                    >
                      NOVEMBER
                    </button>
                  )}
                </div>

                {loading ? (
                  <p className="p-4 text-sm text-zinc-400">Loading entries...</p>
                ) : visibleItems.length === 0 ? (
                  <p className="p-4 text-sm text-zinc-400">No open entries in this view.</p>
                ) : (
                  <div className="divide-y divide-emerald-950/60">
                    {visibleItems.map((item) => {
                      const isOverdue = item.status === 'overdue';

                      return (
                        <div
                          key={item.id}
                          className={`p-4 transition ${
                            isOverdue
                              ? 'border-l-4 border-l-red-500 bg-red-950/35 shadow-[inset_0_0_25px_rgba(239,68,68,0.15)]'
                              : item.isUrgent
                              ? 'border-l-4 border-l-orange-500 bg-orange-950/20'
                              : item.isJob
                              ? 'border-l-4 border-l-emerald-400 bg-emerald-950/20'
                              : ''
                          }`}
                        >
                          {editingId === item.id ? (
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-6">
                              <input
                                className="rounded border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-white sm:col-span-2"
                                value={editForm.title}
                                onChange={(e) =>
                                  setEditForm((f) => ({ ...f, title: e.target.value }))
                                }
                                placeholder="Title"
                              />

                              <select
                                className="rounded border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-amber-300 font-semibold sm:col-span-1"
                                value={editForm.entry_type}
                                onChange={(e) =>
                                  setEditForm((f) => ({ ...f, entry_type: e.target.value }))
                                }
                              >
                                {ENTRY_TYPES.map((et) => (
                                  <option key={et.value} value={et.value}>
                                    {et.label}
                                  </option>
                                ))}
                              </select>

                              <select
                                className="rounded border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-white sm:col-span-1"
                                value={editForm.category}
                                onChange={(e) =>
                                  setEditForm((f) => ({ ...f, category: e.target.value }))
                                }
                              >
                                {availableCategories.map((cat) => (
                                  <option key={cat} value={cat}>
                                    {cat}
                                  </option>
                                ))}
                              </select>

                              <select
                                className="rounded border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-white sm:col-span-2"
                                value={editForm.priority}
                                onChange={(e) =>
                                  setEditForm((f) => ({ ...f, priority: e.target.value }))
                                }
                              >
                                {PRIORITY_OPTIONS.map((po) => (
                                  <option key={po.value} value={po.value}>
                                    {po.label}
                                  </option>
                                ))}
                              </select>

                              <textarea
                                rows={2}
                                className="rounded border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-white placeholder-zinc-500 sm:col-span-6"
                                placeholder="Details or notes..."
                                value={editForm.details}
                                onChange={(e) =>
                                  setEditForm((f) => ({ ...f, details: e.target.value }))
                                }
                              />

                              <div className="flex items-center gap-1.5 rounded border border-emerald-700/70 bg-zinc-900 px-2.5 py-1.5 sm:col-span-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditForm((f) => ({
                                      ...f,
                                      all_day: true,
                                      due_time: '',
    end_time: '',
                                      alert_mins: 'none',
                                    }))
                                  }
                                  className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase transition shrink-0 ${
                                    editForm.all_day
                                      ? 'bg-emerald-500 text-black'
                                      : 'bg-zinc-800 text-zinc-400 hover:text-white'
                                  }`}
                                >
                                  ALL DAY
                                </button>
                                <input
                                  type="time"
                                  className="w-full bg-transparent text-xs sm:text-sm text-white outline-none"
                                  value={editForm.due_time || ''}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setEditForm((f) => ({
                                      ...f,
                                      due_time: val,
                                      end_time: val ? (f.end_time && f.end_time > val ? f.end_time : addOneHourToTime(val)) : '',
                                      all_day: !val,
                                    }));
                                  }}
                                  title="Start time"
                                />
                                <span className="text-[10px] font-bold text-zinc-500 shrink-0">to</span>
                                <input
                                  type="time"
                                  className="w-full bg-transparent text-xs sm:text-sm text-emerald-300 outline-none"
                                  value={editForm.end_time || ''}
                                  onChange={(e) =>
                                    setEditForm((f) => ({
                                      ...f,
                                      end_time: e.target.value,
                                      all_day: !f.due_time && !e.target.value,
                                    }))
                                  }
                                  title="End time"
                                />
                              </div>

                              <select
                                disabled={editForm.all_day || !editForm.due_time}
                                className="rounded border border-amber-700/70 bg-zinc-900 px-2.5 py-1.5 text-xs text-amber-300 sm:col-span-1 disabled:opacity-40"
                                value={editForm.all_day ? 'none' : editForm.alert_mins}
                                onChange={(e) =>
                                  setEditForm((f) => ({ ...f, alert_mins: e.target.value }))
                                }
                              >
                                {ALERT_OPTIONS.map((ao) => (
                                  <option key={ao.value} value={ao.value}>
                                    {ao.label}
                                  </option>
                                ))}
                              </select>

                              <div className="flex items-center gap-1.5 rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 sm:col-span-1">
                                <input
                                  type="date"
                                  className="w-full bg-transparent text-xs text-white outline-none"
                                  value={editForm.due_date || ''}
                                  onChange={(e) =>
                                    setEditForm((f) => ({ ...f, due_date: e.target.value }))
                                  }
                                />
                              </div>

                              <select
                                className="rounded border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-emerald-300 sm:col-span-2"
                                value={editForm.recurrence}
                                onChange={(e) =>
                                  setEditForm((f) => ({ ...f, recurrence: e.target.value }))
                                }
                              >
                                {RECURRENCE_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                              {editForm.recurrence === 'custom' && (
                                <input
                                  type="number"
                                  min="1"
                                  max="365"
                                  className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm text-white sm:col-span-1"
                                  value={editForm.custom_days}
                                  onChange={(e) =>
                                    setEditForm((f) => ({
                                      ...f,
                                      custom_days: e.target.value,
                                    }))
                                  }
                                />
                              )}
                              <div className="flex gap-2 sm:col-span-6">
                                <button
                                  onClick={() => saveEdit(item.id)}
                                  className="rounded bg-emerald-500 px-3 py-1 text-xs font-semibold text-black hover:bg-emerald-400"
                                >
                                  Save
                                </button>
                                <button
                                  onClick={() => setEditingId(null)}
                                  className="rounded bg-zinc-800 px-3 py-1 text-xs text-zinc-200 hover:bg-zinc-700"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                              <div className="flex items-start gap-3">
                                <input
                                  type="checkbox"
                                  checked={item.status === 'completed'}
                                  onChange={() => toggleCompleted(item)}
                                  className="mt-1 h-4 w-4 cursor-pointer rounded border-zinc-700 accent-emerald-500"
                                />
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded bg-amber-500/10 border border-amber-500/30 px-1.5 py-0.5 text-[10px] font-bold text-amber-300 uppercase tracking-wider">
                                      {item.entryTypeTag}
                                    </span>
                                    <p
                                      className={`font-semibold ${
                                        isOverdue ? 'text-red-200' : 'text-zinc-100'
                                      }`}
                                    >
                                      {item.cleanTitle}
                                    </p>

                                    {isOverdue && (
                                      <span className="animate-pulse rounded-md border border-red-500 bg-red-600/90 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-white shadow-[0_0_12px_rgba(239,68,68,0.6)]">
                                        {'\u26A0\uFE0F'} OVERDUE; YOU ARE SLACKING
                                      </span>
                                    )}
                                  </div>

                                  {item.details && (
                                    <p
                                      className={`mt-1 whitespace-pre-wrap rounded border px-2.5 py-1.5 text-xs ${
                                        isOverdue
                                          ? 'border-red-800/70 bg-red-950/50 text-red-200'
                                          : 'border-zinc-800/80 bg-zinc-900/60 text-zinc-300'
                                      }`}
                                    >
                                      {item.details}
                                    </p>
                                  )}

                                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                    <span className="rounded border border-emerald-800/80 bg-emerald-950/60 px-2 py-0.5 text-xs text-emerald-300">
                                      {item.actualCategory || 'Personal'}
                                    </span>
                                    <PriorityBadge priority={item.displayPriority} />
                                    <span
                                      className={`rounded border px-2 py-0.5 text-xs font-medium ${
                                        isOverdue
                                          ? 'border-red-500 bg-red-950/90 text-red-200'
                                          : item.dueTime
                                          ? 'border-emerald-700/80 bg-emerald-950/50 text-emerald-200'
                                          : 'border-zinc-800 bg-zinc-900 text-zinc-300'
                                      }`}
                                    >
                                      {item.dueTime
                                        ? `\u23F0 Scheduled: ${formatDueBadge(
                                            item.fullDueDateTime,
                                            todayStr,
                                            tomorrowStr
                                          )}${item.endTime ? ` \u2013 ${formatBlockTime12h(item.endTime)}` : ''}`
                                        : `\u{1F4C5} ${formatDueBadge(
                                            item.fullDueDateTime,
                                            todayStr,
                                            tomorrowStr
                                          )} \u2022 All Day`}
                                    </span>
                                    {item.dueTime && item.alertMins !== 'none' && (
                                      <span className="rounded border border-amber-700/80 bg-amber-950/60 px-2 py-0.5 text-xs font-semibold text-amber-300">
                                        {'\u{1F514}'} {formatAlertLabel(item.alertMins)}
                                      </span>
                                    )}
                                    {item.recurrenceType !== 'none' && (
                                      <span className="rounded border border-purple-800/80 bg-purple-950/60 px-2 py-0.5 text-xs text-purple-300">
                                        {'\u21BB'} {formatRecurrenceLabel(item.recurrenceType, item.recurrenceDays)}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-wrap shrink-0 items-center gap-1.5 self-end sm:self-start">
                                <button
                                  type="button"
                                  onClick={() => setSnoozingId(snoozingId === item.id ? null : item.id)}
                                  className="rounded border border-amber-600/80 bg-amber-950/50 px-2.5 py-1 text-xs font-semibold text-amber-200 hover:bg-amber-800/60 hover:text-white"
                                  title="Snooze entry (+1h, +3h, Tomorrow, or To Limbo)"
                                >
                                  {'\u{1F4A4}'} Snooze
                                </button>
                                <a
                                  href={buildGoogleCalendarEventUrl(item, todayStr)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded border border-sky-900/80 bg-sky-950/40 px-2.5 py-1 text-xs text-sky-300 hover:bg-sky-800/50 hover:text-white"
                                  title={`Add this entry to Google Calendar (${GMAIL_USER})`}
                                >
                                  + GCal
                                </a>
                                <button
                                  type="button"
                                  onClick={() => openEmailCustomizer(item)}
                                  className="rounded border border-emerald-900/80 bg-emerald-950/40 px-2.5 py-1 text-xs text-emerald-300 hover:bg-emerald-800/50 hover:text-white"
                                  title="Customize and send a clean email reminder"
                                >
                                  {'\u2709\uFE0F'} Email
                                </button>
                                <button
                                  onClick={() => startEdit(item)}
                                  className="rounded border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-300 hover:bg-zinc-800"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => deleteItem(item.id)}
                                  className="rounded border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-300 hover:border-red-800 hover:bg-red-950/50 hover:text-red-200"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Snooze Options Dropdown */}
                          {snoozingId === item.id && (
                            <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-lg border border-amber-500/60 bg-amber-950/90 p-2.5 text-xs">
                              <span className="font-bold text-amber-300 w-full mb-1">
                                {'\u{1F4A4}'} Snooze “{item.cleanTitle}” Until:
                              </span>
                              <button
                                type="button"
                                onClick={() => snoozeItem(item, '1h')}
                                className="rounded bg-zinc-800 px-2.5 py-1 text-amber-200 hover:bg-zinc-700"
                              >
                                +1 Hour
                              </button>
                              <button
                                type="button"
                                onClick={() => snoozeItem(item, '3h')}
                                className="rounded bg-zinc-800 px-2.5 py-1 text-amber-200 hover:bg-zinc-700"
                              >
                                +3 Hours
                              </button>
                              <button
                                type="button"
                                onClick={() => snoozeItem(item, 'tomorrow')}
                                className="rounded bg-zinc-800 px-2.5 py-1 text-amber-200 hover:bg-zinc-700"
                              >
                                Tomorrow
                              </button>
                              <button
                                type="button"
                                onClick={() => snoozeItem(item, 'limbo')}
                                className="rounded bg-purple-900 px-2.5 py-1 text-purple-200 hover:bg-purple-800"
                              >
                                To Limbo
                              </button>
                              <button
                                type="button"
                                onClick={() => setSnoozingId(null)}
                                className="ml-auto text-zinc-400 hover:text-white px-2 py-1"
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* COMPLETED TODAY SECTION — Defaults to Hidden */}
              <section className="rounded-xl border border-purple-900/70 bg-purple-950/15 backdrop-blur-sm">
                <div className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-purple-200">Completed Today</h2>
                    <span className="rounded-full bg-purple-950/80 border border-purple-800/60 px-2 py-0.5 text-[11px] font-semibold text-purple-300">
                      {completedTodayItems.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCompletedSection((prev) => !prev)}
                    className="rounded border border-purple-800/60 bg-purple-950/50 px-2.5 py-1 text-xs font-medium text-purple-200 transition hover:bg-purple-900/60"
                  >
                    {showCompletedSection ? 'Hide' : 'Show'}
                  </button>
                </div>

                {showCompletedSection && (
                  <div className="border-t border-purple-900/50 p-4">
                    {completedTodayItems.length === 0 ? (
                      <p className="text-sm text-zinc-400">No completed items yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {completedTodayItems.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between rounded-lg border border-purple-900/40 bg-purple-950/20 px-3 py-2"
                          >
                            <div className="flex items-start gap-3">
                              <input
                                type="checkbox"
                                checked
                                onChange={() => toggleCompleted(item)}
                                className="mt-1 h-4 w-4 cursor-pointer accent-purple-500"
                              />
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="rounded bg-purple-500/10 border border-purple-500/30 px-1.5 py-0.5 text-[9px] font-bold text-purple-300 uppercase">
                                    {item.entryTypeTag}
                                  </span>
                                  <span className="text-sm text-purple-200 line-through">
                                    {item.cleanTitle}
                                  </span>
                                </div>
                                {item.details && (
                                  <p className="mt-0.5 text-xs text-purple-300/60">
                                    {item.details}
                                  </p>
                                )}
                              </div>
                            </div>
                            <span className="text-xs text-purple-300/70">
                              {item.actualCategory || 'Personal'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>

            </div>

            {/* Right Side Column: CUSTOM LISTS AT THE VERY TOP */}
            <div className="space-y-6">
              <section className="rounded-xl border border-emerald-950 bg-zinc-950/85 backdrop-blur-sm p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold text-emerald-400">Custom Lists</h2>
                    <span className="rounded-full bg-zinc-900 border border-zinc-800 px-2 py-0.5 text-[11px] font-semibold text-emerald-400">
                      {customLists.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {activeList && showCustomListsSection && (
                      <button
                        type="button"
                        onClick={() => setActiveListId(null)}
                        className="text-xs text-emerald-500 hover:underline"
                      >
                        {'\u2190'} Back to Folders
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowCustomListsSection((prev) => !prev)}
                      className="rounded border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-emerald-300 transition hover:bg-zinc-800"
                    >
                      {showCustomListsSection ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                {showCustomListsSection && (
                  <div className="mt-4 border-t border-emerald-950/80 pt-4">
                    <div className="mb-4 space-y-2 rounded-lg border border-zinc-800/80 bg-zinc-900/40 p-3">
                      <div className="flex gap-2">
                        <input
                          className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500 flex-1"
                          placeholder="New list title..."
                          value={newListTitle}
                          onChange={(e) => setNewListTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleCreateList();
                          }}
                        />
                        <button
                          disabled={saving}
                          onClick={handleCreateList}
                          className="rounded-md bg-emerald-500 px-3.5 py-1.5 text-sm font-semibold text-black hover:bg-emerald-400 disabled:opacity-50"
                        >
                          Add
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={newListGroup}
                          onChange={(e) => setNewListGroup(e.target.value)}
                          className="rounded border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-emerald-300 outline-none focus:border-emerald-500"
                        >
                          {availableListGroups.map((grp) => (
                            <option key={grp} value={grp}>
                              {'\u{1F4C1}'} {grp}
                            </option>
                          ))}
                          <option value="__custom__">+ New Folder/Group...</option>
                        </select>

                        <select
                          value={newListType}
                          onChange={(e) => setNewListType(e.target.value)}
                          className="rounded border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-300 outline-none focus:border-emerald-500"
                        >
                          <option value="one-time">One-Time List</option>
                          <option value="recurring">Recurring List</option>
                        </select>
                      </div>

                      {newListGroup === '__custom__' && (
                        <input
                          className="w-full rounded border border-emerald-700 bg-zinc-950 px-2.5 py-1 text-xs text-white placeholder-zinc-500 outline-none"
                          placeholder="Enter new folder/group name (e.g., Camping, Clients)..."
                          value={customGroupInput}
                          onChange={(e) => setCustomGroupInput(e.target.value)}
                        />
                      )}
                    </div>

                    {!activeList ? (
                      <div>
                        {customLists.length > 0 && (
                          <div className="mb-3 flex flex-wrap gap-1">
                            <button
                              type="button"
                              onClick={() => setListGroupFilter('All')}
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
                                listGroupFilter === 'All'
                                  ? 'bg-emerald-500 text-black font-semibold'
                                  : 'border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                              }`}
                            >
                              All
                            </button>
                            {Array.from(new Set(customLists.map((l) => l.group || 'General'))).map(
                              (grp) => (
                                <button
                                  key={grp}
                                  type="button"
                                  onClick={() => setListGroupFilter(grp)}
                                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
                                    listGroupFilter === grp
                                      ? 'bg-emerald-500 text-black font-semibold'
                                      : 'border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                                  }`}
                                >
                                  {grp}
                                </button>
                              )
                            )}
                          </div>
                        )}

                        <div className="space-y-3">
                          {customLists.length === 0 ? (
                            <p className="text-xs text-zinc-500">
                              No custom lists created yet. Pick a folder above, type a title, and hit Enter!
                            </p>
                          ) : (
                            Object.entries(groupedCustomLists).map(([groupName, groupLists]) => {
                              const isExpanded = Boolean(expandedGroups[groupName]);
                              return (
                                <div
                                  key={groupName}
                                  className="rounded-lg border border-zinc-800/90 bg-zinc-900/30 overflow-hidden"
                                >
                                  <button
                                    type="button"
                                    onClick={() => toggleGroupCollapse(groupName)}
                                    className="flex w-full items-center justify-between bg-zinc-900/90 px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-emerald-400 hover:bg-zinc-800/80"
                                  >
                                    <span className="flex items-center gap-1.5">
                                      <span>{isExpanded ? '\u{1F4C2}' : '\u{1F4C1}'}</span>
                                      <span>{groupName}</span>
                                    </span>
                                    <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">
                                      {groupLists.length}
                                    </span>
                                  </button>

                                  {isExpanded && (
                                    <div className="divide-y divide-zinc-800/60 p-2 space-y-1.5">
                                      {groupLists.map((list) => {
                                        const doneCount = list.items.filter((i) => i.checked).length;
                                        return (
                                          <div
                                            key={list.id}
                                            onClick={() => setActiveListId(list.id)}
                                            className="flex cursor-pointer items-center justify-between rounded-md border border-zinc-800/60 bg-zinc-950/70 p-2.5 transition hover:border-emerald-500/80 hover:bg-zinc-900"
                                          >
                                            <div>
                                              <p className="text-sm font-medium text-emerald-200">
                                                {list.title}
                                              </p>
                                              <span className="mt-0.5 inline-block text-[10px] text-purple-300">
                                                {list.listType === 'recurring'
                                                  ? '\u21BB Recurring List'
                                                  : '\u2022 One-Time List'}
                                              </span>
                                            </div>
                                            <span className="rounded bg-zinc-800 px-2 py-0.5 text-xs text-zinc-400">
                                              {doneCount}/{list.items.length}
                                            </span>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-lg border border-emerald-800/80 bg-zinc-900/70 p-4">
                        <div className="mb-3 flex flex-col gap-2">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-semibold text-emerald-300">{activeList.title}</h3>
                            <div className="flex flex-wrap items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setPoppedOutListId(activeList.id)}
                                className="rounded border border-cyan-700 bg-cyan-950/60 px-2 py-1 text-xs font-semibold text-cyan-300 hover:bg-cyan-500 hover:text-black"
                                title="Pop this list out to the right side of the screen"
                              >
                                {'\u2197\uFE0F'} Pop Out
                              </button>
                              <a
                                href={getCustomListEmailUrl(activeList)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded border border-emerald-800 bg-emerald-950/50 px-2 py-1 text-xs text-emerald-300 hover:bg-emerald-900/60"
                                title={`Email this checklist via Gmail (${GMAIL_USER})`}
                              >
                                {'\u2709\uFE0F'} Email List
                              </a>
                              <button
                                onClick={() => handleResetListChecks(activeList.id)}
                                className="rounded border border-emerald-800 bg-emerald-950/50 px-2 py-1 text-xs text-emerald-300 hover:bg-emerald-900/60"
                                title="Uncheck all items for your next run"
                              >
                                Reset Checks
                              </button>
                              <button
                                onClick={() => handleDeleteCustomList(activeList.id)}
                                className="text-xs text-red-400 hover:underline ml-1"
                              >
                                Delete
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <select
                              value={activeList.group || 'General'}
                              onChange={(e) =>
                                syncCustomListToSupabase(activeList.id, {
                                  group: e.target.value,
                                })
                              }
                              className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[11px] text-emerald-300 outline-none"
                            >
                              {availableListGroups.map((grp) => (
                                <option key={grp} value={grp}>
                                  {'\u{1F4C1}'} {grp}
                                </option>
                              ))}
                            </select>

                            <select
                              value={activeList.listType || 'one-time'}
                              onChange={(e) =>
                                syncCustomListToSupabase(activeList.id, {
                                  listType: e.target.value,
                                })
                              }
                              className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[11px] text-purple-300 outline-none"
                            >
                              <option value="one-time">{'\u2022'} One-Time</option>
                              <option value="recurring">{'\u21BB'} Recurring</option>
                            </select>
                          </div>
                        </div>

                        <div className="mb-3 space-y-2 max-h-64 overflow-y-auto">
                          {activeList.items.length === 0 ? (
                            <p className="text-xs text-zinc-500">No items in this list yet.</p>
                          ) : (
                            activeList.items.map((itemObj, idx) => (
                              <div
                                key={idx}
                                className="flex items-center justify-between rounded border border-zinc-800/60 bg-zinc-950/60 px-2.5 py-1.5 text-sm text-zinc-200"
                              >
                                <label className="flex cursor-pointer items-center gap-2.5 flex-1">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(itemObj.checked)}
                                    onChange={() => handleToggleListItem(activeList.id, idx)}
                                    className="h-4 w-4 cursor-pointer rounded border-zinc-700 accent-emerald-500"
                                  />
                                  <span
                                    className={
                                      itemObj.checked ? 'text-zinc-500 line-through' : 'text-zinc-100'
                                    }
                                  >
                                    {itemObj.text}
                                  </span>
                                </label>
                                <button
                                  onClick={() => handleRemoveListItem(activeList.id, idx)}
                                  className="ml-2 text-xs text-zinc-600 hover:text-red-400"
                                >
                                  {'\u2715'}
                                </button>
                              </div>
                            ))
                          )}
                        </div>

                        <div className="flex gap-2">
                          <input
                            className="rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs text-white placeholder-zinc-600 outline-none focus:border-emerald-500 flex-1"
                            placeholder="Add item and press Enter..."
                            value={newItemText}
                            onChange={(e) => setNewItemText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleAddListItem();
                            }}
                          />
                          <button
                            disabled={saving}
                            onClick={handleAddListItem}
                            className="rounded bg-zinc-800 px-3 py-1 text-xs text-emerald-400 hover:bg-zinc-700 disabled:opacity-50"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* SPORTS HQ LIVE FEED CARD */}
              <section className="rounded-xl border border-emerald-950 bg-zinc-950/85 backdrop-blur-sm overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold text-emerald-400">
                      {'\u{1F3C8}'} Sports HQ
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={SPORTS_HQ_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-emerald-300 transition hover:bg-zinc-800"
                      title="Open Sports HQ in a new tab"
                    >
                      {'\u2197\uFE0F'} Fullscreen
                    </a>
                    <button
                      type="button"
                      onClick={() => setShowSportsHQSection((prev) => !prev)}
                      className="rounded border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-emerald-300 transition hover:bg-zinc-800"
                    >
                      {showSportsHQSection ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>
                {showSportsHQSection && (
                  <div className="h-[620px] w-full border-t border-emerald-950/80 bg-black">
                    <iframe
                      src={SPORTS_HQ_URL}
                      title="Sports HQ Live Feed"
                      className="h-full w-full border-0"
                      loading="lazy"
                    />
                  </div>
                )}
              </section>

              {/* NORM MCDONALD QUICK SCRATCHPAD */}
              <section className="rounded-xl border border-amber-900/70 bg-zinc-950/85 p-4 backdrop-blur-sm">
                <div className={(showNormSection ? 'mb-2 ' : '') + 'flex items-center justify-between'}>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-amber-300">
                      {'\u{1F4DD}'} Norm McDonald
                    </h2>
                    {normSavedNotes.length > 0 && (
                      <span className="rounded-full bg-amber-950/80 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        {normSavedNotes.length}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {showNormSection && (
                      <span className="text-[10px] uppercase tracking-wider text-amber-400/80">
                        {normSaveStatus}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowNormSection((prev) => !prev)}
                      className="rounded border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-amber-300 transition hover:bg-zinc-800"
                    >
                      {showNormSection ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                {showNormSection && (


                  <>


                <textarea
                  rows={3}
                  value={normNote}
                  onChange={(e) => handleNormNoteChange(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                      e.preventDefault();
                      handleSaveNormNote();
                    }
                  }}
                  placeholder="Note to self... (Ctrl+Enter to save)"
                  className="w-full resize-y rounded-lg border border-zinc-800 bg-zinc-900/80 p-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-amber-500/70"
                />

                <div className="mt-2 flex items-center justify-end gap-2">
                  {normEditingId && (
                    <button
                      type="button"
                      onClick={handleCancelNormEdit}
                      className="rounded border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                    >
                      Cancel
                    </button>
                  )}
                  {normNote && !normEditingId && (
                    <button
                      type="button"
                      onClick={() => handleNormNoteChange('')}
                      className="rounded border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-400 hover:border-red-800 hover:text-red-300"
                    >
                      Clear
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveNormNote}
                    disabled={!normNote.trim()}
                    className="rounded border border-amber-700/80 bg-amber-600/20 px-3 py-1 text-xs font-semibold text-amber-200 transition hover:bg-amber-600/35 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {normEditingId ? 'Update Note' : '+ Save Note'}
                  </button>
                </div>

                {normSavedNotes.length > 0 && (
                  <div className="mt-3 max-h-72 space-y-2 overflow-y-auto border-t border-zinc-800/80 pt-3 pr-1">
                    {normSavedNotes.map((note) => (
                      <div
                        key={note.id}
                        className={
                          'rounded-lg border p-2.5 transition ' +
                          (normEditingId === note.id
                            ? 'border-amber-500/70 bg-amber-950/25'
                            : 'border-zinc-800/90 bg-zinc-900/70')
                        }
                      >
                        <p className="whitespace-pre-wrap break-words text-xs text-zinc-200">
                          {note.text}
                        </p>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="text-[10px] text-zinc-500">
                            {note.createdAt}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleSendNormToTasks(note)}
                              disabled={normSendingId === note.id}
                              className="rounded border border-emerald-800/80 bg-emerald-950/60 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 transition hover:bg-emerald-900/70 disabled:opacity-50"
                              title="Send to Today's Open Entries"
                            >
                              {normSentId === note.id
                                ? 'Sent!'
                                : normSendingId === note.id
                                  ? '...'
                                  : '\u2192 Task'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleEditNormNote(note)}
                              className="rounded border border-zinc-700 bg-zinc-800/80 px-2 py-0.5 text-[10px] text-zinc-300 transition hover:border-amber-600 hover:text-amber-200"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteNormNote(note.id)}
                              className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 text-[10px] text-zinc-400 transition hover:border-red-800 hover:text-red-300"
                              title="Delete note"
                            >
                              {'\u00D7'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                </>
                )}
              </section>

              {/* LIMBO / READY TO RESCHEDULE HOLDING BAY (Moved Under Completed Today) */}
              <section className="rounded-xl border border-purple-800/80 bg-zinc-950/90 backdrop-blur-sm p-5 shadow-[0_0_25px_rgba(168,85,247,0.08)]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-purple-300">
                      {'\u23F8\uFE0F'} Limbo (Ready to Reschedule)
                    </h2>
                    <span className="rounded-full border border-purple-700 bg-purple-950/80 px-2 py-0.5 text-[11px] font-bold text-purple-200">
                      {limboItems.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {limboItems.length > 1 && showLimboSection && (
                      <button
                        type="button"
                        onClick={() => setShowBulkReschedule((prev) => !prev)}
                        className="rounded border border-emerald-600/80 bg-emerald-950/60 px-2 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-800/60"
                        title="Reschedule all Limbo items to a new date at once"
                      >
                        {'\u{1F4C5}'} Reschedule All
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowLimboSection((prev) => !prev)}
                      className="rounded border border-purple-800/60 bg-purple-950/40 px-2.5 py-1 text-xs font-medium text-purple-200 transition hover:bg-purple-900/50"
                    >
                      {showLimboSection ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                {showLimboSection && (
                  <div className="mt-3 border-t border-purple-900/40 pt-3">
                    <p className="mb-3 text-xs text-zinc-400">
                      Parked off your Calendar & active schedule until you're ready to drop them back in.
                    </p>

                    {showBulkReschedule && limboItems.length > 0 && (
                      <div className="mb-3 space-y-2 rounded-lg border border-emerald-500/80 bg-emerald-950/30 p-3">
                        <p className="text-xs font-bold text-emerald-300">
                          {'\u{1F4C5}'} Move All {limboItems.length} Limbo Entries To:
                        </p>
                        <div className="flex items-center gap-2">
                          <input
                            type="date"
                            className="flex-1 rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-white outline-none"
                            value={bulkRescheduleDate}
                            onChange={(e) => setBulkRescheduleDate(e.target.value)}
                          />
                          <button
                            type="button"
                            disabled={saving}
                            onClick={confirmBulkRescheduleFromLimbo}
                            className="rounded bg-emerald-500 px-3 py-1.5 text-xs font-bold text-black hover:bg-emerald-400 disabled:opacity-50"
                          >
                            Confirm All
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowBulkReschedule(false)}
                            className="rounded bg-zinc-800 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-zinc-700"
                          >
                            {'\u2715'}
                          </button>
                        </div>
                      </div>
                    )}

                    {limboItems.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-zinc-800 p-4 text-center text-xs text-zinc-500">
                        No entries in Limbo right now. Click{' '}
                        <span className="text-amber-300 font-semibold">
                          {'\u{1F4A4}'} Snooze {'\u2192'} To Limbo
                        </span>{' '}
                        on any open entry when plans change!
                      </div>
                    ) : (
                      <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                        {limboItems.map((item) => (
                          <div
                            key={item.id}
                            className="rounded-lg border border-purple-800/60 bg-purple-950/20 p-3"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="rounded bg-amber-500/10 border border-amber-500/30 px-1.5 py-0.2 text-[9px] font-bold text-amber-300 uppercase">
                                    {item.entryTypeTag}
                                  </span>
                                  <span className="text-sm font-semibold text-white">
                                    {item.cleanTitle}
                                  </span>
                                </div>
                                {item.details && (
                                  <p className="mt-1 whitespace-pre-wrap text-xs text-zinc-400">
                                    {item.details}
                                  </p>
                                )}
                                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                  <span className="rounded border border-emerald-800/70 bg-emerald-950/50 px-1.5 py-0.5 text-[10px] text-emerald-300">
                                    {item.actualCategory || 'Personal'}
                                  </span>
                                  <PriorityBadge priority={item.displayPriority} />
                                </div>
                              </div>
                            </div>

                            {reschedulingId === item.id ? (
                              <div className="mt-3 space-y-2 rounded-md border border-emerald-700/80 bg-zinc-900/95 p-2.5">
                                <p className="text-[11px] font-bold text-emerald-400">
                                  {'\u{1F4C5}'} Pick New Date & Time:
                                </p>
                                <input
                                  type="date"
                                  className="w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-xs text-white outline-none"
                                  value={rescheduleDate}
                                  onChange={(e) => setRescheduleDate(e.target.value)}
                                />
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRescheduleAllDay(true);
                                      setRescheduleTime('');
                                    }}
                                    className={`rounded px-2 py-1 text-[10px] font-bold uppercase ${
                                      rescheduleAllDay
                                        ? 'bg-emerald-500 text-black'
                                        : 'bg-zinc-800 text-zinc-400 hover:text-white'
                                    }`}
                                  >
                                    ALL DAY
                                  </button>
                                  <input
                                    type="time"
                                    className="w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-xs text-white outline-none"
                                    value={rescheduleTime}
                                    onChange={(e) => {
                                      setRescheduleTime(e.target.value);
                                      setRescheduleAllDay(!e.target.value);
                                    }}
                                  />
                                </div>
                                <div className="flex gap-1.5 pt-1">
                                  <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => confirmRescheduleFromLimbo(item)}
                                    className="flex-1 rounded bg-emerald-500 py-1 text-xs font-bold text-black hover:bg-emerald-400"
                                  >
                                    Confirm Schedule
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setReschedulingId(null)}
                                    className="rounded bg-zinc-800 px-2.5 py-1 text-xs text-zinc-300 hover:bg-zinc-700"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-purple-900/40 pt-2">
                                <button
                                  type="button"
                                  onClick={() => openReschedulePicker(item)}
                                  className="rounded bg-emerald-500 px-2.5 py-1 text-xs font-bold text-black hover:bg-emerald-400"
                                >
                                  {'\u{1F4C5}'} Reschedule
                                </button>
                                <button
                                  type="button"
                                  onClick={() => snoozeItem(item, 'tomorrow')}
                                  className="rounded border border-amber-700/80 bg-amber-950/50 px-2 py-1 text-xs font-semibold text-amber-200 hover:bg-amber-900/60"
                                  title="Push straight to Tomorrow"
                                >
                                  {'\u{1F4A4}'} Tomorrow
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleCompleted(item)}
                                  className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-xs text-zinc-300 hover:bg-zinc-800"
                                >
                                  {'\u2713'} Mark Done
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteItem(item.id)}
                                  className="ml-auto rounded border border-zinc-800 bg-zinc-900 px-2 py-1 text-xs text-red-400 hover:bg-red-950/50"
                                >
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}

        {error ? (
          <div className="mt-6 rounded-lg border border-red-800 bg-red-950/40 p-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}

        <footer className="mt-8 border-t border-zinc-900 pt-4 text-center text-xs text-emerald-500/80">
          Created by Rich Ruiz
        </footer>
      </div>
    </main>
  );
}

function compareTasksByDateAndTime(a, b) {
  const aHasTime = Boolean(a.dueTime && a.dueTime.trim());
  const bHasTime = Boolean(b.dueTime && b.dueTime.trim());

  if (aHasTime && !bHasTime) return -1;
  if (!aHasTime && bHasTime) return 1;

  const aDate = a.due_date ? a.due_date.slice(0, 10) : '9999-12-31';
  const bDate = b.due_date ? b.due_date.slice(0, 10) : '9999-12-31';
  if (aDate !== bDate) {
    return aDate.localeCompare(bDate);
  }

  if (aHasTime && bHasTime) {
    return a.dueTime.localeCompare(b.dueTime);
  }

  return (a.cleanTitle || '').localeCompare(b.cleanTitle || '');
}

function TabButton({ active = false, onClick = () => {}, label = '' }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition ${
        active
          ? 'bg-emerald-500 text-black font-semibold shadow'
          : 'border border-zinc-800 bg-zinc-900 text-emerald-400 hover:bg-zinc-800'
      }`}
      type="button"
    >
      {label}
    </button>
  );
}

function PriorityBadge({ priority = JUST_DO_IT_PRIORITY }) {
  if (priority === URGENT_PRIORITY) {
    return (
      <span className="animate-pulse rounded border border-orange-500 bg-orange-600/90 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-white shadow-[0_0_10px_rgba(249,115,22,0.5)]">
        {'\u{1F525}'} {URGENT_PRIORITY}
      </span>
    );
  }
  if (priority === JOB_PRIORITY) {
    return (
      <span className="rounded border border-emerald-400 bg-emerald-500/20 px-2 py-0.5 text-[11px] font-black uppercase tracking-wider text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.35)]">
        {'\u{1F4B5}'} {JOB_PRIORITY}
      </span>
    );
  }
  if (priority === EASY_WIN_PRIORITY) {
    return (
      <span className="rounded border border-sky-500/80 bg-sky-950/60 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-sky-300">
        {'\u26A1'} {EASY_WIN_PRIORITY}
      </span>
    );
  }
  return (
    <span className="rounded border border-yellow-500/80 bg-yellow-950/60 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-yellow-300">
      {'\u{1F680}'} {JUST_DO_IT_PRIORITY}
    </span>
  );
}

function ProgressRing({ percent = 0, done = 0, total = 0 }) {
  const radius = 38;
  const stroke = 6;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center">
      <svg height={radius * 2} width={radius * 2} className="shrink-0">
        <circle
          stroke="#18181b"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          stroke="#10b981"
          fill="transparent"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          style={{ strokeDashoffset }}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          transform={`rotate(-90 ${radius} ${radius})`}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="text-sm font-bold text-emerald-400">{percent}%</span>
        <span className="text-[10px] text-emerald-500/80">
          {done}/{total}
        </span>
      </div>
    </div>
  );
}

function parseTitleAndDetails(rawTitle) {
  if (!rawTitle) return { title: '', details: '' };
  const parts = rawTitle.split(' \u2014 ');
  if (parts.length > 1 && parts[1].trim().length > 12) {
    return {
      title: parts[0].trim(),
      details: parts.slice(1).join(' \u2014 ').trim(),
    };
  }
  return { title: rawTitle.replace(' \u2014 ', ' - ').trim(), details: '' };
}

function encodeCategoryMeta(
  categoryName,
  entryType,
  recurrenceType,
  customDays,
  dueTime,
  customPriority = '',
  alertMins = 'none',
  inLimbo = false,
  endTime = ''
) {
  const cat = categoryName || 'Personal';
  const et = entryType || 'task';
  const rec = recurrenceType || 'none';
  const days = Number(customDays) || 3;
  const t = dueTime || '';
  const etm = endTime || '';

  return JSON.stringify({
    _meta: true,
    cat,
    et,
    rec,
    days,
    t,
    etm,
    urgent: customPriority === URGENT_PRIORITY,
    customPriority: customPriority || JUST_DO_IT_PRIORITY,
    alertMins: alertMins || 'none',
    inLimbo: Boolean(inLimbo),
  });
}

function parseCategoryMeta(rawCategory) {
  if (!rawCategory) {
    return {
      category: 'Personal',
      entryType: 'task',
      recType: 'none',
      recDays: 3,
      dueTime: '',
      endTime: '',
      urgent: false,
      customPriority: '',
      alertMins: 'none',
      inLimbo: false,
    };
  }

  if (rawCategory.startsWith('{')) {
    try {
      const obj = JSON.parse(rawCategory);
      if (obj && obj._meta) {
        return {
          category: obj.cat || 'Personal',
          entryType: obj.et || 'task',
          recType: obj.rec || 'none',
          recDays: obj.days || 3,
          dueTime: obj.t || '',
          endTime: obj.etm || '',
          urgent: Boolean(obj.urgent),
          customPriority: obj.customPriority || (obj.urgent ? URGENT_PRIORITY : ''),
          alertMins: obj.alertMins !== undefined ? String(obj.alertMins) : 'none',
          inLimbo: Boolean(obj.inLimbo),
        };
      }
    } catch {
      // Fallback
    }
  }

  return {
    category: rawCategory,
    entryType: 'task',
    recType: 'none',
    recDays: 3,
    dueTime: '',
    urgent: false,
    customPriority: '',
    alertMins: 'none',
    inLimbo: false,
  };
}

function formatAlertLabel(alertMins) {
  if (alertMins === '0') return 'Alert at time';
  if (alertMins === '5') return 'Alert 5m prior';
  if (alertMins === '15') return 'Alert 15m prior';
  if (alertMins === '30') return 'Alert 30m prior';
  if (alertMins === '60') return 'Alert 1h prior';
  return '';
}

function formatRecurrenceLabel(type, days) {
  if (type === 'daily') return 'Daily';
  if (type === 'weekdays') return 'Mon-Fri';
  if (type === 'weekly') return 'Weekly';
  if (type === 'monthly') return 'Monthly';
  if (type === 'custom') return `Every ${days || 3}d`;
  return 'One-time';
}

function formatShortCalendarDate(dateStr) {
  if (!dateStr) return '';
  const [yyyy, mm, dd] = dateStr.slice(0, 10).split('-').map(Number);
  if (!yyyy || !mm || !dd) return dateStr;
  const dt = new Date(yyyy, mm - 1, dd);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function formatDueBadge(dueStr, todayStr, tomorrowStr) {
  if (!dueStr) return 'No date';

  const datePart = dueStr.slice(0, 10);
  const hasTime = dueStr.includes('T') && dueStr.length >= 16;
  const timePart = hasTime ? dueStr.split('T')[1].slice(0, 5) : null;

  const [yyyy, mm, dd] = datePart.split('-').map(Number);
  let weekday = '';
  let formattedDate = datePart;

  if (yyyy && mm && dd) {
    const dt = new Date(yyyy, mm - 1, dd);
    weekday = dt.toLocaleDateString('en-US', { weekday: 'short' });
    formattedDate = dt.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  }

  let dateLabel = formattedDate;
  if (datePart === todayStr) {
    dateLabel = weekday ? `Today (${weekday})` : 'Today';
  } else if (datePart === tomorrowStr) {
    dateLabel = weekday ? `Tomorrow (${weekday})` : 'Tomorrow';
  }

  if (!timePart) return dateLabel;

  const [hhStr, minStr] = timePart.split(':');
  let hh = Number(hhStr);
  const ampm = hh >= 12 ? 'PM' : 'AM';
  hh = hh % 12 || 12;

  return `${dateLabel} \u2022 ${hh}:${minStr} ${ampm}`;
}

function calculateNextDueDateOnly(currentDueStr, type, customDays) {
  const baseDateStr = currentDueStr ? currentDueStr.slice(0, 10) : toDateInputValue(new Date());
  const [yyyy, mm, dd] = baseDateStr.split('-').map(Number);
  const dt = new Date(yyyy, (mm || 1) - 1, dd || 1);

  if (type === 'daily') {
    dt.setDate(dt.getDate() + 1);
  } else if (type === 'weekdays') {
    const dayOfWeek = dt.getDay(); // 0 = Sun, 5 = Fri, 6 = Sat
    if (dayOfWeek === 5) {
      dt.setDate(dt.getDate() + 3); // Friday -> Monday
    } else if (dayOfWeek === 6) {
      dt.setDate(dt.getDate() + 2); // Saturday -> Monday
    } else {
      dt.setDate(dt.getDate() + 1); // Sun-Thu -> Next weekday
    }
  } else if (type === 'weekly') {
    dt.setDate(dt.getDate() + 7);
  } else if (type === 'monthly') {
    dt.setMonth(dt.getMonth() + 1);
  } else if (type === 'custom') {
    dt.setDate(dt.getDate() + (Number(customDays) || 3));
  }

  return toDateInputValue(dt);
}

function toDateInputValue(d) {
  const dt = new Date(d);
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function formatDateTime(iso) {
  if (!iso) return '\u2014';
  const d = new Date(iso);
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default LifeHQPage;

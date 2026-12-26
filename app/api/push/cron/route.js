import { NextResponse } from 'next/server';
import * as webpush from 'web-push';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SU_BASE_ANON_KEY ||
  '';
const VAPID_PUBLIC = (process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '').trim();
const VAPID_PRIVATE = (process.env.VAPID_PRIVATE_KEY || '').trim();
const VAPID_SUBJECT = (process.env.VAPID_SUBJECT || 'mailto:rich.ruiz.works@gmail.com').trim();
const CRON_SECRET = (process.env.CRON_SECRET || '').trim();

const TIME_ZONE = 'America/Chicago';
const CATCHUP_WINDOW_MINS = 10;

function getChicagoNow() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const get = (type) => parts.find((p) => p.type === type)?.value || '00';
  const year = get('year');
  const month = get('month');
  const day = get('day');
  const hour = Number(get('hour')) % 24;
  const minute = Number(get('minute'));

  const todayStr = `${year}-${month}-${day}`;
  const tomorrowDate = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day) + 1));
  const tomorrowStr = tomorrowDate.toISOString().slice(0, 10);

  return { todayStr, tomorrowStr, nowMins: hour * 60 + minute };
}

function parseMeta(rawCategory) {
  if (!rawCategory || typeof rawCategory !== 'string') {
    return { dueTime: '', alertMins: 'none', inLimbo: false, category: 'Personal' };
  }
  const trimmed = rawCategory.trim();
  if (trimmed.startsWith('{')) {
    try {
      const obj = JSON.parse(trimmed);
      if (obj && obj._meta) {
        return {
          dueTime: (obj.t || '').trim(),
          alertMins: obj.alertMins === 0 ? '0' : String(obj.alertMins || 'none').trim(),
          inLimbo: Boolean(obj.inLimbo),
          category: obj.cat || 'Personal',
        };
      }
    } catch {
      // Fallback to plain category string
    }
  }
  return { dueTime: '', alertMins: 'none', inLimbo: false, category: trimmed };
}

function parseTitleAndDetails(rawTitle) {
  if (!rawTitle) return { title: 'Scheduled Entry', details: '' };
  const parts = rawTitle.split(' \u2014 ');
  if (parts.length > 1 && parts[1].trim().length > 12) {
    return {
      title: parts[0].trim(),
      details: parts.slice(1).join(' \u2014 ').trim(),
    };
  }
  return { title: rawTitle.replace(' \u2014 ', ' - ').trim(), details: '' };
}

function format12h(hhmm) {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export async function GET(req) {
  try {
    // 1. Verify secret (supports ?secret= or Authorization: Bearer)
    const querySecret = (req.nextUrl.searchParams.get('secret') || '').trim();
    const authHeader = (req.headers.get('authorization') || '').trim();
    const bearerSecret = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (CRON_SECRET && querySecret !== CRON_SECRET && bearerSecret !== CRON_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!SUPABASE_URL || !SUPABASE_KEY || !VAPID_PUBLIC || !VAPID_PRIVATE) {
      return NextResponse.json({ error: 'Missing required environment variables' }, { status: 500 });
    }

    const { todayStr, tomorrowStr, nowMins } = getChicagoNow();
    const sbHeaders = {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
    };

    // 2. Fetch open tasks
    const tasksRes = await fetch(
      `${SUPABASE_URL}/rest/v1/tasks?select=id,title,category,due_date,status,completed_at&completed_at=is.null`,
      { headers: sbHeaders, cache: 'no-store' }
    );
    if (!tasksRes.ok) {
      return NextResponse.json({ error: `Supabase tasks error: ${await tasksRes.text()}` }, { status: 500 });
    }
    const tasks = await tasksRes.json();

    // 3. Find tasks whose alert window is active right now
    const dueTasks = [];
    for (const task of tasks) {
      if (task.status === 'completed' || task.completed_at) continue;
      if (!task.due_date) continue;

      const meta = parseMeta(task.category);
      if (meta.inLimbo || meta.alertMins === 'none' || !meta.alertMins) continue;

      const alertMinsNum = Number(meta.alertMins);
      if (Number.isNaN(alertMinsNum) || alertMinsNum < 0) continue;

      const dateOnly = task.due_date.slice(0, 10);
      if (dateOnly !== todayStr && dateOnly !== tomorrowStr) continue;

      const dueTime =
        meta.dueTime ||
        (task.due_date.includes('T') ? task.due_date.split('T')[1].slice(0, 5) : '');
      if (!dueTime || !/^\d{2}:\d{2}/.test(dueTime)) continue;

      const [hh, mm] = dueTime.split(':').map(Number);
      const dayOffset = dateOnly === tomorrowStr ? 1440 : 0;
      const dueMins = dayOffset + hh * 60 + mm;
      const triggerMins = dueMins - alertMinsNum;
      const diff = nowMins - triggerMins;

      if (diff >= 0 && diff <= CATCHUP_WINDOW_MINS) {
        dueTasks.push({ task, meta, dateOnly, dueTime: dueTime.slice(0, 5), alertMinsNum });
      }
    }

    if (dueTasks.length === 0) {
      return NextResponse.json({
        ok: true,
        checked: tasks.length,
        due: 0,
        sent: 0,
        now: { todayStr, nowMins, timeZone: TIME_ZONE },
      });
    }

    // 4. Load active push subscriptions
    const subsRes = await fetch(`${SUPABASE_URL}/rest/v1/push_subscriptions?select=*`, {
      headers: sbHeaders,
      cache: 'no-store',
    });
    if (!subsRes.ok) {
      return NextResponse.json({ error: `Supabase subs error: ${await subsRes.text()}` }, { status: 500 });
    }
    const subs = await subsRes.json();
    if (!Array.isArray(subs) || subs.length === 0) {
      return NextResponse.json({ ok: true, checked: tasks.length, due: dueTasks.length, sent: 0, note: 'No subscriptions' });
    }

    webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC, VAPID_PRIVATE);

    let sent = 0;
    let skippedAlreadySent = 0;
    let failed = 0;

    // 5. Claim each due task in push_sent_logs before sending to prevent duplicates
    for (const entry of dueTasks) {
      const { task, dateOnly, dueTime, alertMinsNum } = entry;

      const logRes = await fetch(
        `${SUPABASE_URL}/rest/v1/push_sent_logs?on_conflict=task_id,due_date,due_time,alert_mins`,
        {
          method: 'POST',
          headers: {
            ...sbHeaders,
            Prefer: 'resolution=ignore-duplicates,return=representation',
          },
          body: JSON.stringify([
            {
              task_id: String(task.id),
              due_date: dateOnly,
              due_time: dueTime,
              alert_mins: String(alertMinsNum),
            },
          ]),
        }
      );

      if (!logRes.ok) {
        failed++;
        continue;
      }

      const claimed = await logRes.json();
      if (!Array.isArray(claimed) || claimed.length === 0) {
        skippedAlreadySent++;
        continue;
      }

      const { title, details } = parseTitleAndDetails(task.title);
      const timeLabel = format12h(dueTime);
      const leadText =
        alertMinsNum === 0 ? `Starting now (${timeLabel})` : `In ${alertMinsNum} min (${timeLabel})`;

      const payload = JSON.stringify({
        title: `\u23F0 ${title}`,
        body: details ? `${leadText} \u2014 ${details}` : leadText,
        url: '/',
      });

      for (const row of subs) {
        try {
          await webpush.sendNotification(
            { endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } },
            payload
          );
          sent++;
        } catch (err) {
          failed++;
          if (err.statusCode === 404 || err.statusCode === 410) {
            await fetch(`${SUPABASE_URL}/rest/v1/push_subscriptions?id=eq.${row.id}`, {
              method: 'DELETE',
              headers: sbHeaders,
            });
          }
        }
      }
    }

    return NextResponse.json({
      ok: true,
      checked: tasks.length,
      due: dueTasks.length,
      sent,
      skippedAlreadySent,
      failed,
      now: { todayStr, nowMins, timeZone: TIME_ZONE },
    });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Cron execution failed' }, { status: 500 });
  }
}

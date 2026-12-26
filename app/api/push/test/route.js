import { NextResponse } from 'next/server';
import * as webpush from 'web-push';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SU_BASE_ANON_KEY ||
  '';

const VAPID_PUBLIC = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '';
const VAPID_PRIVATE = process.env.VAPID_PRIVATE_KEY || '';
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:rich.ruiz.works@gmail.com';

export async function POST() {
  try {
    if (!VAPID_PUBLIC || !VAPID_PRIVATE) {
      return NextResponse.json({ error: 'VAPID keys missing in environment' }, { status: 500 });
    }
    if (!SUPABASE_URL || !SUPABASE_KEY) {
      return NextResponse.json({ error: 'Supabase env vars missing' }, { status: 500 });
    }

    webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC, VAPID_PRIVATE);

    const res = await fetch(`${SUPABASE_URL}/rest/v1/push_subscriptions?select=*`, {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
      },
      cache: 'no-store',
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json({ error: `Supabase read error: ${text}` }, { status: 500 });
    }

    const subs = await res.json();
    if (!Array.isArray(subs) || subs.length === 0) {
      return NextResponse.json(
        { error: 'No subscribed devices found. Click Enable Alerts first.' },
        { status: 404 }
      );
    }

    const payload = JSON.stringify({
      title: "Rich's Life HQ",
      body: 'Background push notifications are live on this device.',
      url: '/',
    });

    let sent = 0;
    let failed = 0;

    for (const row of subs) {
      try {
        await webpush.sendNotification(
          {
            endpoint: row.endpoint,
            keys: { p256dh: row.p256dh, auth: row.auth },
          },
          payload
        );
        sent++;
      } catch (err) {
        failed++;
        // Clean up expired/unsubscribed endpoints automatically
        if (err.statusCode === 404 || err.statusCode === 410) {
          await fetch(
            `${SUPABASE_URL}/rest/v1/push_subscriptions?id=eq.${row.id}`,
            {
              method: 'DELETE',
              headers: {
                apikey: SUPABASE_KEY,
                Authorization: `Bearer ${SUPABASE_KEY}`,
              },
            }
          );
        }
      }
    }

    return NextResponse.json({ ok: true, sent, failed, total: subs.length });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Test push failed' }, { status: 500 });
  }
}

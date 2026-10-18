'use client';

import React, { useEffect, useMemo, useState } from 'react';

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

function LifeHQPage() {
  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  const hasSupabaseConfig = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Navigation & Filtering State
  const [viewMode, setViewMode] = useState('today'); // 'today' | 'archive'
  const [activeTab, setActiveTab] = useState('today'); // 'today' | 'tomorrow' | 'beyond'
  const [categoryFilter, setCategoryFilter] = useState('All Categories');

  // Date Strings
  const [todayStr, setTodayStr] = useState('');
  const [tomorrowStr, setTomorrowStr] = useState('');

  // Add Task Form State
  const [form, setForm] = useState({
    title: '',
    category: 'Personal',
    priority: 'medium',
    due_date: '',
    entry_type: 'task',
  });

  // Inline Edit Form State
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    title: '',
    category: 'Personal',
    priority: 'medium',
    due_date: '',
    entry_type: 'task',
  });

  // Custom Side Lists State
  const [customLists, setCustomLists] = useState([
    { id: '1', title: 'Grocery List', items: ['Milk', 'Eggs', 'Coffee'] },
  ]);
  const [activeListId, setActiveListId] = useState(null);
  const [newListTitle, setNewListTitle] = useState('');
  const [newItemText, setNewItemText] = useState('');

  // Initialize Local Dates Once on Mount
  useEffect(() => {
    const now = new Date();
    const tStr = toDateInputValue(now);
    const tmStr = toDateInputValue(addDays(now, 1));
    setTodayStr(tStr);
    setTomorrowStr(tmStr);
    setForm((f) => ({ ...f, due_date: tStr + 'T09:00' }));
  }, []);

  // Load Tasks from Supabase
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

      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message || 'Failed to load items');
    } finally {
      setLoading(false);
    }
  }

  function deriveStatus(item) {
    if (item.completed_at || item.status === 'completed') return 'completed';
    if (todayStr && item.due_date && item.due_date.slice(0, 10) < todayStr) return 'overdue';
    return 'open';
  }

  const normalizedItems = useMemo(
    () =>
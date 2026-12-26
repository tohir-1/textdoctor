/**
 * Authentication service – Supabase Auth wrapper
 * Falls back to local demo mode when Supabase is not configured.
 */
import CONFIG from './config.js';

let supabase = null;

async function getClient() {
  if (supabase) return supabase;
  if (!CONFIG.SUPABASE_URL || !CONFIG.SUPABASE_ANON_KEY) {
    return null; // demo mode
  }
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  supabase = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
  return supabase;
}

const DEMO_KEY = 'td_demo_user';

export async function register(email, password, fullName) {
  const client = await getClient();
  if (!client) {
    // Demo mode
    const user = { id: crypto.randomUUID(), email, full_name: fullName, created_at: new Date().toISOString() };
    localStorage.setItem(DEMO_KEY, JSON.stringify(user));
    return { user, session: { access_token: 'demo' } };
  }
  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } }
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function login(email, password) {
  const client = await getClient();
  if (!client) {
    const raw = localStorage.getItem(DEMO_KEY);
    if (!raw) throw new Error('Demo: avval ro‘yxatdan o‘ting');
    const user = JSON.parse(raw);
    if (user.email !== email) throw new Error('Email yoki parol noto‘g‘ri (demo)');
    return { user, session: { access_token: 'demo' } };
  }
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  return data;
}

export async function logout() {
  const client = await getClient();
  if (client) {
    await client.auth.signOut();
  }
  localStorage.removeItem(DEMO_KEY);
  window.location.href = "../index.html";;
}

export async function getSession() {
  const client = await getClient();
  if (!client) {
    const raw = localStorage.getItem(DEMO_KEY);
    if (!raw) return null;
    return { user: JSON.parse(raw), access_token: 'demo' };
  }
  const { data } = await client.auth.getSession();
  return data.session;
}

export async function getUser() {
  const session = await getSession();
  return session?.user || null;
}

export async function requireAuth() {
  const session = await getSession();
  if (!session) {
    window.location.href = "../index.html";;
    return null;
  }
  return session;
}

export async function resetPassword(email) {
  const client = await getClient();
  if (!client) {
    return { message: 'Demo mode: password reset simulated' };
  }
  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + '/reset-password.html'
  });
  if (error) throw new Error(error.message);
  return { message: 'Check your email' };
}

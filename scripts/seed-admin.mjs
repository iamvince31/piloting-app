import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnv();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env');
  process.exit(1);
}

const adminEmail = process.env.ADMIN_EMAIL || 'admin@pilothub.com';
const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
const adminName = process.env.ADMIN_NAME || 'System Admin';

const supabase = createClient(supabaseUrl, supabaseKey);

async function seed() {
  const { data: existing, error: selectError } = await supabase
    .from('users')
    .select('id, email, role')
    .eq('email', adminEmail)
    .maybeSingle();

  if (selectError) {
    console.error('Failed to query users table (did you run supabase/schema.sql?):', selectError.message);
    process.exit(1);
  }

  if (existing) {
    console.log(`Admin already exists: ${existing.email} (role: ${existing.role})`);
    return;
  }

  const { data, error } = await supabase
    .from('users')
    .insert([{
      email: adminEmail,
      password: adminPassword,
      name: adminName,
      role: 'admin',
    }])
    .select('id, email, name, role')
    .single();

  if (error) {
    console.error('Failed to seed admin:', error.message);
    process.exit(1);
  }

  console.log('Seeded admin user:', data);
}

seed();

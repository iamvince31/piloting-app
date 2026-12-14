import { supabase, isSupabaseConfigured } from './supabase';

export const DEFAULT_ADMIN = {
  email: 'admin@pilothub.com',
  password: 'admin123',
  name: 'System Admin',
  role: 'admin',
};

const LOCAL_USERS_KEY = 'piloter_users';

const mapUserFromDb = (row) => ({
  id: row.id,
  email: row.email,
  name: row.name,
  role: row.role,
  createdAt: row.created_at,
});

function getLocalUsers() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveLocalUsers(users) {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

export async function seedAdmin() {
  // Always ensure default admin exists in localStorage fallback
  const localUsers = getLocalUsers();
  if (!localUsers.some((u) => u.email.toLowerCase() === DEFAULT_ADMIN.email)) {
    saveLocalUsers([
      ...localUsers,
      {
        id: 1,
        ...DEFAULT_ADMIN,
        createdAt: new Date().toISOString(),
      },
    ]);
  }

  if (isSupabaseConfigured) {
    const { data: existing, error: selectError } = await supabase
      .from('users')
      .select('id')
      .eq('email', DEFAULT_ADMIN.email)
      .maybeSingle();

    if (!selectError && !existing) {
      await supabase.from('users').insert([DEFAULT_ADMIN]);
    }
  }
}

export async function signUpClient({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const displayName = name.trim() || normalizedEmail.split('@')[0];

  if (isSupabaseConfigured) {
    const { data: existing, error: checkError } = await supabase
      .from('users')
      .select('id')
      .eq('email', normalizedEmail)
      .maybeSingle();

    if (!checkError) {
      if (existing) {
        throw new Error('An account with this email already exists.');
      }

      const { data, error } = await supabase
        .from('users')
        .insert([{
          email: normalizedEmail,
          password,
          name: displayName,
          role: 'client',
        }])
        .select('id, email, name, role, created_at')
        .single();

      if (!error && data) {
        return mapUserFromDb(data);
      }
    }
    console.warn('Supabase signUpClient fallback to localStorage:', checkError?.message);
  }

  const users = getLocalUsers();
  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    throw new Error('An account with this email already exists.');
  }

  const newUser = {
    id: Date.now(),
    email: normalizedEmail,
    password,
    name: displayName,
    role: 'client',
    createdAt: new Date().toISOString(),
  };
  saveLocalUsers([...users, newUser]);
  const { password: _pw, ...safeUser } = newUser;
  return safeUser;
}

export async function loginUser({ email, password, role }) {
  const normalizedEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('users')
      .select('id, email, password, name, role, created_at')
      .eq('email', normalizedEmail)
      .maybeSingle();

    if (!error) {
      if (!data || data.password !== password) {
        throw new Error('Invalid email or password.');
      }
      if (role && data.role !== role) {
        throw new Error(`This account is registered as "${data.role}", not "${role}".`);
      }
      return mapUserFromDb(data);
    }
    console.warn('Supabase loginUser fallback to localStorage:', error?.message);
  }

  await seedAdmin();
  const users = getLocalUsers();
  const found = users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!found || found.password !== password) {
    throw new Error('Invalid email or password.');
  }
  if (role && found.role !== role) {
    throw new Error(`This account is registered as "${found.role}", not "${role}".`);
  }
  const { password: _pw, ...safeUser } = found;
  return safeUser;
}

export async function createPilot({ name, email, password, adminUser }) {
  if (!adminUser || adminUser.role !== 'admin') {
    throw new Error('Only an administrator can create pilot accounts.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const displayName = name.trim() || normalizedEmail.split('@')[0];

  if (isSupabaseConfigured) {
    const { data: existing, error: checkError } = await supabase
      .from('users')
      .select('id')
      .eq('email', normalizedEmail)
      .maybeSingle();

    if (!checkError) {
      if (existing) {
        throw new Error('A user with this email already exists.');
      }

      const { data, error } = await supabase
        .from('users')
        .insert([{
          email: normalizedEmail,
          password,
          name: displayName,
          role: 'pilot',
        }])
        .select('id, email, name, role, created_at')
        .single();

      if (!error && data) {
        return mapUserFromDb(data);
      }
    }
    console.warn('Supabase createPilot fallback to localStorage:', checkError?.message);
  }

  const users = getLocalUsers();
  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    throw new Error('A user with this email already exists.');
  }

  const newPilot = {
    id: Date.now(),
    email: normalizedEmail,
    password,
    name: displayName,
    role: 'pilot',
    createdAt: new Date().toISOString(),
  };
  saveLocalUsers([...users, newPilot]);
  const { password: _pw, ...safePilot } = newPilot;
  return safePilot;
}

export async function fetchUsersByRole(role) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('users')
      .select('id, email, name, role, created_at')
      .eq('role', role)
      .order('created_at', { ascending: false });

    if (!error && data) {
      return data.map(mapUserFromDb);
    }
    console.warn('Supabase fetchUsersByRole fallback to localStorage:', error?.message);
  }

  return getLocalUsers()
    .filter((u) => u.role === role)
    .map(({ password: _pw, ...safe }) => safe);
}

export async function deleteUser(id, adminUser) {
  if (!adminUser || adminUser.role !== 'admin') {
    throw new Error('Only an administrator can delete accounts.');
  }

  if (isSupabaseConfigured) {
    const { error } = await supabase.from('users').delete().eq('id', id);
    if (!error) return;
    console.warn('Supabase deleteUser fallback to localStorage:', error?.message);
  }

  const updated = getLocalUsers().filter((u) => u.id !== id);
  saveLocalUsers(updated);
}

export async function fetchAllBookings() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('date', { ascending: false });

    if (!error && data) {
      return data.map(mapBookingFromDb);
    }
    console.warn('Supabase fetchAllBookings fallback to localStorage:', error?.message);
  }
  return getAllLocalBookings();
}

const mapServiceFromDb = (row) => ({
  id: row.id,
  name: row.name,
  price: Number(row.price),
  pilotEmail: row.pilot_email,
  pilotName: row.pilot_name,
});

const mapBookingFromDb = (row) => ({
  id: row.id,
  serviceName: row.service_name,
  price: Number(row.price),
  pilotEmail: row.pilot_email,
  pilotName: row.pilot_name,
  clientEmail: row.client_email,
  clientName: row.client_name,
  status: row.status,
  proofUploaded: row.proof_uploaded,
  rating: row.rating,
  comment: row.comment,
  date: row.date,
});

function getLocalServices(pilotEmail = null) {
  if (pilotEmail) {
    return JSON.parse(localStorage.getItem(`services_${pilotEmail}`) || '[]');
  }
  const allServices = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith('services_')) {
      try {
        allServices.push(...JSON.parse(localStorage.getItem(key) || '[]'));
      } catch {
        // ignore malformed entry
      }
    }
  }
  return allServices;
}

function getAllLocalBookings() {
  const allBookings = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith('bookings_')) {
      try {
        allBookings.push(...JSON.parse(localStorage.getItem(key) || '[]'));
      } catch {
        // ignore malformed entry
      }
    }
  }
  return allBookings;
}

export async function fetchAllServices() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      return data.map(mapServiceFromDb);
    }
    console.warn('Supabase fetchAllServices fallback to localStorage:', error?.message);
  }
  return getLocalServices();
}

export async function fetchPilotServices(pilotEmail) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('pilot_email', pilotEmail)
      .order('created_at', { ascending: false });

    if (!error && data) {
      return data.map(mapServiceFromDb);
    }
    console.warn('Supabase fetchPilotServices fallback to localStorage:', error?.message);
  }
  return getLocalServices(pilotEmail);
}

export async function createService({ name, price, pilotEmail, pilotName }) {
  const numericPrice = parseFloat(price);
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('services')
      .insert([{
        name,
        price: numericPrice,
        pilot_email: pilotEmail,
        pilot_name: pilotName,
      }])
      .select()
      .single();

    if (!error && data) {
      return mapServiceFromDb(data);
    }
    console.warn('Supabase createService fallback to localStorage:', error?.message);
  }

  const service = {
    id: Date.now(),
    name,
    price: numericPrice,
    pilotEmail,
    pilotName,
  };
  const existing = getLocalServices(pilotEmail);
  localStorage.setItem(`services_${pilotEmail}`, JSON.stringify([...existing, service]));
  return service;
}

export async function deleteService(id, pilotEmail) {
  if (isSupabaseConfigured) {
    const { error } = await supabase
      .from('services')
      .delete()
      .eq('id', id);

    if (!error) {
      return;
    }
    console.warn('Supabase deleteService fallback to localStorage:', error?.message);
  }

  const updated = getLocalServices(pilotEmail).filter((s) => s.id !== id);
  localStorage.setItem(`services_${pilotEmail}`, JSON.stringify(updated));
}

export async function fetchClientBookings(clientEmail) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('client_email', clientEmail)
      .order('date', { ascending: false });

    if (!error && data) {
      return data.map(mapBookingFromDb);
    }
    console.warn('Supabase fetchClientBookings fallback to localStorage:', error?.message);
  }
  return JSON.parse(localStorage.getItem(`bookings_${clientEmail}`) || '[]');
}

export async function fetchPilotBookings(pilotEmail) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('pilot_email', pilotEmail)
      .order('date', { ascending: false });

    if (!error && data) {
      return data.map(mapBookingFromDb);
    }
    console.warn('Supabase fetchPilotBookings fallback to localStorage:', error?.message);
  }
  return getAllLocalBookings().filter((b) => b.pilotEmail === pilotEmail);
}

export async function createBooking(booking) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('bookings')
      .insert([{
        service_name: booking.serviceName,
        price: Number(booking.price),
        pilot_email: booking.pilotEmail,
        pilot_name: booking.pilotName,
        client_email: booking.clientEmail,
        client_name: booking.clientName,
        status: booking.status || 'pending',
        date: booking.date || new Date().toISOString(),
      }])
      .select()
      .single();

    if (!error && data) {
      return mapBookingFromDb(data);
    }
    console.warn('Supabase createBooking fallback to localStorage:', error?.message);
  }

  const existing = JSON.parse(localStorage.getItem(`bookings_${booking.clientEmail}`) || '[]');
  localStorage.setItem(`bookings_${booking.clientEmail}`, JSON.stringify([...existing, booking]));
  return booking;
}

export async function updateBooking(id, clientEmail, patch) {
  if (isSupabaseConfigured) {
    const dbPatch = {};
    if (patch.status !== undefined) dbPatch.status = patch.status;
    if (patch.proofUploaded !== undefined) dbPatch.proof_uploaded = patch.proofUploaded;
    if (patch.rating !== undefined) dbPatch.rating = patch.rating;
    if (patch.comment !== undefined) dbPatch.comment = patch.comment;

    const { data, error } = await supabase
      .from('bookings')
      .update(dbPatch)
      .eq('id', id)
      .select()
      .single();

    if (!error && data) {
      return mapBookingFromDb(data);
    }
    console.warn('Supabase updateBooking fallback to localStorage:', error?.message);
  }

  const key = `bookings_${clientEmail}`;
  const existing = JSON.parse(localStorage.getItem(key) || '[]');
  const updated = existing.map((b) => (b.id === id ? { ...b, ...patch } : b));
  localStorage.setItem(key, JSON.stringify(updated));
  return updated.find((b) => b.id === id);
}

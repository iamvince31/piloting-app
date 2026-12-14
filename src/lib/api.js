import { supabase, isSupabaseConfigured } from './supabase';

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

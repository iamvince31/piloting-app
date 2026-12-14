import { useState, useEffect, useCallback } from 'react';
import {
  DEFAULT_ADMIN,
  loginUser,
  createPilot,
  fetchUsersByRole,
  deleteUser,
  fetchAllServices,
  fetchAllBookings,
} from '../lib/api';

export default function AdminDashboard({ onNavigate, onLogin, onLogout, currentUser }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [user, setUser] = useState(currentUser?.role === 'admin' ? currentUser : null);
  const [pilots, setPilots] = useState([]);
  const [clients, setClients] = useState([]);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [pilotName, setPilotName] = useState('');
  const [pilotEmail, setPilotEmail] = useState('');
  const [pilotPassword, setPilotPassword] = useState('');
  const [pilotMessage, setPilotMessage] = useState('');
  const [pilotError, setPilotError] = useState('');

  const loadAdminData = useCallback(async () => {
    if (user?.role === 'admin') {
      const [pilotList, clientList, serviceList, bookingList] = await Promise.all([
        fetchUsersByRole('pilot'),
        fetchUsersByRole('client'),
        fetchAllServices(),
        fetchAllBookings(),
      ]);
      setPilots(pilotList);
      setClients(clientList);
      setServices(serviceList);
      setBookings(bookingList);
    }
  }, [user]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const adminData = await loginUser({ email, password, role: 'admin' });
      setUser(adminData);
      setEmail('');
      setPassword('');
      onLogin?.(adminData);
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreatePilot = async (e) => {
    e.preventDefault();
    setPilotError('');
    setPilotMessage('');
    try {
      const created = await createPilot({
        name: pilotName,
        email: pilotEmail,
        password: pilotPassword,
        adminUser: user,
      });
      setPilots((prev) => [created, ...prev]);
      setPilotName('');
      setPilotEmail('');
      setPilotPassword('');
      setPilotMessage(`Pilot "${created.name}" (${created.email}) created.`);
    } catch (err) {
      setPilotError(err.message || 'Failed to create pilot.');
    }
  };

  const handleDeletePilot = async (pilotId) => {
    try {
      await deleteUser(pilotId, user);
      setPilots((prev) => prev.filter((p) => p.id !== pilotId));
    } catch (err) {
      setPilotError(err.message || 'Failed to delete pilot.');
    }
  };

  const handleLogoutClick = () => {
    setUser(null);
    onLogout?.();
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Login</h1>
          <p className="text-sm text-gray-500 mb-6">
            Sign in with an administrator account to manage pilots and platform activity.
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="email"
              placeholder="Admin Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-600"
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-600"
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-slate-800 hover:bg-slate-900 disabled:opacity-50 text-white font-bold py-2 px-4 rounded-lg transition"
            >
              {isSubmitting ? 'Signing in...' : 'Login as Admin'}
            </button>
          </form>

          <div className="mt-4 bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-600">
            <p className="font-semibold text-slate-700">Seeded Admin Credentials:</p>
            <p>Email: <code>{DEFAULT_ADMIN.email}</code></p>
            <p>Password: <code>{DEFAULT_ADMIN.password}</code></p>
          </div>

          <button
            onClick={() => onNavigate('landing')}
            className="w-full mt-4 text-gray-600 hover:text-gray-800 font-semibold"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
            <p className="text-gray-600">Signed in as {user.name} ({user.email})</p>
          </div>
          <button
            onClick={handleLogoutClick}
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-lg transition"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-5">
            <p className="text-sm text-gray-500">Pilots</p>
            <p className="text-3xl font-bold text-purple-600">{pilots.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-5">
            <p className="text-sm text-gray-500">Clients</p>
            <p className="text-3xl font-bold text-green-600">{clients.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-5">
            <p className="text-sm text-gray-500">Services</p>
            <p className="text-3xl font-bold text-blue-600">{services.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-5">
            <p className="text-sm text-gray-500">Bookings</p>
            <p className="text-3xl font-bold text-slate-800">{bookings.length}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Create Pilot Form */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Create Pilot Account</h2>
              <p className="text-sm text-gray-500 mb-4">
                Only administrators can create pilot accounts.
              </p>

              {pilotError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg mb-4 text-sm">
                  {pilotError}
                </div>
              )}

              {pilotMessage && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-3 py-2 rounded-lg mb-4 text-sm">
                  {pilotMessage}
                </div>
              )}

              <form onSubmit={handleCreatePilot} className="space-y-4">
                <input
                  type="text"
                  placeholder="Pilot Full Name"
                  value={pilotName}
                  onChange={(e) => setPilotName(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />

                <input
                  type="email"
                  placeholder="Pilot Email"
                  value={pilotEmail}
                  onChange={(e) => setPilotEmail(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />

                <input
                  type="password"
                  placeholder="Initial Password"
                  value={pilotPassword}
                  onChange={(e) => setPilotPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />

                <button
                  type="submit"
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition"
                >
                  Create Pilot
                </button>
              </form>
            </div>
          </div>

          {/* Registered Pilots List */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Registered Pilots</h2>
              {pilots.length === 0 ? (
                <p className="text-gray-500">No pilots created yet. Use the form to add a pilot.</p>
              ) : (
                <div className="divide-y divide-gray-200">
                  {pilots.map((pilot) => (
                    <div key={pilot.id} className="py-4 flex justify-between items-center">
                      <div>
                        <p className="font-semibold text-gray-800">{pilot.name}</p>
                        <p className="text-sm text-gray-500">{pilot.email}</p>
                      </div>
                      <button
                        onClick={() => handleDeletePilot(pilot.id)}
                        className="bg-red-100 hover:bg-red-200 text-red-700 font-semibold py-1.5 px-4 rounded-lg text-sm transition"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

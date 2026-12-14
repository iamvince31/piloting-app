import { useState, useEffect, useCallback } from 'react';
import { fetchClientBookings, updateBooking, loginUser, signUpClient } from '../lib/api';

export default function ClientDashboard({ onNavigate, onLogin, onLogout, currentUser }) {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [user, setUser] = useState(currentUser);

  const loadBookings = useCallback(async () => {
    if (user) {
      const data = await fetchClientBookings(user.email);
      setBookings(data);
    }
  }, [user]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const clientData = isLoginMode
        ? await loginUser({ email, password, role: 'client' })
        : await signUpClient({ name, email, password });

      setUser(clientData);
      setBookings([]);
      setEmail('');
      setPassword('');
      setName('');
      onLogin?.(clientData);
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogoutClick = () => {
    setUser(null);
    setIsLoginMode(true);
    onLogout();
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">
            {isLoginMode ? 'Client Login' : 'Client Sign Up'}
          </h1>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}
          
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {!isLoginMode && (
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            )}
            
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-bold py-2 px-4 rounded-lg transition"
            >
              {isSubmitting ? 'Please wait...' : isLoginMode ? 'Login' : 'Sign Up'}
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              setIsLoginMode(!isLoginMode);
              setError('');
            }}
            className="w-full mt-4 text-green-700 hover:text-green-900 font-semibold text-sm"
          >
            {isLoginMode ? "Don't have an account? Sign Up" : 'Already have an account? Login'}
          </button>

          <button
            onClick={() => onNavigate('landing')}
            className="w-full mt-2 text-gray-600 hover:text-gray-800 font-semibold"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Client Dashboard</h1>
            <p className="text-gray-600">Welcome, {user.name}</p>
          </div>
          <div className="space-x-4">
            <button
              onClick={() => onNavigate('service-selection')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition"
            >
              Book Service
            </button>
            <button
              onClick={handleLogoutClick}
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-lg transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">My Bookings</h2>

        {bookings.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-600 text-lg">No bookings yet. Start by booking a service!</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {bookings.map((booking) => (
              <BookingCard key={booking.id} booking={booking} user={user} onStatusChange={loadBookings} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function BookingCard({ booking, user, onStatusChange }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [showRatingForm, setShowRatingForm] = useState(false);

  const handleSubmitRating = async () => {
    await updateBooking(booking.id, user.email, { rating, comment });
    setShowRatingForm(false);
    onStatusChange();
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      ongoing: 'bg-blue-100 text-blue-800',
      finished: 'bg-green-100 text-green-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-800">{booking.serviceName}</h3>
          <p className="text-gray-600">Pilot: {booking.pilotName}</p>
        </div>
        <span className={`px-4 py-2 rounded-full font-semibold ${getStatusColor(booking.status)}`}>
          {booking.status.toUpperCase()}
        </span>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-4">
        <div>
          <p className="text-gray-600 text-sm">Service</p>
          <p className="font-semibold">{booking.serviceName}</p>
        </div>
        <div>
          <p className="text-gray-600 text-sm">Price</p>
          <p className="font-semibold">${booking.price}</p>
        </div>
        <div>
          <p className="text-gray-600 text-sm">Date</p>
          <p className="font-semibold">{new Date(booking.date).toLocaleDateString()}</p>
        </div>
      </div>

      {booking.status === 'finished' && !booking.rating && (
        <button
          onClick={() => setShowRatingForm(!showRatingForm)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition"
        >
          Leave a Rating
        </button>
      )}

      {booking.status === 'finished' && booking.rating && (
        <div className="bg-green-50 p-4 rounded-lg">
          <p className="font-semibold">Your Rating: {booking.rating} ⭐</p>
          {booking.comment && <p className="text-gray-600 mt-2">{booking.comment}</p>}
        </div>
      )}

      {showRatingForm && (
        <div className="bg-gray-50 p-4 rounded-lg mt-4 space-y-4">
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Rating</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className={`text-3xl ${rating >= star ? 'text-yellow-400' : 'text-gray-300'}`}
                >
                  ⭐
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">Comment (Optional)</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="3"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleSubmitRating}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition"
            >
              Submit Rating
            </button>
            <button
              onClick={() => setShowRatingForm(false)}
              className="bg-gray-400 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-lg transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

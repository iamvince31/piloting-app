import { useState, useEffect } from 'react';

export default function PilotDashboard({ onNavigate, onLogout, currentUser }) {
  const [isLoginMode, setIsLoginMode] = useState(!currentUser);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [user, setUser] = useState(currentUser);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [newService, setNewService] = useState({ name: '', price: '' });

  useEffect(() => {
    if (user) {
      const savedServices = localStorage.getItem(`services_${user.email}`);
      if (savedServices) {
        setServices(JSON.parse(savedServices));
      }
      
      const allBookings = getAllBookings();
      const pilotBookings = allBookings.filter(b => b.pilotEmail === user.email);
      setBookings(pilotBookings);
    }
  }, [user]);

  const getAllBookings = () => {
    let allBookings = [];
    for (let key in localStorage) {
      if (key.startsWith('bookings_')) {
        try {
          const bookings = JSON.parse(localStorage.getItem(key));
          allBookings = allBookings.concat(bookings);
        } catch (e) {}
      }
    }
    return allBookings;
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const pilotData = { email, password, name: name || email.split('@')[0] };
    setUser(pilotData);
    setEmail('');
    setPassword('');
    setName('');
    setIsLoginMode(false);
  };

  const handleAddService = () => {
    if (newService.name && newService.price) {
      const service = {
        id: Date.now(),
        name: newService.name,
        price: parseFloat(newService.price),
        pilotEmail: user.email,
        pilotName: user.name
      };
      const updated = [...services, service];
      setServices(updated);
      localStorage.setItem(`services_${user.email}`, JSON.stringify(updated));
      setNewService({ name: '', price: '' });
      setShowServiceForm(false);
    }
  };

  const handleDeleteService = (id) => {
    const updated = services.filter(s => s.id !== id);
    setServices(updated);
    localStorage.setItem(`services_${user.email}`, JSON.stringify(updated));
  };

  const handleConfirmPayment = (bookingId) => {
    let allBookings = getAllBookings();
    const updated = allBookings.map(b => 
      b.id === bookingId ? { ...b, status: 'ongoing' } : b
    );
    
    for (let key in localStorage) {
      if (key.startsWith('bookings_')) {
        localStorage.removeItem(key);
      }
    }
    
    const clientBookings = updated.filter(b => b.status);
    if (clientBookings.length > 0) {
      const clientEmail = clientBookings[0].clientEmail;
      localStorage.setItem(`bookings_${clientEmail}`, JSON.stringify(clientBookings));
    }
    
    setBookings(updated.filter(b => b.pilotEmail === user.email));
  };

  const handleUploadProof = (bookingId) => {
    let allBookings = getAllBookings();
    const updated = allBookings.map(b =>
      b.id === bookingId ? { ...b, status: 'finished', proofUploaded: true } : b
    );
    
    for (let key in localStorage) {
      if (key.startsWith('bookings_')) {
        localStorage.removeItem(key);
      }
    }
    
    const clientBookings = updated.filter(b => b.status);
    if (clientBookings.length > 0) {
      const clientEmail = clientBookings[0].clientEmail;
      localStorage.setItem(`bookings_${clientEmail}`, JSON.stringify(clientBookings));
    }
    
    setBookings(updated.filter(b => b.pilotEmail === user.email));
  };

  const handleLogoutClick = () => {
    setUser(null);
    setIsLoginMode(true);
    onLogout();
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">Pilot Login</h1>
          
          <form onSubmit={handleLogin} className="space-y-4">
            {!isLoginMode && (
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            )}
            
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            
            <button
              type="submit"
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition"
            >
              {isLoginMode ? 'Login' : 'Sign Up'}
            </button>
          </form>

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
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Pilot Dashboard</h1>
            <p className="text-gray-600">Welcome, {user.name}</p>
          </div>
          <button
            onClick={handleLogoutClick}
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-lg transition"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Services Section */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">My Services</h2>
            <button
              onClick={() => setShowServiceForm(!showServiceForm)}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-6 rounded-lg transition"
            >
              {showServiceForm ? 'Cancel' : 'Add Service'}
            </button>
          </div>

          {showServiceForm && (
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Service Name"
                  value={newService.name}
                  onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <input
                  type="number"
                  placeholder="Price"
                  value={newService.price}
                  onChange={(e) => setNewService({ ...newService, price: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <button
                  onClick={handleAddService}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition"
                >
                  Add Service
                </button>
              </div>
            </div>
          )}

          {services.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <p className="text-gray-600 text-lg">No services yet. Add your first service!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {services.map((service) => (
                <div key={service.id} className="bg-white rounded-lg shadow p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">{service.name}</h3>
                      <p className="text-purple-600 font-semibold text-lg">${service.price}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteService(service.id)}
                      className="text-red-600 hover:text-red-800 font-bold"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bookings Section */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Booking Requests</h2>

          {bookings.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <p className="text-gray-600 text-lg">No booking requests yet.</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {bookings.map((booking) => (
                <BookingRequestCard 
                  key={booking.id} 
                  booking={booking} 
                  onConfirmPayment={handleConfirmPayment}
                  onUploadProof={handleUploadProof}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function BookingRequestCard({ booking, onConfirmPayment, onUploadProof }) {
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
          <p className="text-gray-600">Client: {booking.clientName}</p>
          <p className="text-gray-600 text-sm">{booking.clientEmail}</p>
        </div>
        <span className={`px-4 py-2 rounded-full font-semibold ${getStatusColor(booking.status)}`}>
          {booking.status.toUpperCase()}
        </span>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-4">
        <div>
          <p className="text-gray-600 text-sm">Price</p>
          <p className="font-semibold">${booking.price}</p>
        </div>
        <div>
          <p className="text-gray-600 text-sm">Date</p>
          <p className="font-semibold">{new Date(booking.date).toLocaleDateString()}</p>
        </div>
        <div>
          <p className="text-gray-600 text-sm">Status</p>
          <p className="font-semibold">{booking.status}</p>
        </div>
      </div>

      <div className="flex gap-3">
        {booking.status === 'pending' && (
          <button
            onClick={() => onConfirmPayment(booking.id)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition"
          >
            Confirm Payment
          </button>
        )}

        {booking.status === 'ongoing' && (
          <button
            onClick={() => onUploadProof(booking.id)}
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition"
          >
            Upload Completion Proof
          </button>
        )}

        {booking.status === 'finished' && (
          <div className="text-green-600 font-semibold">
            ✓ Completed & Waiting for Client Confirmation
          </div>
        )}
      </div>
    </div>
  );
}

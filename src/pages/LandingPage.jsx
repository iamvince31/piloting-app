export default function LandingPage({ onNavigate }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
      <div className="text-center text-white px-4">
        <h1 className="text-5xl md:text-6xl font-bold mb-6">PilotHub</h1>
        <p className="text-xl md:text-2xl mb-12 max-w-2xl mx-auto">
          Connect with professional pilots for your aviation needs. Book services, make payments, and track your orders in real-time.
        </p>
        
        <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto">
          <div className="bg-white text-blue-600 rounded-lg shadow-lg p-4 flex flex-col justify-between">
            <button
              onClick={() => onNavigate('client-login')}
              className="hover:bg-blue-50 font-bold py-2 px-4 rounded-lg transition"
            >
              <div className="text-2xl mb-2">👤</div>
              Client Login
            </button>
            <button
              onClick={() => onNavigate('client-register')}
              className="mt-2 text-sm font-semibold text-green-700 hover:text-green-900 underline"
            >
              New client? Register
            </button>
          </div>
          
          <button
            onClick={() => onNavigate('pilot-login')}
            className="bg-white text-blue-600 hover:bg-blue-50 font-bold py-4 px-8 rounded-lg shadow-lg transition transform hover:scale-105"
          >
            <div className="text-2xl mb-2">✈️</div>
            I'm a Pilot
          </button>

          <button
            onClick={() => onNavigate('admin-login')}
            className="bg-slate-900 text-white hover:bg-slate-800 font-bold py-4 px-8 rounded-lg shadow-lg transition transform hover:scale-105 border border-slate-700"
          >
            <div className="text-2xl mb-2">🛡️</div>
            Admin Portal
          </button>
        </div>
      </div>
    </div>
  );
}

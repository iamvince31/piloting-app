import { useState, useEffect } from 'react';

export default function ServiceSelection({ onNavigate }) {
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('piloter_app_state');
    if (saved) {
      const state = JSON.parse(saved);
      setCurrentUser(state.currentUser);
    }

    // Load all services from all pilots
    const allServices = [];
    for (let key in localStorage) {
      if (key.startsWith('services_')) {
        try {
          const pilotServices = JSON.parse(localStorage.getItem(key));
          allServices.push(...pilotServices);
        } catch (e) {}
      }
    }
    setServices(allServices);
  }, []);

  const handleSelectService = (service) => {
    setSelectedService(service);
  };

  const handleProceedToPayment = () => {
    if (selectedService && currentUser) {
      const booking = {
        id: Date.now(),
        serviceName: selectedService.name,
        price: selectedService.price,
        pilotEmail: selectedService.pilotEmail,
        pilotName: selectedService.pilotName,
        clientEmail: currentUser.email,
        clientName: currentUser.name,
        status: 'pending',
        date: new Date().toISOString()
      };

      localStorage.setItem('pending_booking', JSON.stringify(booking));
      onNavigate('payment');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">Select a Service</h1>
          <button
            onClick={() => onNavigate('client-dashboard')}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition"
          >
            Back to Dashboard
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 grid md:grid-cols-3 gap-6">
        {services.length === 0 ? (
          <div className="col-span-full bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-600 text-lg">No services available yet.</p>
          </div>
        ) : (
          <>
            {/* Services List */}
            <div className="md:col-span-2">
              <div className="space-y-4">
                {services.map((service) => (
                  <div
                    key={service.id}
                    onClick={() => handleSelectService(service)}
                    className={`bg-white rounded-lg shadow-md p-6 cursor-pointer transition transform hover:scale-102 ${
                      selectedService?.id === service.id
                        ? 'ring-2 ring-blue-600 shadow-lg'
                        : 'hover:shadow-lg'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800">{service.name}</h3>
                        <p className="text-gray-600 mt-2">Pilot: {service.pilotName}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-bold text-blue-600">${service.price}</p>
                        <p className="text-gray-600 text-sm">per service</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary Section */}
            <div className="md:col-span-1">
              <div className="bg-white rounded-lg shadow-lg p-6 sticky top-8">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Order Summary</h3>

                {selectedService ? (
                  <>
                    <div className="space-y-4 mb-6">
                      <div>
                        <p className="text-gray-600 text-sm">Service</p>
                        <p className="font-semibold text-gray-800">{selectedService.name}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-sm">Pilot</p>
                        <p className="font-semibold text-gray-800">{selectedService.pilotName}</p>
                      </div>
                      <div className="border-t border-gray-200 pt-4">
                        <p className="text-gray-600 text-sm">Price</p>
                        <p className="text-3xl font-bold text-blue-600">${selectedService.price}</p>
                      </div>
                    </div>

                    <button
                      onClick={handleProceedToPayment}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition"
                    >
                      Proceed to Payment
                    </button>
                  </>
                ) : (
                  <p className="text-gray-600 text-center">Select a service to continue</p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

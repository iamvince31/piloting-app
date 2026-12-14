import { useState, useEffect } from 'react';

export default function Payment({ onNavigate }) {
  const [booking, setBooking] = useState(null);
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  useEffect(() => {
    const pendingBooking = localStorage.getItem('pending_booking');
    if (pendingBooking) {
      setBooking(JSON.parse(pendingBooking));
    }
  }, []);

  const handlePayment = (e) => {
    e.preventDefault();
    
    if (!cardNumber || !expiryDate || !cvv || !cardHolder) {
      alert('Please fill in all payment details');
      return;
    }

    setIsProcessing(true);

    // Simulate payment processing
    setTimeout(() => {
      if (booking) {
        // Save the booking with pending status
        const bookings = JSON.parse(localStorage.getItem(`bookings_${booking.clientEmail}`) || '[]');
        bookings.push(booking);
        localStorage.setItem(`bookings_${booking.clientEmail}`, JSON.stringify(bookings));

        // Clear pending booking
        localStorage.removeItem('pending_booking');

        setIsProcessing(false);
        setPaymentSuccess(true);
      }
    }, 2000);
  };

  if (!booking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <p className="text-gray-600 text-lg">No booking found. Please select a service first.</p>
          <button
            onClick={() => onNavigate('service-selection')}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition"
          >
            Go Back to Services
          </button>
        </div>
      </div>
    );
  }

  if (paymentSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md text-center">
          <div className="text-6xl mb-4">✓</div>
          <h1 className="text-3xl font-bold text-green-600 mb-4">Payment Successful!</h1>
          <p className="text-gray-600 mb-6">Your booking is now pending pilot confirmation.</p>
          
          <div className="bg-gray-50 p-4 rounded-lg mb-6 text-left space-y-3">
            <div>
              <p className="text-gray-600 text-sm">Service</p>
              <p className="font-semibold">{booking.serviceName}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Pilot</p>
              <p className="font-semibold">{booking.pilotName}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Amount Paid</p>
              <p className="font-semibold text-lg">${booking.price}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Status</p>
              <p className="font-semibold text-yellow-600">PENDING</p>
            </div>
          </div>

          <button
            onClick={() => onNavigate('client-dashboard')}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-800">Payment</h1>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8 grid md:grid-cols-3 gap-8">
        {/* Payment Form */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Payment Details</h2>

            <form onSubmit={handlePayment} className="space-y-6">
              {/* Card Holder */}
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Card Holder Name</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Card Number */}
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Card Number</label>
                <input
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\s/g, '');
                    if (value.length <= 16) {
                      const formatted = value.replace(/(\d{4})/g, '$1 ').trim();
                      setCardNumber(formatted);
                    }
                  }}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Expiry and CVV */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Expiry Date</label>
                  <input
                    type="text"
                    placeholder="MM/YY"
                    value={expiryDate}
                    onChange={(e) => {
                      let value = e.target.value.replace(/\D/g, '');
                      if (value.length >= 2) {
                        value = value.substring(0, 2) + '/' + value.substring(2, 4);
                      }
                      setExpiryDate(value);
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">CVV</label>
                  <input
                    type="text"
                    placeholder="123"
                    value={cvv}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '');
                      if (value.length <= 3) {
                        setCvv(value);
                      }
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className={`w-full font-bold py-3 px-4 rounded-lg transition ${
                  isProcessing
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {isProcessing ? 'Processing...' : 'Complete Payment'}
              </button>
            </form>

            <p className="text-gray-600 text-sm mt-6">
              💡 This is a demo app. Use any test card details to proceed.
            </p>
          </div>
        </div>

        {/* Order Summary */}
        <div>
          <div className="bg-white rounded-lg shadow-lg p-6 sticky top-8">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Order Summary</h3>

            <div className="space-y-4 mb-6">
              <div>
                <p className="text-gray-600 text-sm">Service</p>
                <p className="font-semibold text-gray-800">{booking.serviceName}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Pilot</p>
                <p className="font-semibold text-gray-800">{booking.pilotName}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Service Price</p>
                <p className="text-2xl font-bold text-blue-600">${booking.price}</p>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-800">Total</span>
                <span className="text-2xl font-bold text-blue-600">${booking.price}</span>
              </div>
            </div>

            <button
              onClick={() => onNavigate('service-selection')}
              className="w-full mt-6 text-gray-600 hover:text-gray-800 font-semibold"
            >
              Back to Services
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

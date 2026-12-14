# PilotHub - Piloting Service Platform

A modern, full-stack aviation services marketplace built with React, Vite, and Tailwind CSS. PilotHub connects clients with professional pilots for aviation services with an integrated booking, payment, and service management system.

## 🎯 Features

### For Clients
- **User Authentication**: Secure login and signup
- **Service Discovery**: Browse available services from pilots
- **Service Booking**: Select and book aviation services
- **Payment Processing**: Integrated payment gateway with card details
- **Booking Management**: Track all bookings with status updates
- **Rating System**: Leave ratings and comments for completed services
- **Status Tracking**: Real-time status updates (Pending → Ongoing → Finished)

### For Pilots
- **User Authentication**: Secure pilot login and registration
- **Service Management**: Create, list, and manage services with pricing
- **Booking Dashboard**: View and manage all booking requests
- **Payment Confirmation**: Confirm payment and start service delivery
- **Completion Proof**: Upload completion proof when service is done
- **Client Information**: Access client details for communication

## 📋 Service Workflow

```
Client Side:
1. Login/Register as Client
2. Browse available services from pilots
3. Select service and proceed to payment
4. Enter payment details and complete payment
5. Booking status becomes "PENDING"
6. Wait for pilot to confirm payment
7. Once status changes to "ONGOING", service is in progress
8. After pilot uploads proof, status becomes "FINISHED"
9. Leave a rating and comment (1-5 stars)

Pilot Side:
1. Login/Register as Pilot
2. Create services with name and price
3. View incoming booking requests
4. Confirm payment to start service (status: PENDING → ONGOING)
5. Upload completion proof when done (status: ONGOING → FINISHED)
6. Wait for client to confirm and rate the service
```

## 🚀 Tech Stack

- **Frontend Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: React Hooks + localStorage
- **Storage**: Browser LocalStorage (for demo purposes)

## 📦 Installation

### Prerequisites
- Node.js (v16+)
- npm or yarn

### Setup

```bash
# Navigate to project directory
cd D:/Projects/piloting/piloting-app

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The application will be available at `http://localhost:5173`

## 📂 Project Structure

```
piloting-app/
├── src/
│   ├── pages/
│   │   ├── LandingPage.jsx          # Welcome page with login options
│   │   ├── ClientDashboard.jsx      # Client login and dashboard
│   │   ├── PilotDashboard.jsx       # Pilot login and dashboard
│   │   ├── ServiceSelection.jsx     # Service browsing and selection
│   │   ├── Payment.jsx              # Payment processing page
│   │   └── NotFound.jsx             # 404 page
│   ├── App.jsx                      # Main app component with routing
│   ├── App.css                      # App styles
│   ├── index.css                    # Tailwind CSS imports
│   └── main.jsx                     # React entry point
├── public/
├── tailwind.config.js               # Tailwind configuration
├── postcss.config.cjs               # PostCSS configuration
├── vite.config.js                   # Vite configuration
├── package.json
└── index.html                       # HTML entry point
```

## 🔐 Authentication

The app uses a simple email/password authentication system with localStorage for demo purposes.

**Client Login:**
- Email: any@email.com
- Password: any value

**Pilot Login:**
- Email: any@email.com  
- Password: any value

> **Note**: For production, replace with proper backend authentication (JWT, OAuth, etc.)

## 💳 Payment System

The payment page accepts:
- **Card Number**: Any 16-digit number
- **Expiry Date**: MM/YY format
- **CVV**: Any 3-digit number
- **Card Holder**: Any name

> **Note**: This is a demo app. For production, integrate with real payment providers (Stripe, PayPal, etc.)

## 📊 Data Storage

Data is stored in browser localStorage with the following keys:
- `piloter_app_state`: Current user session state
- `services_[email]`: Pilot's services
- `bookings_[email]`: Client's bookings
- `pending_booking`: Booking in checkout

> **Note**: For production, use a proper backend database (MongoDB, PostgreSQL, etc.)

## 🎨 UI Components

### Status Badges
- **PENDING** (Yellow): Payment confirmed, waiting for pilot
- **ONGOING** (Blue): Service in progress
- **FINISHED** (Green): Service completed

### Key Pages
- **Landing Page**: Choose between client and pilot roles
- **Service Selection**: Browse and filter available services
- **Payment**: Secure checkout process
- **Dashboard**: Manage bookings/services and track status

## 🔄 Booking Status Flow

```
PENDING
   ↓ (Pilot confirms payment)
ONGOING
   ↓ (Pilot uploads completion proof)
FINISHED
   ↓ (Client leaves rating)
COMPLETED
```

## 🎯 Future Enhancements

- Backend API integration
- Real payment gateway integration
- Real-time notifications with WebSockets
- Advanced search and filtering
- Review and rating analytics
- Pilot verification system
- Insurance and liability management
- Multi-language support
- Mobile app version
- Video call integration for bookings
- Admin dashboard for moderation

## 📝 License

This project is open source and available for educational and commercial use.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a pull request or open an issue.

## 📧 Support

For questions or support, please reach out through the contact page or email support.

---

**Happy Flying! ✈️**

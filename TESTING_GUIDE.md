# PilotHub - Test Walkthrough Guide

This guide will help you test all features of the PilotHub application.

## 🚀 Getting Started

1. Open `http://localhost:5173` in your browser
2. You should see the landing page with two buttons: "I'm a Client" and "I'm a Pilot"

## 👤 CLIENT WORKFLOW TEST

### Step 1: Client Registration & Login
1. Click **"I'm a Client"** button
2. Register with:
   - **Name**: John Smith
   - **Email**: client@example.com
   - **Password**: password123
3. Click **"Sign Up"** button
4. You should be redirected to **Service Selection** page

### Step 2: Browse Services
1. You'll see the Service Selection page
2. At this point, no services will be visible (we'll create them as a pilot first)
3. Click **"Back to Dashboard"** to go to your client dashboard

### Step 3: Setup Pilot Services (Optional)
- For now, go back to landing and create a pilot account with services
- Then come back to test as a client

## ✈️ PILOT WORKFLOW TEST

### Step 1: Pilot Registration & Login
1. Click **"I'm a Pilot"** button
2. Register with:
   - **Name**: Captain John Doe
   - **Email**: pilot@example.com
   - **Password**: password123
3. Click **"Sign Up"** button
4. You should see the **Pilot Dashboard**

### Step 2: Create Services
1. Click **"Add Service"** button
2. Add your first service:
   - **Service Name**: Commercial Pilot License Training
   - **Price**: 5000
3. Click **"Add Service"**
4. Create another service:
   - **Service Name**: Flight Review Checkup
   - **Price**: 500
5. You should see both services displayed in cards

### Step 3: Manage Services
- To delete a service, click the **"✕"** button on the service card
- Services persist in localStorage

## 💳 COMPLETE BOOKING CYCLE TEST

### Part 1: Client Books Service
1. Logout from pilot dashboard (click **"Logout"**)
2. Go back to landing page
3. Click **"I'm a Client"**
4. Login with the client credentials you created:
   - **Email**: client@example.com
   - **Password**: password123
5. You'll be on the Service Selection page
6. Click on a pilot's service (e.g., "Commercial Pilot License Training - $5000")
7. The service card will be highlighted with a blue ring
8. Click **"Proceed to Payment"** button

### Part 2: Payment Processing
1. Fill in payment details:
   - **Card Holder Name**: John Smith
   - **Card Number**: 4532123456789012
   - **Expiry Date**: 12/25
   - **CVV**: 123
2. Click **"Complete Payment"** button
3. Wait 2 seconds for processing
4. You should see a success page with:
   - Green checkmark
   - "Payment Successful!" message
   - Booking details summary
   - Status showing as "PENDING"
5. Click **"Go to Dashboard"**

### Part 3: Track Booking Status
1. You're now on the **Client Dashboard**
2. Under "My Bookings" you should see:
   - Service name
   - Pilot name
   - Price: $5000
   - Status badge in yellow "PENDING"
   - Booking details (Service, Price, Date)
3. Status is PENDING until pilot confirms payment

## ✅ PILOT CONFIRMS PAYMENT & COMPLETES SERVICE

### Part 1: Confirm Payment
1. Logout from client dashboard
2. Go back to landing page
3. Click **"I'm a Pilot"**
4. Login with pilot credentials:
   - **Email**: pilot@example.com
   - **Password**: password123
5. Under "Booking Requests" you should see:
   - The booking from the client
   - Status showing "PENDING" in yellow
   - Client information
6. Click **"Confirm Payment"** button
7. The booking status should change to "ONGOING" (blue badge)

### Part 2: Upload Completion Proof
1. With the booking now in "ONGOING" status
2. Click **"Upload Completion Proof"** button
3. The booking status changes to "FINISHED" (green badge)
4. Text shows "✓ Completed & Waiting for Client Confirmation"

## ⭐ CLIENT RATES SERVICE

### Part 1: Return to Client Dashboard
1. Logout from pilot dashboard
2. Login as client again
3. Go to your Client Dashboard
4. Find the booking that now shows "FINISHED" status (green badge)

### Part 2: Leave Rating
1. Click **"Leave a Rating"** button on the finished booking
2. A rating form appears with:
   - 5-star rating selector
   - Optional comment field
3. Click on stars to rate (1-5 stars)
   - Click ⭐ multiple times to select rating
4. Optionally enter a comment:
   - "Great service! Very professional and experienced pilot."
5. Click **"Submit Rating"** button
6. The rating form closes
7. A green box appears showing:
   - "Your Rating: [X] ⭐"
   - Your comment (if provided)

## 📊 BOOKING LIFECYCLE SUMMARY

```
Created (Payment) → PENDING (waiting for pilot confirmation)
              ↓
        (Pilot confirms) → ONGOING (service in progress)
              ↓
     (Pilot uploads proof) → FINISHED (waiting for client rating)
              ↓
        (Client rates) → COMPLETED (booking fully closed)
```

## 🔄 Additional Tests

### Test Multiple Clients & Pilots
1. Create 2-3 different client and pilot accounts
2. Create multiple services per pilot
3. Book services from different pilots
4. See how the dashboard displays multiple bookings

### Test Data Persistence
1. Create a booking and log out
2. Close the browser tab and reopen localhost:5173
3. Login again - your data should still be there
4. This tests localStorage persistence

### Test Invalid Operations
1. Try to proceed to payment without selecting a service
2. Try to submit payment with empty fields
3. Try to access pilot dashboard as a client (via URL)

## 🐛 Common Issues & Solutions

### Services Not Showing
- Ensure you've logged in as a pilot and created services
- Services are specific to pilot email, so check if you're on the same account

### Payment Not Processing
- Fill in ALL payment fields correctly
- Card number should be 16 digits
- Expiry should be MM/YY format

### Data Not Persisting
- Check browser's localStorage (DevTools > Application > LocalStorage)
- Clear localStorage if you want to reset all data

### Session Lost
- Login data is saved in localStorage
- If you clear browser data, you'll need to login again

## ✨ Key Features Checklist

- [x] Client login/registration
- [x] Pilot login/registration
- [x] Pilot creates services
- [x] Client browses services
- [x] Client books service
- [x] Payment processing page
- [x] Status tracking (PENDING → ONGOING → FINISHED)
- [x] Pilot confirms payment
- [x] Pilot uploads completion proof
- [x] Client leaves ratings
- [x] Data persistence with localStorage
- [x] Responsive design with Tailwind CSS
- [x] Status badges with colors
- [x] Complete booking lifecycle

---

**Enjoy testing PilotHub! ✈️**

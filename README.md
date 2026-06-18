# Delivery Slot Booking System

A simple web app to store delivery slots with capacity, book slots, prevent overbooking, suggest the next available slot, and display availability.

## Features

- View available delivery slots with booked and capacity details
- Book a slot through the dropdown form
- Prevent overbooking by disabling full slots
- Suggest the next available slot
- Persist data in browser local storage

Added features in this enhanced submission:

- Dashboard counters (total/available/full bookings)
- Filter slots (All / Available only / Full)
- Progress bars with occupancy color (green/yellow/red)
- Confirmation popup before booking
- Toast notifications for success/errors/info
- Auto-select next available slot when selected becomes full
- Booking timestamp history persisted in `localStorage`
- CSV export for booking history
- Empty state when all slots are full
- Reset button to restore seeded slots and clear history

Future Improvements:

- User authentication
- Real-time multi-user booking
- Database integration
- Email/SMS notifications
- Admin dashboard

## Setup and Run Instructions

1. Open the `delivery-slot-booking` folder in Visual Studio Code or your preferred editor.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Build the production site:
   ```bash
   npm run build
   ```
5. Preview the production build:
   ```bash
   npm run preview
   ```

There is no backend required for this demo. The app runs entirely in the browser.

## Technology Stack

- HTML
- CSS
- JavaScript

## Assumptions

- The app stores slot booking state locally in the browser using `localStorage`.
- Slot data is seeded with a few sample time windows and capacities.
- There is no authentication or persistent shared backend in this demo.
 - The app stores slot booking state locally in the browser using `localStorage`. For production, move slot state to a backend with transaction/locking and implement real-time synchronization to handle concurrent bookings.

## AI Development Note

I used GitHub Copilot and ChatGPT-style guidance to help design the slot model, create validation logic, and write user-friendly UI behavior. The AI assistance helped speed up development by suggesting a clean form flow, handling edge cases like full slots, and refining the user interface.

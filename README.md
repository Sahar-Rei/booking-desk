# Booking Desk

Booking website and order management for 30-minute sessions on Tashkent time (UTC+5).
React, Vite, Tailwind CSS v4, Lucide icons. No backend: data lives in `localStorage`.

## Run

Requires Node 22.12 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # time, phone and booking-store rules
npm run build    # production build in dist/
```

## Structure

```
booking-desk/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx                  entry point
│   ├── App.jsx                   view state and wiring
│   ├── index.css                 design tokens
│   ├── utils/
│   │   ├── timeUtils.js          UTC <-> UTC+5, slot generation, past slots
│   │   └── phone.js              +998 formatting and validation
│   ├── services/
│   │   ├── bookingStore.js       rules, double-booking protection, persistence
│   │   ├── lock.js               exclusive lock (in-tab queue + Web Locks)
│   │   ├── seedData.js           demo bookings and test clients
│   │   └── index.js              app-wide store instance
│   ├── hooks/                    useBookings, useNow, useSchedule, useRaceTest
│   ├── context/ToastContext.jsx  notifications
│   └── components/
│       ├── layout/               TopBar
│       ├── booking/              BookingCalendar, DatePicker, DayRail, SlotGrid, BookingModal
│       ├── client/               ClientView, MyOrders, BookingCard
│       ├── admin/                AdminView, OrderFilters, OrderList, filterBookings
│       ├── testing/              TestBar, TestPhonesDrawer, ConcurrencyReport
│       └── ui/                   Button, Modal, PhoneInput, Segmented, StatusPill
└── tests/
```

## Business rules

| Rule | Behaviour |
| --- | --- |
| Hours | 08:00–19:00 every day, 20 slots of 30 minutes |
| Break | 14:00–15:00 is never bookable |
| Window | Today plus 14 days, by the Tashkent calendar |
| Past slots | Closed from the moment they start |
| Confirmed, completed | Hold the slot |
| Cancelled | Frees the slot |
| Complete | Only once the session has started |
| Client cancel | Own booking (by phone), before it starts |

## Double-booking protection

`createBooking` pre-checks the slot, then takes an exclusive lock, re-reads storage,
re-checks and writes a new data version with no `await` in between. Open tabs update
through the `storage` event. To try it, select a time and press
**Simulate concurrent double-booking**.

## Before real clients use it

This is a front end with browser storage, so each device has its own bookings.

1. Move `bookingStore.js` behind an API and a database. Enforce uniqueness there,
   for example `CREATE UNIQUE INDEX ON bookings (start_utc) WHERE status <> 'cancelled';`
2. Verify phone numbers with an SMS code. Today anyone who knows a number can view
   and cancel its bookings.
3. Put the admin view behind staff sign-in.
4. Take "now" from the server, so a wrong device clock cannot open past slots.
5. Remove the testing bar and demo data (`components/testing`, `seedData.js`, `useRaceTest.js`).

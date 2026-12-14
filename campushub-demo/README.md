# CampusHub mobile app simulation

The browser demo follows the [original college wireframe](../assets/project-artifacts/CampusHub_Clickable_Prototype.pdf) and keeps the same phone-sized layout and bottom tabs on mobile and desktop. It runs from GitHub Pages at `/campushub-demo/` with no build or backend. Serve the repository over HTTP to test locally; direct `file://` access cannot load the JavaScript modules.

| Original PDF pages | In the browser demo |
| --- | --- |
| 1, 30 | Screen overview and trailing blank page; not app screens. |
| 2–7 | Sample sign-in, account creation, email and SMS verification. Open Settings → Logout to try these screens. |
| 8–12 | Mya’s Home, Quick Access, Courses, Grades, Messages, Groups, and Announcements. |
| 13–20 | Campus Resources: Housing, Library, Study Rooms, Laundry, Dining, Recreation, Parking, and Student Support. |
| 21–22 | Searchable campus map, event filters, and RSVP save/remove. |
| 23–29 | Settings, accessibility controls, navigation language, notification preferences, sample payment methods, scripted support, and demo policies. |

Try **Resources → Study Rooms → Reserve Room A → Confirm Reservation**, then cancel it from **My Reservations**. Sample bookings, RSVPs, balances, and preferences are stored only in this browser; **Settings → Reset Demo** clears them. Supported saved bookings and RSVPs from the previous demo are carried over. Sign-in, campus access, scans, NFC, payments, support, and notifications are simulated: no real account, campus system, external AI, or payment provider is contacted.

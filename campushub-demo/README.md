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

## Expanded campus experience

- **Back** stays visible at the top of every screen. It follows app history, uses a logical parent for a direct link, and returns to the portfolio project page from a fresh Home visit.
- **Resources** has Career Resources, Counseling & Wellness, Campus HR, and Degree Explorer. Event dates are presented as a sample upcoming week; the degree examples are not announced university programs.
- **Owl Nest** has sample discussions that can be liked and replied to locally. **Campus Points** awards 10 points once per local calendar day after a sample check-in. After checking in, claim each activity reward once for liking a discussion, replying, or marking a degree as explored. These points have no cash value and are not shared across browsers.
- Counseling bookings are sample appointments only. The demo does not collect counseling details or contact a campus office, and resetting the demo clears appointments, discussions, and points along with the other local data.

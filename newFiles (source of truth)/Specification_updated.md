# RailReserve — Product, Functional, UI/UX & Technical Specification

**Purpose:** Primary product and implementation specification for RailReserve. This document supersedes the earlier PHP-only, desktop-first specification.

**Product positioning:** RailReserve is a realistic railway-reservation system simulation. It models train search, capacity, temporary reservations, payment attempts, booking confirmation, cancellations, refunds, complaints, and administration. It is not an official railway service: do not claim access to live railway inventory, official railway tickets, or real train-running information. Use the payment provider's Test/Sandbox Mode initially.

---

## 1. Product goals and priorities

Build a polished, responsive full-stack application that feels like a real railway booking platform and correctly handles concurrency, payment verification, failed payments, refunds, and operational administration.

### P0 — Essential
- Authentication and role-based access.
- Responsive homepage, train search, station autocomplete, and results.
- Passenger details and fare summary.
- Temporary capacity hold / pending booking.
- Payment gateway sandbox integration.
- Server-side payment verification and signed webhook processing.
- Unique PNR and booking confirmation.
- Prevention of overbooking and duplicate payment processing.
- Expiry and release of abandoned pending reservations.
- My Bookings, PNR enquiry, ticket view/print.
- Cancellation and refund workflow.
- Admin dashboard and train/station/booking/payment management.
- Complaint submission and tracking.
- Security, validation, error handling, and integration tests.

### P1 — Valuable
- Search filters and sorting.
- Transparent fare breakdown.
- In-app notifications.
- Admin analytics and reports.
- Refund and complaint management.
- Alternative train suggestions based on actual available records.
- Email notifications or a clearly labelled development-mode email simulator.
- RAC/waiting-list simulation only after its data model is designed.

### P2 — Optional advanced
- Class-wise inventory (SL, 3A, 2A, 1A, CC, etc.).
- Coaches and individual seat/berth allocation.
- Preference-aware berth allocation.
- Waiting-list movement after cancellation.
- Intermediate route stops and running-day calendars.
- Locally simulated train running status.

Do not implement advanced features as frontend-only mockups or invent schema fields. Identify the schema changes first, then update the ER diagram and SQL.

---

## 2. Technology and architecture

### Preferred stack
- Frontend: Next.js, React, TypeScript.
- Styling: Tailwind CSS or an equivalent maintainable component styling approach.
- Backend: Node.js + TypeScript using Express or Next.js server-side route handlers. Keep business logic in service modules.
- Database: MySQL.
- Database access: typed SQL or an ORM such as Prisma/Drizzle, provided transactions and the approved SQL schema remain clear.
- Payment provider: Razorpay Test Mode initially.
- Authentication: secure server-managed sessions or a carefully implemented session strategy. Do not store sensitive authentication tokens in localStorage.
- Version control: Git and GitHub.

The app can run locally during development. PHP/XAMPP is not mandatory after migration. MySQL may remain local initially and move to a managed database later.

### Architecture boundaries
- Frontend: pages, components, forms, responsive UI, client-side interaction.
- Backend: authentication, authorization, validation, booking rules, inventory, payment orchestration, refunds, notifications, admin operations.
- Database: persistent application state.
- Payment provider: hosted checkout/payment processing.

Critical booking/payment state must only be changed through the backend. Never let the browser directly mark a payment successful or a booking confirmed. Never store card numbers, CVV, UPI PIN, or bank credentials.

### Environment and code standards
- Use environment variables for DB credentials, session secrets, provider keys/secrets, webhook secret, app URL, and optional email credentials.
- Provide `.env.example` with placeholder names only. Never commit real secrets.
- Support local development and payment test mode. Do not enable live payments by default.
- Use TypeScript consistently, focused components, separate controllers/routes, services, validation, and database access.
- Use transactions for multi-step state changes, parameterized queries/safe ORM methods, useful logs, and consistent API errors.
- Do not expose secrets, stack traces, or sensitive personal/payment data.
- No dead links, placeholder buttons, fake charts, or non-functional controls.

---

## 3. Roles and authorization

### Passenger/User
Can register, log in/out, manage profile, search trains, view availability, book passengers, pay, view booking/payment history, view/print tickets, check PNR, cancel eligible bookings, track refunds, submit complaints, and receive notifications.

### Admin
Can access a protected dashboard, view metrics, manage trains/stations, inspect users/bookings/payments/refunds, review complaints, and view reports.

### Rules
- Admin accounts are created through a controlled setup/seed process. Public registration always creates a normal passenger account.
- Every protected backend endpoint enforces authentication, role, and ownership.
- Users can access only their own profile, bookings, passengers, payments, tickets, complaints, and notifications.
- Never trust browser-supplied user ID, role, fare, amount, booking status, passenger count, or payment status.
- Hiding a control is not authorization.
- Log sensitive admin actions. Never expose password hashes or provider secrets.

---

## 4. Passenger-facing functionality

### 4.1 Homepage
Provide RailReserve branding, responsive navigation, a prominent search panel, From/To station autocomplete, journey date, swap-stations control, Search Trains button, and useful links to PNR Status, My Bookings, Help, and Login. Explain the basic booking process briefly. Homepage must work for logged-in and logged-out visitors. Preserve search criteria if a logged-out visitor must log in before viewing results.

### 4.2 Registration, login, profile
- Registration fields: full name, email, optional phone, password, confirm password.
- Validate required fields, email, password confirmation, and unique email.
- Hash passwords with a secure password-hashing algorithm.
- Shared login for passenger/admin; secure sessions; renew session after login; destroy session on logout.
- Profile: view/edit own name, email, and phone. Validate on backend. Do not expose password hashes.
- Password change/reset may be added as a separate secure flow; do not show a fake control.

### 4.3 Train search and autocomplete
Search by source, destination, and journey date. Autocomplete must support station name, station code, and city; resolve suggestions to actual station records; support keyboard navigation; and use accessible labels. Prevent same source/destination and reject invalid/past dates.

**Initial route model:** fixed direct source/destination and daily schedules. Do not imply intermediate-stop or connecting-train search exists unless the schema and backend are extended.

### 4.4 Search results
Each result displays train number/name, source/destination, departure/arrival, duration (including overnight arrival), journey date, fare per passenger, available/total capacity, availability label, and Book action. Add sort by fare, departure, arrival, and duration; optional availability filter. Availability must come from the database for the selected date and must be rechecked by the backend at booking time. Empty results should offer a way to edit the search. Alternative suggestions must be based on actual records.

### 4.5 Class and seat inventory
The current schema models train-level capacity only; it does not model classes, coaches, or individual seats. For the first release:
- Show overall capacity-based availability only.
- Do not present class-wise inventory as real stored inventory.
- Do not claim an individual seat/berth is allocated.
- Berth preference is optional future work and requires schema support.
- Class-wise inventory requires new train-class/coach/inventory entities and allocation rules.

### 4.6 Passenger details and fare
Booking form shows selected train/journey, dynamic passenger forms, passenger name/age/gender, passenger count, fare per passenger, and total. Require at least one passenger; validate fields; prevent count exceeding available capacity. The backend recalculates fare and availability. Never trust hidden/client values.

Show a transparent fare breakdown: base fare, passenger count, configured fees/taxes, and final amount. Do not invent tax rates or fees. If none are configured, clearly show base fare only. Persist a booking-time fare snapshot so later train fare changes do not alter historical bookings.

### 4.7 Temporary booking / capacity hold
This is a core real-world simulation feature.

1. Backend validates train, journey date, passengers, and fare.
2. Start a database transaction and lock a stable inventory parent row (the train row in the initial model).
3. Recalculate capacity while holding the lock.
4. If sufficient capacity exists, create a pending booking and passenger records.
5. The pending booking temporarily holds capacity until a server-defined expiry time.
6. Create the provider payment order server-side and associate it with the pending booking/payment attempt.
7. Commit and return only checkout information needed by the frontend.

Availability must count confirmed passengers plus passengers in unexpired pending bookings. Exclude cancelled, failed, and expired bookings. A scheduled worker should expire abandoned holds; booking/payment operations must also check expiry so correctness does not depend solely on the worker. Hold duration is configurable. A client countdown is informational only; the server controls expiry.

### 4.8 Payment lifecycle
Use Razorpay Test Mode initially. Support created, pending, successful, failed, and expired/abandoned states.

1. Passenger submits booking details.
2. Backend creates pending booking and temporary capacity hold.
3. Backend creates provider order.
4. Frontend opens hosted checkout.
5. Provider returns a checkout result.
6. Backend verifies the signature using server-side secret and checks that provider order/payment, booking, and amount match.
7. Verified success confirms the booking only if the reservation is still valid.
8. Failed/abandoned payment never confirms the booking; release capacity according to safe state-transition rules.
9. Webhooks and reconciliation handle delayed/asynchronous results.

Never confirm from a frontend callback alone. Verify webhook signatures. Deduplicate provider event IDs. Make all payment/webhook processing idempotent. Never store card/CVV/UPI PIN/bank credentials. Duplicate callbacks must not create duplicate bookings, payments, or refunds.

### 4.9 Critical payment/seat failure and refund guarantee
**Mandatory requirement:** If a passenger is charged successfully but the system cannot provide/confirm the reserved capacity, the passenger must not be left without either a valid booking or a tracked refund.

The normal design prevents this by holding capacity before payment. Still handle delayed callbacks, expired holds, provider inconsistencies, duplicate events, and operational failures.

Recovery workflow:
1. Passenger raises a payment/booking concern, or system detects a mismatch.
2. Backend retrieves/verifies payment status with the provider. A screenshot or browser message is not proof.
3. Backend checks booking, payment attempt, hold expiry, capacity, and provider transaction identifiers.
4. If payment is not successful, update state appropriately and explain outcome.
5. If payment succeeded and valid capacity is still reserved, complete confirmation.
6. If payment succeeded but booking cannot be fulfilled, create a refund through provider API.
7. Persist provider refund ID, amount, status, timestamps, and reason.
8. If refund request fails or remains unresolved, create an admin-visible investigation case and retry/reconcile safely.
9. Never mark refunded before provider confirmation.

Refund states should include Not Required, Pending, Processing, Successful, and Failed/Needs Review. Passenger can raise a concern from payment/booking detail; it creates a support case linked to booking/payment and triggers a backend recheck. Do not promise an instant refund before provider confirmation.

**Database dependency:** Current revised SQL has payment attempts and webhook-event tracking, but no complete refund records/statuses or support complaint tables. Before implementing this end-to-end, add a `refunds` table linked to a payment and support/complaint records. Do not overload payment status or falsely label a payment as refunded without a provider refund record.

### 4.10 Confirmation and ticket
After verified payment success, show unique PNR, booking reference, train, route, date, times, passenger details, fare, and payment reference/status. Provide View Ticket, Print Ticket, and My Bookings. A downloadable PDF is useful. QR code should contain only a non-sensitive verification reference/URL; ticket verification checks backend data. Label the ticket clearly as a **RailReserve simulation ticket**, not an official railway ticket.

### 4.11 My Bookings and PNR
My Bookings should group/filter upcoming, past, pending-payment, confirmed, and cancelled bookings; show payment/refund status; and support PNR/date search. Details show booking reference, PNR, route, date/time, passenger count/details, fare snapshot, payment, cancellation, and refund state.

PNR enquiry accepts a PNR and shows booking status. Public lookup reveals only limited non-sensitive information. Full passenger/payment details require login and ownership verification.

### 4.12 Cancellation and refund
Allow cancellation only for eligible confirmed bookings. Show a confirmation step and explain refund amount/deductions before submission. Do not invent cancellation deadlines or deduction rates; make rules configurable and documented. Update booking transactionally, release capacity only after safe commit, and preserve history.

Refunds must use provider API where applicable. Track refund amount, provider refund ID, status, and timestamps. Handle asynchronous updates with verified webhooks/status checks. Show progress to passenger. Admin can inspect and safely reconcile cases. Do not promise bank settlement times without reliable provider information.

### 4.13 Notifications and support
In-app notifications for booking created/confirmed, payment success/failure, cancellation, refund updates, and complaint status. Email is optional; without a configured provider, use a clearly labelled development simulator/log rather than falsely claiming an email was sent.

Help centre includes common questions. Passenger can submit a complaint category (payment, booking, cancellation/refund, account, other), description, and optional booking/PNR reference; then track status and admin response. Admin can filter, inspect, reply, and set Open/In Progress/Resolved/Rejected. Payment mismatch complaints must link to reconciliation/refund investigation.

---

## 5. Admin and operational features

### Dashboard
Show actual database metrics: users, trains, bookings, confirmed bookings, pending payments, cancellations, successful payment volume, refunds pending/failed, and open complaints. Distinguish gross successful payments from refunds and net amounts. Charts are optional and must use real data.

### Trains and stations
Admin can add/edit supported train and station fields, validate unique train numbers/station codes and valid station relationships, and search/filter records. Prevent deletion of referenced records. Prefer active/inactive status when schema supports it. Preserve historical bookings when train details change.

### Inventory and bookings
For a selected train/date, show total capacity, confirmed passenger count, active pending holds, and remaining capacity. Admin can search bookings by PNR, booking ID, user, train, and date; inspect booking details, payment attempts, cancellations, and refund history. Do not let admins directly toggle payment success or booking confirmation to bypass verified workflows. Exceptional corrections must be audited backend operations.

### Payments, refunds, complaints
Admin can inspect provider references, payment states, webhook processing, refunds, and payment/booking mismatches; safely retry/reconcile through backend operations; and review audit history. Admin can manage complaints and responses. Never expose provider secrets or sensitive credentials.

### Reports
Useful reports include bookings by date, confirmed vs cancelled, payment success/failure rate, refund totals/unresolved refunds, train-wise demand/occupancy, and complaint categories/resolution time. Define date range and calculation. Do not label gross payment volume as net revenue.

---

## 6. Business rules and state handling

### Availability
`available capacity = total capacity - confirmed passenger count - active pending-hold passenger count`

Pending holds count only while unexpired. Cancelled, failed, and expired bookings do not consume capacity. Search availability is informational; booking must recalculate under a database lock.

### Concurrency
Use a transaction, lock the stable inventory parent row, recalculate availability, create pending booking/passengers atomically, and rollback on failure. Use InnoDB or equivalent transactional engine, consistent lock ordering, and safe deadlock retry. Test simultaneous attempts for the final available capacity.

### Idempotency and reconciliation
Each provider order/payment/refund maps to one internal record. Store unique provider identifiers. Verify signatures. Process each webhook event once using provider event ID. Duplicate callbacks must not duplicate state transitions. Reconciliation should inspect stale pending payments and unresolved mismatches. Never infer success from redirect alone.

### Valid state transitions
Centralize state transitions in backend services. At minimum:
- Pending payment → Confirmed after verified success and valid reservation.
- Pending payment → Failed after verified failure.
- Pending payment → Expired after hold expiry and safe release.
- Confirmed → Cancelled after eligible cancellation.
- Successful payment with unfulfillable booking → Refund initiated/pending → provider-confirmed refund outcome.

Exact enum names must match the approved schema. If schema cannot represent a required state, update it before implementation.

---

## 7. Modern UI/UX and responsive design

### Visual direction
Modern, trustworthy railway product: restrained navy/indigo identity, light neutral background, white surfaces, subtle borders, clean typography, consistent spacing, readable information density, polished cards/search panels/status chips/tables. Avoid clutter, excessive gradients, oversized illustrations, and unnecessary animation.

### Responsive requirements
Mobile-first. Navigation collapses into a usable menu. Search form stacks on small screens. Train cards adapt without horizontal page overflow. Tables scroll or become readable stacked cards. Passenger forms are touch-friendly. Modals fit and scroll on small screens. No important action depends on hover. Test mobile, tablet, laptop, and wide desktop widths.

### Interaction quality
- Station autocomplete with keyboard support.
- Swap stations and date picker with past-date restriction.
- Search loading, empty, and error states.
- Real filter/sort controls.
- Dynamic add/remove passenger forms.
- Live fare summary for display (backend recalculates).
- Hold countdown based on server expiry.
- Payment pending/success/failure states.
- Confirmation dialogs for cancellation/destructive actions.
- Accessible inline errors and toast feedback.
- Useful skeleton/loading states only.
Every visible control must work. No decorative filters, fake progress, dead links, or placeholder actions.

### Accessibility
Use semantic HTML, associated labels, keyboard navigation, visible focus, adequate contrast, text labels in addition to status colours, accessible asynchronous status announcements, and reduced-motion support.

### Navigation
Passenger: Home/Search, PNR Status, My Bookings, Help Centre, Profile, Login/Register or Logout.
Admin: Dashboard, Trains, Stations, Bookings, Payments & Refunds, Complaints, Users, Reports, Logout.
Use a consistent responsive navigation system.

---

## 8. Suggested routes/pages

Public:
- `/` — Homepage/search
- `/login`, `/register`
- `/pnr-status`
- `/help`

Passenger:
- `/trains`
- `/booking/[trainId]`
- `/payment/[bookingId]`
- `/booking/confirmation/[bookingId]`
- `/bookings`, `/bookings/[bookingId]`
- `/ticket/[bookingId]`
- `/profile`
- `/support`, `/support/[complaintId]`
- `/notifications`

Admin:
- `/admin`
- `/admin/trains`
- `/admin/stations`
- `/admin/bookings`
- `/admin/payments`
- `/admin/refunds`
- `/admin/complaints`
- `/admin/users`
- `/admin/reports`

Names may follow framework conventions, but all routes/actions must be connected and protected server-side.

---

## 9. Database alignment and schema follow-up

The revised SQL supplied separately currently contains:
- `users`
- `stations`
- `trains`
- `bookings`
- `passengers`
- `payments`
- `payment_webhook_events`

Use exact approved table/column names and relationships. Do not create parallel tables or independently rename fields.

### Required additions before full refund/support implementation
Propose and approve:
- Refund records linked to payment attempts: provider refund ID, amount, status, reason, timestamps.
- Support complaints linked to user and optionally booking/payment.
- Complaint replies/status history if required.
- Persistent in-app notifications if required.
- Audit/state-transition history for important booking/payment/refund operations if not otherwise captured.

### Optional advanced schema additions
Require separate design approval:
- Train classes and class-specific inventory.
- Coaches and individual seats/berths.
- Seat allocation and berth preference.
- Intermediate route stops and stop sequence.
- Running-day calendars.
- RAC/waiting-list queue and movement.
- Simulated train running status.

Whenever schema changes are approved, update ER diagram and SQL together, explain entities/relationships, preserve constraints/indexes, and update backend/tests.

---

## 10. Security, privacy, reliability
- Hash passwords securely; use secure session cookies and appropriate expiry.
- Protect state-changing requests against CSRF where applicable.
- Validate inputs on backend; use parameterized database access.
- Enforce authorization and ownership on every endpoint.
- Rate-limit login, PNR lookup, support submission, and payment-related endpoints where appropriate.
- Verify payment and webhook signatures server-side.
- Keep secrets in environment variables.
- Never store card number, CVV, UPI PIN, or bank credentials.
- Avoid logging secrets or unnecessary personal data.
- Use transactions for booking, cancellation, payment transitions, and refund creation.
- Make webhooks/reconciliation idempotent.
- Handle provider timeouts without assuming success/failure prematurely.
- Show clear user status and recovery instructions.
- Back up database before migrations.

---

## 11. Acceptance checklist

### Authentication
- [ ] Registration creates only passenger accounts; duplicate email rejected.
- [ ] Passwords are hashed; login/logout/session work.
- [ ] Passenger/admin route protection works.
- [ ] Users cannot access another user's bookings, payments, tickets, or complaints.

### Search
- [ ] Autocomplete searches station name/code/city and supports keyboard.
- [ ] Same station and past date rejected.
- [ ] Correct direct routes and overnight duration.
- [ ] Date-specific availability and real filters/sorting.
- [ ] Empty state and responsive layouts work.

### Booking/inventory
- [ ] Single/multiple passenger booking; empty/invalid forms rejected.
- [ ] Backend recalculates fare and availability.
- [ ] Pending booking holds capacity; expiry releases it.
- [ ] Concurrent attempts cannot overbook.
- [ ] Duplicate requests do not create duplicate bookings.
- [ ] PNR unique; historical fare snapshot retained.

### Payments/refunds
- [ ] Order created server-side and amount/booking validated.
- [ ] Frontend callback alone cannot confirm booking.
- [ ] Signature and webhook verification work.
- [ ] Duplicate webhooks are idempotent.
- [ ] Valid paid hold confirms booking.
- [ ] Paid but unfulfillable booking creates tracked refund.
- [ ] Refund ID/amount/status/timestamps persisted.
- [ ] Refund is not marked successful before provider confirmation.
- [ ] Passenger concern triggers server-side recheck and admin-visible case.
- [ ] Provider failure leaves traceable pending/review state.

### Cancellation/PNR/ticket
- [ ] Only eligible own bookings can be cancelled.
- [ ] Cancellation rules and deductions shown transparently.
- [ ] Inventory release and history retention work.
- [ ] Refund tracked; PNR status correct.
- [ ] Public PNR lookup reveals no sensitive details.
- [ ] Ticket print works and says RailReserve simulation ticket.

### Admin
- [ ] Metrics use actual records and distinguish gross payments/refunds/net.
- [ ] Train/station management and referential deletion protection work.
- [ ] Booking search and payment/webhook/refund inspection work.
- [ ] Complaints can be reviewed/responded to.
- [ ] Sensitive actions are authorized and audited.

### UI/accessibility
- [ ] Responsive nav, search, cards, tables, forms, and modals.
- [ ] No horizontal overflow at common viewport widths.
- [ ] Touch-friendly controls, keyboard navigation, visible focus.
- [ ] Status does not rely on colour alone.
- [ ] Loading/empty/success/error states are clear.
- [ ] No non-functional visible controls.

---

## 12. Coding-agent workflow

1. Read this specification and the latest approved `schema.sql`.
2. Audit the existing project before changing or deleting files.
3. Identify current frontend, backend, DB connection, and reusable functionality.
4. Produce a migration/rebuild plan and report schema gaps before implementation.
5. Confirm stack and environment setup.
6. Update ER diagram and SQL for approved refund/support requirements before coding those modules.
7. Build configuration, database access, validation, authentication, authorization, and shared UI.
8. Build homepage, autocomplete, search, and results.
9. Implement transactional pending booking and capacity hold.
10. Implement payment order, checkout, verification, webhooks, idempotency, and reconciliation.
11. Implement confirmation, PNR, ticket, history, cancellation, and refunds.
12. Implement support and notifications.
13. Implement admin management and reports.
14. Test concurrency and payment/refund edge cases.
15. Test responsive layouts and accessibility.
16. Provide setup, environment variable, migration, and test-payment instructions.

Do not delete the old PHP application until the new implementation is inspected and useful data/schema is backed up or migrated.

### Completion standard

Passenger journey must work end-to-end:

**Search → Select train → Enter passengers → Hold capacity → Pay → Verify payment → Confirm booking → View PNR/ticket → Cancel if eligible → Track refund**

Admin journey must work end-to-end:

**Dashboard → Manage trains/stations → Inspect bookings → Reconcile payments/refunds → Resolve complaints → View reports**

No fake payment success, fake availability, fake refund completion, placeholder analytics, or non-functional controls are acceptable.

---

**End of RailReserve specification.**

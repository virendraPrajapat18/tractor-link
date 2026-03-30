# Product Requirements Document (PRD): TractorLink

## 1. Project Overview
**TractorLink** is a specialized fleet management and service booking platform designed for the Nigerian agricultural sector. Unlike peer-to-peer marketplaces, TractorLink operates on a **centralized fleet model**, where a verified fleet of tractors and professional operators are managed directly by the platform to ensure reliability, standardized pricing, and high-quality service for farmers.

### Objectives
- Bridge the gap between farmers needing mechanization and underutilized tractor fleets.
- Provide transparent, hectare-based pricing.
- Optimize fleet efficiency through intelligent dispatching and scheduling.
- Enable service tracking for farmers with varying levels of tech literacy (Web + Future USSD).

---

## 2. User Roles & Permissions

### 2.1 Farmer (Service Consumer)
- **Goal**: Access reliable tractor services for their land.
- **Key Actions**:
    - Register/Login with phone/email.
    - Book services (Ploughing, Harrowing, etc.) by inputting land size and location.
    - View instant price estimates.
    - Track active job status (Scheduled -> En Route -> In Progress).
    - View booking history and payment status.

### 2.2 Admin (Fleet Manager)
- **Goal**: Oversee operations, manage the fleet, and ensure job completion.
- **Key Actions**:
    - Dashboard overview of total bookings, revenue, and active fleet.
    - **Dispatch Control**: Assign specific Tractors and Operators to pending jobs.
    - Live tracking of all active units.
    - Manage pricing rates and distance surcharges.
    - Manage User accounts (Farmers and Operators).

### 2.3 Operator (Service Provider)
- **Goal**: Execute assigned farming tasks efficiently.
- **Key Actions**:
    - View assigned jobs and navigation details.
    - Update work status (e.g., "Started Work", "Job Completed").
    - Log fuel consumption and tractor maintenance (Future).

---

## 3. Features List

### 3.1 Phase 1 (MVP - Current focus)
- **Multi-Role Authentication**: Secure login for Farmers, Admins, and Operators.
- **Dynamic Booking Engine**: Hectare-based input with village-level location selection.
- **Intelligent Pricing Engine**: Automated calculation of base price + distance surcharges.
- **Admin Dispatch Dashboard**: A "War Room" for assigning resources to jobs.
- **Real-time Status Updates**: Lifecycle tracking from "Scheduled" to "Completed".
- **Fleet Monitoring**: Admin view of tractor availability and operator status.

### 3.2 Phase 2 (Future Roadmap)
- **USSD Integration**: Booking via `*XXX#` for farmers without smartphones.
- **MoMo/Payment Gateway**: Integration with MTN/Glo Mobile Money for automated settlements.
- **GPS Live Tracking**: Real-time map view of tractor movement during jobs.
- **Automated Invoicing**: Generation of PDF receipts for farmers.
- **Fuel Management**: Detailed logging of diesel usage per job.

---

## 4. Functional Requirements

### 4.1 Registration & Authentication
- Users must be able to sign up and select a specific role.
- Auth tokens (JWT) should be used for backend communication.

### 4.2 Booking Workflow
- **Input**: Farmer selects Service Type, Land Size (Hectares), and Village Location.
- **Output**: System generates a unique Booking ID and an Estimated Quote.
- **Schedule**: Jobs are added to a "Pending Dispatch" queue for Admins.

### 4.3 Dispatch Logic
- Admins can see a list of "Scheduled" jobs.
- Only "Available" tractors/operators can be assigned to a job.
- Assigning a resource moves the job status to "En Route" or "In Progress".

---

## 5. Business Logic ("The Brain")
*This section is CRITICAL for Backend Implementation.*

### 5.1 Pricing Calculation Logic
The system calculates prices dynamically:
- **Formula**: `Total Price = (Base Rate per Hectare * Number of Hectares) + Distance Surcharge`
- **Base Rates**: Different for each service (Ploughing: ₦9,000/ha, Harrowing: ₦7,500/ha, etc.).
- **Distance Surcharge**: 
    - First 5km: **Free**.
    - Beyond 5km: **₦50 per km**.
- **Note**: Pricing at booking is an "Estimate". Final settlement is performed by the Admin after job completion.

### 5.2 Auto-Scheduling Logic
- Farmers **do not** pick a specific time slot.
- The system uses an **"Earliest Available"** model.
- Admin manages the dispatch queue based on resource availability.

### 5.3 Work Status Lifecycle
1. **Scheduled**: Farmer has booked; waiting for Admin dispatch.
2. **Dispatched**: Admin has manually assigned an Operator/Tractor.
3. **En Route**: Operator is traveling to the farm.
4. **In Progress**: Work has started on the field.
5. **Completed**: Work finished; awaiting settlement.
6. **Paid (Settled)**: Admin confirms payment; transaction recorded in ledger.

### 5.4 Resource Management
- **One-to-One Mapping**: One Tractor is mapped to one Operator at any given time.
- **Busy State**: A Tractor/Operator combo becomes "Unavailable" for new dispatching as soon as they are assigned to a job, until that job is marked "Completed".

---

## 6. Technical Stack (Proposed)
- **Frontend**: React (Vite) with Tailwind CSS (Implemented).
- **Backend**: Node.js / Express.
- **Database**: PostgreSQL or MongoDB (Relational structure preferred for Bookings/Users).
- **Infrastructure**: Netlify (Frontend), Render/AWS (Backend).

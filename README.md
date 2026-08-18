# Artisan Finder Nigeria 🇳🇬

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) web marketplace connecting customers with skilled, verified tradespeople (electricians, plumbers, carpenters, welders, tailors, hair stylists, mechanics, AC technicians, POP installers, tilers, solar installers, etc.) across Nigeria.

---

## 🌟 Architecture & Tech Stack

- **Frontend**: React.js (Vite), React Router DOM v6, Axios (`withCredentials: true`), Context API (`AuthContext`), Tailwind CSS, React Icons
- **Backend**: Node.js, Express.js (Strict MVC Architecture: Models, Services, Controllers, Routes, Middleware)
- **Database**: MongoDB & Mongoose ORM (Models: `User`, `ArtisanProfile`, `Booking`)
- **Authentication**: JWT stored exclusively in **`httpOnly` secure cookies**, `bcryptjs` password hashing, `express-validator` input validation
- **Security & Integrity**: Helmet security headers, CORS with credentials (`origin: http://localhost:5173`), `express-rate-limit`, `express-mongo-sanitize` (NoSQL injection defense), `xss-clean` (Sanitizes user input), `morgan` HTTP request logging, `dotenv` environment configuration
- **File Uploads**: Multer local file upload middleware (`/uploads`) with 2MB limit, JPEG/PNG validation, and static hosting
- **Testing**: Jest + Supertest for end-to-end integration test suites

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18+)
- MongoDB running locally OR MongoDB Atlas connection string

### 1. Server Setup & Database Seeding
```bash
cd server
npm install
npm run seed  # Seeds 1 Admin, 10 Customers, 20 Artisans with ArtisanProfiles, and sample Bookings
npm run dev   # Starts server on http://localhost:5000
```

### 2. Client Setup
```bash
cd client
npm install
npm run dev   # Starts React frontend on http://localhost:5173
```

---

## 🧪 Testing
Run Jest & Supertest automated integration tests:
```bash
cd server
npm test
```

---

## 📡 API Endpoint Reference Table

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Public | Register customer or artisan account |
| **POST** | `/api/auth/login` | Public | Authenticate user & set httpOnly JWT cookie |
| **POST** | `/api/auth/logout` | Private | Clear httpOnly JWT authentication cookie |
| **GET** | `/api/auth/profile` | Private | Get authenticated user profile details |
| **GET** | `/api/artisans` | Public | List & search artisan profiles (filters: profession, location, minRating, sort, page) |
| **GET** | `/api/artisans/:id` | Public | Get single artisan profile details & portfolio |
| **POST** | `/api/artisans` | Private (Artisan) | Create artisan profile with portfolio file uploads |
| **PUT** | `/api/artisans/:id` | Private (Owner/Admin) | Update artisan profile & portfolio images |
| **DELETE**| `/api/artisans/:id` | Private (Owner/Admin) | Delete artisan profile |
| **POST** | `/api/bookings` | Private (Customer/Admin)| Request a service booking (enforces date overlap prevention) |
| **GET** | `/api/bookings` | Private | List bookings (Role-aware: customer, artisan, or admin) |
| **PUT** | `/api/bookings/:id` | Private | Update booking status (Accept, Complete, Cancel) |
| **DELETE**| `/api/bookings/:id` | Private | Delete pending booking |
| **GET** | `/api/admin/stats` | Private (Admin) | Retrieve aggregate platform analytics metrics |
| **PATCH** | `/api/admin/artisans/:id/verify` | Private (Admin) | Toggle artisan verification badge |
| **GET** | `/api/admin/users` | Private (Admin) | Paginated user management listing |
| **DELETE**| `/api/admin/users/:id` | Private (Admin) | Delete user account |

---

## 📁 Project Structure

```
artisan-finder/
├── server/
│   ├── config/         # Database connection initialization
│   ├── controllers/    # Route controllers (Auth, Artisan, Booking, Admin)
│   ├── database/       # Database seeder script
│   ├── middleware/     # Auth, security, upload, error handlers
│   ├── models/         # User, ArtisanProfile, Booking Mongoose schemas
│   ├── routes/         # Express API routers
│   ├── services/       # Business logic layer
│   ├── tests/          # Jest & Supertest integration tests
│   ├── uploads/        # Local disk storage for avatars & trade portfolios
│   ├── utils/          # JWT cookie generator
│   └── validators/     # Express-validator input schemas
└── client/
    ├── src/
    │   ├── components/ # Reusable UI components (Navbar, Footer, ArtisanCard, ProtectedRoute)
    │   ├── context/    # Global AuthContext provider
    │   ├── pages/      # Home, Directory, Detail, Booking, Dashboards, Admin
    │   ├── services/   # Axios API client setup with httpOnly cookie credentials
    │   └── routes/     # App Router setup
```

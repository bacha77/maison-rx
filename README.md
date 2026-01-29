# Maison Rx - Medication Delivery Platform

A full-stack HIPAA-compliant medication delivery platform connecting pharmacies with certified drivers.

![Maison Rx](https://img.shields.io/badge/Next.js-14-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue) ![Prisma](https://img.shields.io/badge/Prisma-5.10-teal)

## Features

### 🏥 Pharmacy Portal
- Create and manage prescription delivery orders
- Track deliveries in real-time
- View order history and status updates

### 🚗 Driver App
- View assigned deliveries
- GPS navigation integration
- DOB verification before delivery
- Digital signature capture

### 👨‍💼 Admin Panel
- System-wide statistics dashboard
- User management (pharmacies, drivers)
- HIPAA-compliant audit logging

### 🔒 Security & Compliance
- JWT authentication
- Role-based access control
- Complete audit trail
- Secure signature capture

## Getting Started

### Prerequisites

- **Node.js 18+** - [Download here](https://nodejs.org/)
- npm (comes with Node.js)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up the database:**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
julian/
├── prisma/
│   └── schema.prisma       # Database schema
├── src/
│   ├── app/
│   │   ├── api/            # Backend API routes
│   │   │   ├── auth/       # Authentication endpoints
│   │   │   ├── orders/     # Order management
│   │   │   ├── deliveries/ # Delivery management
│   │   │   └── admin/      # Admin endpoints
│   │   ├── pharmacy/       # Pharmacy portal pages
│   │   ├── driver/         # Driver app pages
│   │   ├── admin/          # Admin panel pages
│   │   ├── login/          # Login page
│   │   ├── signup/         # Signup page
│   │   └── page.tsx        # Landing page
│   ├── components/         # Reusable components
│   ├── lib/                # Utilities (auth, prisma)
│   └── styles/             # CSS styles
├── package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login and get JWT token

### Orders
- `GET /api/orders` - List orders (role-filtered)
- `POST /api/orders` - Create new order (pharmacy only)
- `GET /api/orders/[id]` - Get order details
- `PATCH /api/orders/[id]` - Update order status
- `DELETE /api/orders/[id]` - Cancel order

### Deliveries
- `GET /api/deliveries` - List deliveries (driver)
- `GET /api/deliveries/[id]` - Get delivery details
- `PATCH /api/deliveries/[id]` - Update delivery status
- `POST /api/deliveries/[id]/complete` - Complete with signature

### Admin
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/users` - List all users
- `GET /api/admin/audit` - Audit log entries

## User Roles

| Role | Access |
|------|--------|
| `pharmacy` | Create orders, view own orders, update status |
| `driver` | View assigned deliveries, update status, complete deliveries |
| `admin` | Full system access, user management, audit logs |

## Environment Variables (Optional)

Create a `.env` file for production:

```env
JWT_SECRET=your-secure-secret-key
DATABASE_URL=file:./prod.db
```

## Scripts

```bash
npm run dev       # Start development server
npm run build     # Build for production
npm run start     # Start production server
npm run lint      # Run ESLint
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:studio    # Open Prisma Studio
```

## Tech Stack

- **Frontend:** Next.js 14, React 18, TypeScript
- **Backend:** Next.js API Routes
- **Database:** SQLite with Prisma ORM
- **Auth:** JWT with bcrypt
- **Icons:** Lucide React

## License

MIT License - feel free to use this for your own projects.

---

Built with ❤️ for healthcare delivery

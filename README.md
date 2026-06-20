# 🛍️ ShopEZ — Full-Stack MERN E-Commerce Application

> A production-quality online shopping platform built with MongoDB, Express.js, React.js, and Node.js.

![ShopEZ Banner](https://via.placeholder.com/1200x300/6c63ff/ffffff?text=ShopEZ+%E2%80%94+Shop+Smarter%2C+Live+Better)

---

## ✨ Features

- 🔐 **JWT Authentication** — Secure login, registration with bcrypt password hashing
- 👥 **Role-Based Access** — User and Admin roles with protected routes
- 🛒 **Shopping Cart** — Add, remove, update quantities
- 💳 **Checkout & Orders** — Place orders, generate transactions
- 📊 **Admin Dashboard** — Chart.js analytics (Line, Bar, Pie charts)
- 🔍 **Product Search** — Full-text search with category and price filters
- 📱 **Responsive Design** — Mobile-first dark premium UI
- 🔒 **Security** — Helmet, CORS, Rate limiting

---

## 🧰 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, Bootstrap 5, Chart.js |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| Auth | JWT + bcryptjs |
| HTTP Client | Axios |

---

## 📋 Prerequisites

Ensure the following are installed:

- **Node.js** v18+ → `node -v`
- **npm** v8+ → `npm -v`
- **MongoDB** v6+ → `mongod --version`
- **Git** → `git --version`

---

## 🚀 Quick Start

### Step 1 — Start MongoDB

**Option A: If installed as Windows Service (Run as Admin)**
```powershell
net start MongoDB
```

**Option B: Manual start**
```powershell
# Create data directory
mkdir C:\data\db

# Start MongoDB
mongod --dbpath C:\data\db
```

**Option C: Use the helper script**
```
Double-click: start-mongodb.bat (Run as Administrator)
```

---

### Step 2 — Backend Setup

```bash
cd backend
npm install
```

Create `.env` file (already exists):
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/shopez
JWT_SECRET=shopez_super_secret_jwt_key_2024_production_ready
JWT_EXPIRE=7d
NODE_ENV=development
```

Seed the database with sample data:
```bash
node seed.js
```

Start the backend server:
```bash
npm run server
# OR
npm start
```

Backend runs at: **http://localhost:5000**

---

### Step 3 — Frontend Setup

```bash
cd frontend
npm install --legacy-peer-deps
npm start
```

Frontend runs at: **http://localhost:3000**

---

## 🗂️ Project Structure

```
ShopEZ/
├── backend/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    # Login, Register
│   │   ├── productController.js # Product CRUD
│   │   ├── cartController.js    # Cart management
│   │   └── transactionController.js # Orders & Analytics
│   ├── middleware/
│   │   ├── authMiddleware.js    # JWT verification
│   │   └── adminMiddleware.js   # Admin role guard
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Transaction.js
│   │   └── Cart.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── cartRoutes.js
│   │   └── transactionRoutes.js
│   ├── server.js               # Express entry point
│   ├── seed.js                 # Database seeder
│   └── .env
│
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── Navbar/
│       │   ├── ProductCard/
│       │   ├── CartCard/
│       │   └── ProtectedRoute/
│       ├── context/
│       │   └── AuthContext.js
│       ├── pages/
│       │   ├── Home/
│       │   ├── Login/
│       │   ├── Register/
│       │   ├── ProductDetail/
│       │   ├── Cart/
│       │   ├── Checkout/
│       │   ├── Profile/
│       │   ├── Dashboard/
│       │   └── AdminDashboard/
│       ├── services/
│       │   └── api.js           # Axios instance + API calls
│       ├── App.js
│       ├── index.js
│       └── index.css            # Global premium dark theme
│
├── start-mongodb.bat
├── start-backend.bat
├── start-frontend.bat
└── README.md
```

---

## 🔌 API Documentation

### Authentication
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Create account |
| POST | `/api/auth/login` | Public | Login & get JWT |
| GET | `/api/auth/me` | Private | Get own profile |
| GET | `/api/auth/users` | Admin | Get all users |

### Products
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/products` | Public | List with search, filter, pagination |
| GET | `/api/products/featured` | Public | Get featured products |
| GET | `/api/products/:id` | Public | Get single product |
| POST | `/api/products` | Admin | Create product |
| PUT | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Delete product |

### Cart
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/cart` | User | Get user's cart |
| POST | `/api/cart/add` | User | Add item |
| PUT | `/api/cart/update` | User | Update quantity |
| DELETE | `/api/cart/remove` | User | Remove item |
| DELETE | `/api/cart/clear` | User | Clear cart |

### Transactions
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/transaction` | User | Place order |
| GET | `/api/transaction` | User/Admin | Get transactions |
| GET | `/api/transaction/analytics` | Admin | Get analytics |
| GET | `/api/transaction/:id` | User/Admin | Get single order |

---

## 🔑 Demo Credentials

After running `node seed.js`:

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@shopez.com | Admin@123 |
| **User** | user@shopez.com | User@123 |

---

## 🌍 Environment Variables

### Backend `.env`
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/shopez
JWT_SECRET=shopez_super_secret_jwt_key_2024_production_ready
JWT_EXPIRE=7d
NODE_ENV=development
```

### Frontend `.env`
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_APP_NAME=ShopEZ
```

---

## 🔒 Security Features

- **JWT Bearer** token authentication
- **bcryptjs** password hashing (salt rounds: 12)
- **helmet** security headers
- **CORS** restricted origins
- **Rate limiting**: 100 req/15min (10 req/15min on auth)
- Centralized error middleware
- Input validation on all routes

---

## 🐛 Troubleshooting

### MongoDB won't start
```powershell
# Run PowerShell as Administrator
net start MongoDB
```

### Port 5000 in use
```powershell
netstat -ano | findstr :5000
taskkill /PID <pid> /F
```

### CORS errors
Ensure backend is running on port 5000 and frontend on port 3000.

### npm install fails
```bash
npm install --legacy-peer-deps
```

---

## 📦 Build for Production

```bash
# Backend
cd backend
npm start

# Frontend (builds production bundle)
cd frontend
npm run build
```

---

## 👨‍💻 Author

Built with ❤️ using the MERN Stack — MongoDB, Express, React, Node.js

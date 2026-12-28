# E-Commerce REST API

A Node.js backend for an e-commerce storefront. The API exposes JSON endpoints for user accounts, JWT authentication, role-based access, product catalog management, categories, shopping carts, and orders. Data is stored in MongoDB through Mongoose.

**Author:** [Fady Ezzat](https://github.com/fady-ezzat-garras)

## Features

- **Authentication** — Register and log in with email and password. Passwords are hashed with bcrypt. Successful login returns a JSON Web Token (JWT) that clients send as `Authorization: Bearer <token>`.
- **Roles** — User documents support `user`, `seller`, and `admin` roles. Product creation is limited to `admin` and `seller` accounts. Product deletion is limited to `admin`.
- **Users** — Register, log in, list users, fetch a user by id, update a user, and delete a user.
- **Password reset** — Request a reset token by email, then submit the token with a new password. Reset messages are sent with Nodemailer over Gmail.
- **Categories** — Create, list, fetch, update, and delete categories. Names are stored with a URL-friendly slug. List endpoints support `page` and `limit` query parameters.
- **Products** — Create, list, fetch, update, and delete products. List endpoints support pagination. Search matches product names and seller names.
- **Cart** — Authenticated users can create a cart, retrieve a cart, update cart items, and delete a cart. Cart updates and deletes are limited to the cart owner or an admin.
- **Orders** — Authenticated users can create an order, list orders, fetch an order by id, and delete an order. Orders record line items, payment method (`cash_on_delivery` or `credit_card`), and payment status (`pending`, `paid`, or `failed`).
- **Developer experience** — CORS is enabled for all origins. JSON request bodies are parsed automatically. HTTP request logging with Morgan is enabled when `NODE_ENV` is `development`.

## Tech stack

Versions below are the releases locked in `package-lock.json`.

| Technology | Version | Role |
| --- | --- | --- |
| Node.js | 18+ recommended | Runtime |
| Express | 5.1.0 | HTTP server and routing |
| MongoDB | — | Database |
| Mongoose | 8.15.0 | ODM and schema validation |
| mongodb | 6.16.0 | MongoDB driver (via Mongoose) |
| jsonwebtoken | 9.0.2 | JWT issue and verification |
| bcrypt | 6.0.0 | Password hashing |
| bcryptjs | 3.0.2 | Listed dependency |
| dotenv | 16.5.0 | Environment variable loading |
| cors | 2.8.5 | Cross-origin requests |
| morgan | 1.10.0 | Request logging in development |
| nodemailer | 7.0.3 | Password-reset email |
| slugify | 1.6.6 | Category slugs |
| express-async-handler | 1.2.0 | Async route error handling |
| multer | 1.4.5-lts.2 | Listed dependency |
| nodemon | 3.1.10 | Auto-reload in development |

## Project structure

```text
.
├── config/
│   └── db.js                 # MongoDB connection
├── controllers/              # Route handlers
├── middlewares/              # JWT auth, roles, cart ownership
├── models/                   # Mongoose schemas
├── routes/                   # Express routers
├── utils/
│   └── sendEmail.js          # Nodemailer helper
├── .env.example              # Environment variable template
├── .gitignore
├── package.json
└── server.js                 # App entry point
```

## Getting started

### Prerequisites

- Node.js 18 or later
- npm
- A running MongoDB instance (local or hosted)

### Installation

```bash
git clone https://github.com/fady-ezzat-garras/Node.js_Final_Project-.git
cd Node.js_Final_Project-
npm install
```

### Environment variables

Create a `.env` file in the project root. Copy the template and replace the placeholders with your own values. Do not commit `.env`; it is listed in `.gitignore`.

```bash
cp .env.example .env
```

The application reads these variables:

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | HTTP port. Defaults to `8002` when unset. |
| `NODE_ENV` | No | Set to `development` to enable Morgan request logging. |
| `DB_URL` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Secret used to sign and verify JWTs. |

Example `.env` contents (placeholders only):

```env
PORT=8002
NODE_ENV=development
DB_URL=mongodb://127.0.0.1:27017/ecommerce
JWT_SECRET=replace_with_a_long_random_secret
```

### Run the server

```bash
# Production
npm start

# Development (nodemon)
npm run dev
```

When the server is up, `GET /` returns `API IS RUNNING`. With the default port, the base URL is `http://localhost:8002`.

## Authentication

Protected routes expect a JWT in the `Authorization` header:

```http
Authorization: Bearer <token>
```

Login (`POST /api/users/login`) returns a token that expires in 30 days. Role checks use the `role` field on the authenticated user (`user`, `seller`, or `admin`).

## API endpoints

Base path for resource routes: `/api`.

### Health

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | Confirms that the API is running. |

### Users

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/users/register` | Public | Create a user. Body: `name`, `email`, `password`, optional `role`. |
| `POST` | `/api/users/login` | Public | Authenticate and receive a JWT. Body: `email`, `password`. |
| `POST` | `/api/users/forget-password` | Public | Email a password-reset token. Body: `email`. |
| `POST` | `/api/users/reset-password` | Public | Set a new password. Body: `token`, `newPassword`. |
| `GET` | `/api/users` | Public | List all users. |
| `GET` | `/api/users/:id` | Public | Get a user by id. |
| `PUT` | `/api/users/:id` | Public | Update a user. Body: `name`, `email`, `password`. |
| `DELETE` | `/api/users/:id` | Public | Delete a user by id. |

### Categories

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/categories` | Public | Create a category. Body: `name`. A slug is generated from the name. |
| `GET` | `/api/categories` | Public | List categories. Query: `page` (default `1`), `limit` (default `5`). |
| `GET` | `/api/categories/:id` | Public | Get a category by id. |
| `PUT` | `/api/categories/:id` | Public | Update a category name and slug. Body: `name`. |
| `DELETE` | `/api/categories/:id` | Public | Delete a category by id. |

### Products

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/products` | JWT, role `admin` or `seller` | Create a product. Body: `name`, `description`, `photo`. The seller is the authenticated user. |
| `GET` | `/api/products/search` | Public | Search products. Query: `keyword` (required). Matches product names and seller names. |
| `GET` | `/api/products` | Public | List products. Query: `page` (default `1`), `limit` (default `5`). |
| `GET` | `/api/products/:id` | Public | Get a product by id. |
| `PUT` | `/api/products/:id` | Public | Update a product. Body: `name`, `description`, `photo`. |
| `DELETE` | `/api/products/:id` | Role `admin` | Delete a product by id. |

### Cart

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/cart` | JWT | Create a cart for the authenticated user. Body: `products` (`productId`, `quantity`). |
| `GET` | `/api/cart` | JWT | Create a cart for the authenticated user (same handler as `POST /api/cart`). |
| `GET` | `/api/cart/:id` | JWT | Get the authenticated user's cart, with product `name` and `photo` populated. |
| `PUT` | `/api/cart/:id` | JWT, cart owner or `admin` | Replace cart products. Body: `products`. |
| `DELETE` | `/api/cart/:id` | JWT, cart owner or `admin` | Delete a cart by id. |

### Orders

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/orders` | JWT | Create an order. Body: `products` (`productId`, `quantity`), `paymentMethod` (`cash_on_delivery` or `credit_card`). |
| `GET` | `/api/orders` | JWT | List orders, with product `name` populated. |
| `GET` | `/api/orders/:id` | JWT | Get an order by id. |
| `DELETE` | `/api/orders/:id` | JWT | Delete an order by id. |

## Example requests

Register:

```bash
curl -X POST http://localhost:8002/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@example.com","password":"secret123"}'
```

Log in:

```bash
curl -X POST http://localhost:8002/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@example.com","password":"secret123"}'
```

Create a product (seller or admin token):

```bash
curl -X POST http://localhost:8002/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"name":"Wireless Headphones","description":"Noise cancelling","photo":"https://example.com/headphones.jpg"}'
```

## Data models

**User** — `name`, `email`, `password`, `role` (`user` \| `seller` \| `admin`), password-reset token fields, timestamps.

**Category** — `name` (unique, 3–20 characters), `slug`, timestamps.

**Product** — `name`, `description`, `photo`, `seller` (User reference), timestamps. Text index on `name`.

**Cart** — `user` (User reference), `products[]` (`productId`, `quantity`), timestamps.

**Order** — `userId` (User reference), `products[]` (`productId`, `quantity`), `paymentMethod`, `paymentStatus`, timestamps.

## License

This project is licensed under the ISC License.

## Author

**Fady Ezzat**

- GitHub: [https://github.com/fady-ezzat-garras](https://github.com/fady-ezzat-garras)
- LinkedIn: [https://www.linkedin.com/in/fady-ezzat-garras/](https://www.linkedin.com/in/fady-ezzat-garras/)

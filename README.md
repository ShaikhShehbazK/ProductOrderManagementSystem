# Product Management & Order Processing System

A full-stack Product Management & Order Processing System built with **Spring Boot** and **React**. The application provides product management, inventory management, a shopping cart, address management and order processing, secured with **JWT authentication** and **role-based access control** for three roles: `USER`, `ADMIN` and `SUPER_ADMIN`.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [User Roles](#user-roles)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [Backend Setup](#backend-setup)
- [Frontend Setup](#frontend-setup)
- [API Documentation](#api-documentation)
- [Sample API Requests](#sample-api-requests)
- [Important Notes](#important-notes)

---

## Project Overview

The system is split into two applications:

| Application | Description | URL |
|---|---|---|
| **Backend** | Spring Boot REST API with Spring Security, JWT and Spring Data JPA (MySQL) | `http://localhost:8080` |
| **Frontend** | React single-page application built with Vite and Bootstrap 5 | `http://localhost:5173` |

Key characteristics:

- **Stateless authentication** – users log in once and send a JWT with every request.
- **Role-based authorization** – URL-level rules in Spring Security decide which role can call which API.
- **Inventory-aware ordering** – stock is checked when an order is placed, inventory is deducted and the cart is cleared in a single transaction.
- **Order snapshots** – each order item stores the product name and unit price at the time of ordering.
- **Role-aware UI** – after login, users are redirected to their own dashboard and protected routes block pages that their role cannot access.

---

## Features

### USER
- User registration and login
- Browse products (only enabled products are shown)
- Filter products by category
- Add products to cart
- Update cart quantities and remove items
- Manage delivery addresses
- Place orders
- View order history

### ADMIN
- Admin dashboard with product and stock summary
- Add, view, update and delete products
- Enable and disable products
- Manage inventory (create inventory records)
- Update stock quantities
- Access all USER features

### SUPER_ADMIN
- Super Admin dashboard with users, categories, orders and sales summary
- Manage product categories (add, edit, delete)
- View registered users
- Change user roles
- View all customer orders
- Access all ADMIN and USER features

---

## Technologies Used

### Backend

| Technology | Details |
|---|---|
| Java | 17 |
| Spring Boot | 4.2.0 (Web MVC, Data JPA, Validation, Security) |
| Spring Security | Stateless security with a custom JWT filter and BCrypt password hashing |
| JWT | `io.jsonwebtoken` (jjwt) 0.12.6 – HMAC-SHA signed tokens |
| Spring Data JPA / Hibernate | ORM; schema generated from entities (`ddl-auto=update`) |
| MySQL | Relational database (MySQL Connector/J driver) |
| Maven | Build and dependency management |

### Frontend

| Technology | Details |
|---|---|
| React.js | 19 |
| JavaScript | ES modules |
| Vite | 8 – development server, API proxy and production build |
| Bootstrap 5 | 5.3 – layout, cards, tables, forms, navbar |
| Bootstrap Icons | 1.13 |
| Axios | HTTP client with request/response interceptors |
| React Router DOM | 7 – client-side routing and protected routes |
| Oxlint | Linting (`npm run lint`) |

---

## User Roles

Roles are stored in the `roles` table and are created automatically when the backend starts (`config/DataInitializer.java`). Every user has exactly **one** role (`users.role_id`). Spring Security grants each authenticated user the authority `ROLE_<ROLE_NAME>`.

| Role | Description | API access |
|---|---|---|
| `USER` | Customer who shops and places orders | `/user/**` |
| `ADMIN` | Manages the product catalogue and stock | `/admin/**` and `/user/**` |
| `SUPER_ADMIN` | Manages categories, users, roles and views all orders | `/super-admin/**`, `/admin/**` and `/user/**` |

### Permission Matrix

| Permission | USER | ADMIN | SUPER_ADMIN |
|---|:---:|:---:|:---:|
| Register and log in | ✅ | ✅ | ✅ |
| Browse and filter products | ✅ | ✅ | ✅ |
| Manage own cart, addresses and orders | ✅ | ✅ | ✅ |
| Add, update, delete, enable and disable products | ❌ | ✅ | ✅ |
| Add inventory and update stock quantities | ❌ | ✅ | ✅ |
| Add, update and delete categories | ❌ | ❌ | ✅ |
| View all users and change user roles | ❌ | ❌ | ✅ |
| View all customer orders | ❌ | ❌ | ✅ |

### Role IDs

The role-change API uses numeric role IDs. `DataInitializer` inserts the roles in the order below, so on a fresh database the IDs are:

| Role ID | Role |
|:---:|---|
| 1 | `USER` |
| 2 | `ADMIN` |
| 3 | `SUPER_ADMIN` |

You can confirm them with `SELECT id, name FROM roles;`.

---

## Project Structure

```text
ProductManagementSystem/
├── backend/
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/in/sp/main/
│       │   │   ├── ProductOrderManagementSystemApplication.java
│       │   │   ├── config/
│       │   │   ├── controllers/
│       │   │   ├── dto/
│       │   │   ├── entities/
│       │   │   ├── exceptions/
│       │   │   ├── repositories/
│       │   │   ├── security/
│       │   │   └── services/
│       │   └── resources/
│       │       └── application.properties
│       └── test/java/in/sp/main/
│           └── ProductOrderManagementSystemApplicationTests.java
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/
│   │   └── favicon.svg
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── components/
│       │   ├── Navbar.jsx
│       │   └── ProtectedRoute.jsx
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── services/
│       │   └── api.js
│       └── pages/
│           ├── auth/
│           │   ├── Login.jsx
│           │   └── Register.jsx
│           ├── user/
│           │   ├── UserDashboard.jsx
│           │   ├── Products.jsx
│           │   ├── Cart.jsx
│           │   ├── Addresses.jsx
│           │   └── MyOrders.jsx
│           ├── admin/
│           │   ├── AdminDashboard.jsx
│           │   ├── ManageProducts.jsx
│           │   └── ManageInventory.jsx
│           └── superadmin/
│               ├── SuperAdminDashboard.jsx
│               ├── ManageCategories.jsx
│               ├── ManageUsers.jsx
│               └── AllOrders.jsx
├── .gitignore
└── README.md
```

### Backend Packages

| Package | Contents |
|---|---|
| `config` | `SecurityConfig` (security rules), `PasswordConfig` (BCrypt encoder), `DataInitializer` (seeds roles) |
| `controllers` | `UserController`, `UserProductController`, `CartController`, `AddressController`, `OrderController`, `ProductController`, `InventoryController`, `CategoryController`, `SuperAdminUserController`, `SuperAdminOrderController` |
| `dto` | `RegisterRequest`, `LoginRequest`, `ProductRequest`, `InventoryRequest`, `CategoryRequest` |
| `entities` | `User`, `Role`, `Category`, `Product`, `Inventory`, `Cart`, `CartItem`, `Address`, `Order`, `OrderItem` |
| `exceptions` | Custom exceptions and `GlobalExceptionHandler` (maps exceptions to HTTP status codes) |
| `repositories` | Spring Data JPA repositories for every entity |
| `security` | `JwtService` (create/parse tokens), `JwtAuthenticationFilter` (authenticates each request) |
| `services` | Service interfaces and their implementations containing the business logic |

### Frontend Folders

| Folder / File | Contents |
|---|---|
| `src/main.jsx` | App entry point – loads Bootstrap, Bootstrap Icons, React Router and `AuthProvider` |
| `src/App.jsx` | Route definitions grouped by role |
| `src/components` | `Navbar` (role-based links, logout) and `ProtectedRoute` (login and role checks) |
| `src/context` | `AuthContext` – logged-in user state, login, logout and role-based dashboard paths |
| `src/services` | `api.js` – Axios instance, JWT interceptor, expired-token handling and error messages |
| `src/pages` | Pages for authentication, USER, ADMIN and SUPER_ADMIN |

---

## Database Schema

- **Database name:** `product_order_db`
- Tables are generated by Hibernate from the JPA entities (`spring.jpa.hibernate.ddl-auto=update`).
- Java field names are converted to snake_case column names (for example `orderDate` → `order_date`).
- All primary keys are `BIGINT` auto-increment columns (`GenerationType.IDENTITY`).
- Column types below are the MySQL types Hibernate generates for the Java field types.

### Tables

#### `roles`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | BIGINT | PK, auto-increment | Role ID |
| `name` | VARCHAR(255) | NOT NULL, UNIQUE | `USER`, `ADMIN` or `SUPER_ADMIN` |

#### `users`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | BIGINT | PK, auto-increment | User ID |
| `name` | VARCHAR(255) | NOT NULL | Full name (3–50 characters) |
| `email` | VARCHAR(255) | NOT NULL, UNIQUE | Login email |
| `password` | VARCHAR(255) | NOT NULL | BCrypt hash (never returned in API responses) |
| `role_id` | BIGINT | FK → `roles.id`, NOT NULL | User's role |

#### `categories`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | BIGINT | PK, auto-increment | Category ID |
| `name` | VARCHAR(255) | NOT NULL, UNIQUE | Category name (2–50 characters) |
| `description` | VARCHAR(255) | Nullable | Optional description |

#### `products`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | BIGINT | PK, auto-increment | Product ID |
| `name` | VARCHAR(255) | NOT NULL | Product name (2–100 characters; uniqueness checked in the service layer) |
| `description` | VARCHAR(255) | Nullable | Optional description |
| `price` | DOUBLE | NOT NULL | Product price |
| `enabled` | BIT | NOT NULL | `true` = visible to customers (new products are enabled) |
| `category_id` | BIGINT | FK → `categories.id`, NOT NULL | Product category |

#### `inventory`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | BIGINT | PK, auto-increment | Inventory ID |
| `quantity` | INT | NOT NULL | Units in stock (0 or more) |
| `product_id` | BIGINT | FK → `products.id`, NOT NULL, UNIQUE | One inventory record per product |

#### `cart`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | BIGINT | PK, auto-increment | Cart ID |
| `user_id` | BIGINT | FK → `users.id`, NOT NULL, UNIQUE | One cart per user |

#### `cart_items`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | BIGINT | PK, auto-increment | Cart item ID |
| `quantity` | INT | NOT NULL | Quantity (at least 1) |
| `cart_id` | BIGINT | FK → `cart.id` | Cart that owns the item |
| `product_id` | BIGINT | FK → `products.id`, NOT NULL | Product in the cart |

#### `addresses`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | BIGINT | PK, auto-increment | Address ID |
| `street` | VARCHAR(255) | NOT NULL | Street / full address |
| `city` | VARCHAR(255) | NOT NULL | City |
| `state` | VARCHAR(255) | NOT NULL | State |
| `pincode` | VARCHAR(10) | NOT NULL | Postal code |
| `user_id` | BIGINT | FK → `users.id`, NOT NULL | Owner of the address |

#### `orders`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | BIGINT | PK, auto-increment | Order ID |
| `order_date` | DATETIME(6) | NOT NULL | Date and time the order was placed |
| `total_amount` | DOUBLE | NOT NULL | Sum of (unit price × quantity) for all items |
| `status` | VARCHAR(255) | NOT NULL | Order status (set to `PLACED`) |
| `user_id` | BIGINT | FK → `users.id`, NOT NULL | Customer who placed the order |
| `address_id` | BIGINT | FK → `addresses.id`, NOT NULL | Delivery address |

#### `order_items`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | BIGINT | PK, auto-increment | Order item ID |
| `quantity` | INT | NOT NULL | Quantity ordered (at least 1) |
| `unit_price` | DOUBLE | NOT NULL | Product price at the time of ordering |
| `product_name` | VARCHAR(255) | NOT NULL | Product name at the time of ordering |
| `order_id` | BIGINT | FK → `orders.id`, NOT NULL | Parent order |
| `product_id` | BIGINT | FK → `products.id`, NOT NULL | Ordered product |

### Relationships

| Relationship | Type | Foreign key | JPA mapping |
|---|---|---|---|
| Role → Users | One-to-Many | `users.role_id` | `User.role` (`@ManyToOne`) |
| User → Cart | One-to-One | `cart.user_id` (unique) | `Cart.user` (`@OneToOne`) |
| User → Addresses | One-to-Many | `addresses.user_id` | `Address.user` (`@ManyToOne`) |
| User → Orders | One-to-Many | `orders.user_id` | `Order.user` (`@ManyToOne`) |
| Address → Orders | One-to-Many | `orders.address_id` | `Order.address` (`@ManyToOne`) |
| Category → Products | One-to-Many | `products.category_id` | `Product.category` (`@ManyToOne`) |
| Product → Inventory | One-to-One | `inventory.product_id` (unique) | `Inventory.product` (`@OneToOne`) |
| Cart → Cart Items | One-to-Many | `cart_items.cart_id` | `Cart.items` (`@OneToMany`, cascade all, orphan removal) |
| Product → Cart Items | One-to-Many | `cart_items.product_id` | `CartItem.product` (`@ManyToOne`) |
| Order → Order Items | One-to-Many | `order_items.order_id` | `Order.items` (`@OneToMany`, cascade all, orphan removal) |
| Product → Order Items | One-to-Many | `order_items.product_id` | `OrderItem.product` (`@ManyToOne`) |

### ER Diagram

```mermaid
erDiagram
    ROLES ||--o{ USERS : "assigned to"
    USERS ||--o| CART : owns
    USERS ||--o{ ADDRESSES : has
    USERS ||--o{ ORDERS : places
    ADDRESSES ||--o{ ORDERS : "delivered to"
    CATEGORIES ||--o{ PRODUCTS : contains
    PRODUCTS ||--o| INVENTORY : "stocked in"
    CART ||--o{ CART_ITEMS : contains
    PRODUCTS ||--o{ CART_ITEMS : "added as"
    ORDERS ||--o{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : "ordered as"

    ROLES {
        bigint id PK
        varchar name UK
    }
    USERS {
        bigint id PK
        varchar name
        varchar email UK
        varchar password
        bigint role_id FK
    }
    CATEGORIES {
        bigint id PK
        varchar name UK
        varchar description
    }
    PRODUCTS {
        bigint id PK
        varchar name
        varchar description
        double price
        bit enabled
        bigint category_id FK
    }
    INVENTORY {
        bigint id PK
        int quantity
        bigint product_id FK, UK
    }
    CART {
        bigint id PK
        bigint user_id FK, UK
    }
    CART_ITEMS {
        bigint id PK
        int quantity
        bigint cart_id FK
        bigint product_id FK
    }
    ADDRESSES {
        bigint id PK
        varchar street
        varchar city
        varchar state
        varchar pincode
        bigint user_id FK
    }
    ORDERS {
        bigint id PK
        datetime order_date
        double total_amount
        varchar status
        bigint user_id FK
        bigint address_id FK
    }
    ORDER_ITEMS {
        bigint id PK
        int quantity
        double unit_price
        varchar product_name
        bigint order_id FK
        bigint product_id FK
    }
```

### Role Relationship

- `users.role_id` references `roles.id` (many users share one role).
- The three roles are inserted at startup if they do not already exist.
- New registrations are linked to the `USER` role.
- A SUPER_ADMIN changes a user's role with `PUT /super-admin/users/{userId}/role/{roleId}`, which updates `users.role_id`.

---

## Backend Setup

### Prerequisites

- JDK 17 or later
- Apache Maven (or an IDE with Maven support, such as Eclipse, IntelliJ IDEA or VS Code)
- MySQL Server
- Postman (optional, for testing the APIs)

### 1. Create the MySQL Database

The datasource URL does not create the database automatically, so create it first:

```sql
CREATE DATABASE product_order_db;
```

Tables are created automatically by Hibernate when the application starts.

### 2. Configure Database Credentials

Open `backend/src/main/resources/application.properties` and set your MySQL connection details:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/product_order_db
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

The Hibernate settings used by the project:

```properties
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

| Property | Purpose |
|---|---|
| `ddl-auto=update` | Creates missing tables and columns on startup without deleting existing data |
| `show-sql` / `format_sql` | Prints formatted SQL statements to the console |

### 3. Configure JWT Settings

In the same file:

```properties
jwt.secret=YOUR_SECRET_KEY_OF_AT_LEAST_32_CHARACTERS
jwt.expiration=86400000
```

| Property | Description |
|---|---|
| `jwt.secret` | Key used to sign tokens with HMAC-SHA. It must be **at least 32 characters (256 bits)**, otherwise token generation fails. A 32-character key produces HS256 tokens; longer keys make jjwt choose HS384 or HS512. |
| `jwt.expiration` | Token lifetime in milliseconds. `86400000` = 24 hours. |

### 4. Run the Spring Boot Application

**Option A – Maven**

```bash
cd backend
mvn spring-boot:run
```

**Option B – IDE**

Import `backend` as a Maven project and run the main class:

```text
in.sp.main.ProductOrderManagementSystemApplication
```

On startup the application connects to MySQL, creates or updates the tables and seeds the roles. The console prints:

```text
Default roles initialized!
```

**Building a JAR (optional)**

```bash
cd backend
mvn clean package
java -jar target/ProductOrderManagementSystem-0.0.1-SNAPSHOT.jar
```

> The included `@SpringBootTest` test starts the full application context, so MySQL must be running during `mvn clean package`. Use `mvn clean package -DskipTests` to skip it.

### 5. Backend URL

```text
http://localhost:8080
```

The port is configured with `server.port=8080`.

### 6. Create the First SUPER_ADMIN

Registration always creates a `USER` account, and only a SUPER_ADMIN can change roles. Create the first SUPER_ADMIN once, directly in MySQL:

1. Register a normal account (through the frontend or `POST /users/register`).
2. Promote it:

   ```sql
   USE product_order_db;

   UPDATE users
   SET role_id = (SELECT id FROM roles WHERE name = 'SUPER_ADMIN')
   WHERE email = 'superadmin@example.com';
   ```

3. Log in with that account. It can now promote other users from **Manage Users** or through the API.

---

## Frontend Setup

### Prerequisites

- Node.js `^20.19.0` or `>=22.12.0` (required by Vite 8)
- npm
- The backend running on `http://localhost:8080`

### Commands

```bash
# 1. Navigate to the frontend directory
cd frontend

# 2. Install dependencies
npm install

# 3. Start the Vite development server
npm run dev

# 4. Build the frontend for production (output: frontend/dist)
npm run build

# Optional: preview the production build locally
npm run preview

# Optional: run the linter
npm run lint
```

### Frontend URL

```text
http://localhost:5173
```

### Vite API Proxy

The backend does not have a CORS configuration, so the browser never calls `http://localhost:8080` directly. The Axios instance (`src/services/api.js`) uses `/api` as its base URL, and the Vite dev server forwards those requests to Spring Boot after removing the `/api` prefix:

```js
// frontend/vite.config.js
server: {
  port: 5173,
  proxy: {
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, ''),
    },
  },
},
```

| Frontend request | Forwarded to |
|---|---|
| `http://localhost:5173/api/users/login` | `http://localhost:8080/users/login` |
| `http://localhost:5173/api/user/cart` | `http://localhost:8080/user/cart` |

The proxy is part of the Vite server, so it works with `npm run dev` and `npm run preview`. When deploying the built files to another web server, that server must forward `/api` requests to the backend in the same way.

### Frontend Routes

| Route | Page | Allowed roles |
|---|---|---|
| `/login`, `/register` | Login and registration | Public |
| `/user/dashboard`, `/user/products`, `/user/cart`, `/user/addresses`, `/user/orders` | Customer pages | USER, ADMIN, SUPER_ADMIN |
| `/admin/dashboard`, `/admin/products`, `/admin/inventory` | Admin pages | ADMIN, SUPER_ADMIN |
| `/super-admin/dashboard`, `/super-admin/categories`, `/super-admin/users`, `/super-admin/orders` | Super Admin pages | SUPER_ADMIN |

### Running the Full Application

1. Start MySQL.
2. Start the backend (`http://localhost:8080`).
3. Start the frontend (`http://localhost:5173`) and open it in the browser.

---

## API Documentation

- **Base URL:** `http://localhost:8080`
- **Protected endpoints** require the header `Authorization: Bearer <token>`.
- **Request bodies** are JSON (`Content-Type: application/json`).
- **Responses:** entities are returned as JSON; messages, errors and the login token are returned as **plain text**.

### Authentication APIs

| Method | Endpoint | Purpose | Required role | Request body / parameters | Success response |
|---|---|---|---|---|---|
| POST | `/users/register` | Register a new account (always role `USER`) | Public | Body: `name` (required, 3–50 chars), `email` (required, valid email), `password` (required, min 6 chars) | `201` – `User registered successfully` |
| POST | `/users/login` | Log in and receive a JWT | Public | Body: `email` (required, valid email), `password` (required) | `200` – JWT token (plain text) |

### USER APIs

Allowed roles: **USER, ADMIN, SUPER_ADMIN**. Cart, address and order APIs always work on the logged-in user's own data (identified from the token).

| Method | Endpoint | Purpose | Required role | Request body / parameters | Success response |
|---|---|---|---|---|---|
| GET | `/user/products` | View available (enabled) products | USER, ADMIN, SUPER_ADMIN | – | `200` – Product list |
| GET | `/user/products/category/{categoryId}` | Filter enabled products by category | USER, ADMIN, SUPER_ADMIN | Path: `categoryId` | `200` – Product list |
| POST | `/user/cart/{productId}?quantity={quantity}` | Add a product to the cart (creates the cart on first use; adds to the existing quantity) | USER, ADMIN, SUPER_ADMIN | Path: `productId`; Query: `quantity` (min 1) | `200` – `Product added to cart successfully` |
| GET | `/user/cart` | View the cart | USER, ADMIN, SUPER_ADMIN | – | `200` – Cart (`404 Cart not found` if no cart exists yet) |
| PUT | `/user/cart/{productId}?quantity={quantity}` | Set the quantity of a cart item | USER, ADMIN, SUPER_ADMIN | Path: `productId`; Query: `quantity` (min 1) | `200` – `Cart quantity updated successfully` |
| DELETE | `/user/cart/{productId}` | Remove a product from the cart | USER, ADMIN, SUPER_ADMIN | Path: `productId` | `200` – `Product removed from cart successfully` |
| POST | `/user/addresses` | Add a delivery address | USER, ADMIN, SUPER_ADMIN | Body: `street`, `city`, `state`, `pincode` (all required; `pincode` max 10 chars) | `201` – Address |
| GET | `/user/addresses` | View own addresses | USER, ADMIN, SUPER_ADMIN | – | `200` – Address list |
| POST | `/user/orders/{addressId}` | Place an order for all cart items | USER, ADMIN, SUPER_ADMIN | Path: `addressId` (must belong to the user) | `201` – Order |
| GET | `/user/orders` | View own order history | USER, ADMIN, SUPER_ADMIN | – | `200` – Order list |

### ADMIN APIs

Allowed roles: **ADMIN, SUPER_ADMIN**.

| Method | Endpoint | Purpose | Required role | Request body / parameters | Success response |
|---|---|---|---|---|---|
| POST | `/admin/products` | Add a product | ADMIN, SUPER_ADMIN | Body: `name` (required, 2–100 chars), `description` (optional), `price` (required, min 0.01), `categoryId` (required) | `201` – Product |
| GET | `/admin/products` | View all products, including disabled ones | ADMIN, SUPER_ADMIN | – | `200` – Product list |
| PUT | `/admin/products/{id}` | Update a product | ADMIN, SUPER_ADMIN | Path: `id`; Body: same as add product | `200` – Product |
| DELETE | `/admin/products/{id}` | Delete a product | ADMIN, SUPER_ADMIN | Path: `id` | `200` – `Product deleted successfully` |
| PUT | `/admin/products/{id}/status?enabled={enabled}` | Enable or disable a product | ADMIN, SUPER_ADMIN | Path: `id`; Query: `enabled` (`true` or `false`) | `200` – Product |
| POST | `/admin/inventory` | Create the inventory record for a product | ADMIN, SUPER_ADMIN | Body: `productId` (required), `quantity` (required, min 0) | `201` – Inventory |
| GET | `/admin/inventory` | View all inventory records | ADMIN, SUPER_ADMIN | – | `200` – Inventory list |
| PUT | `/admin/inventory/{productId}?quantity={quantity}` | Update the stock quantity of a product | ADMIN, SUPER_ADMIN | Path: `productId`; Query: `quantity` (min 0) | `200` – Inventory |

### SUPER_ADMIN APIs

Allowed role: **SUPER_ADMIN**.

| Method | Endpoint | Purpose | Required role | Request body / parameters | Success response |
|---|---|---|---|---|---|
| POST | `/super-admin/categories` | Add a category | SUPER_ADMIN | Body: `name` (required, 2–50 chars), `description` (optional) | `201` – Category |
| GET | `/super-admin/categories` | View all categories | SUPER_ADMIN | – | `200` – Category list |
| PUT | `/super-admin/categories/{id}` | Update a category | SUPER_ADMIN | Path: `id`; Body: same as add category | `200` – Category |
| DELETE | `/super-admin/categories/{id}` | Delete a category | SUPER_ADMIN | Path: `id` | `200` – `Category deleted successfully` |
| GET | `/super-admin/users` | View all users (passwords are never included) | SUPER_ADMIN | – | `200` – User list |
| PUT | `/super-admin/users/{userId}/role/{roleId}` | Update a user's role | SUPER_ADMIN | Path: `userId`, `roleId` (see [Role IDs](#role-ids)) | `200` – `User role updated successfully` |
| GET | `/super-admin/orders` | View all orders from all users | SUPER_ADMIN | – | `200` – Order list |

### Response Models

| Model | JSON fields |
|---|---|
| Category | `id`, `name`, `description` |
| Product | `id`, `name`, `description`, `price`, `enabled`, `category` |
| Inventory | `id`, `quantity`, `product` |
| User | `id`, `name`, `email`, `role` (`id`, `name`) – `password` is write-only and never returned |
| Cart | `id`, `user`, `items` – each item: `id`, `quantity`, `product` |
| Address | `id`, `street`, `city`, `state`, `pincode`, `user` |
| Order | `id`, `orderDate`, `totalAmount`, `status`, `user`, `address`, `items` – each item: `id`, `quantity`, `unitPrice`, `productName`, `product` |

### Error Responses

Errors handled by `GlobalExceptionHandler` return a **plain-text** message with an HTTP status code.

| Status | When it happens | Example messages |
|---|---|---|
| `400 Bad Request` | Validation failed or a business rule was broken | `Email is required`, `Invalid email format`, `Password must contain at least 6 characters`, `Quantity must be at least 1`, `Product is not available`, `Cart is empty`, `Insufficient stock for product: Wireless Mouse`, `Address does not belong to this user` |
| `401 Unauthorized` | Wrong email or password at login | `Invalid email or password` |
| `403 Forbidden` | Missing, invalid or expired token, or the role is not allowed to access the URL | *(empty body)* |
| `404 Not Found` | A referenced record does not exist | `Product not found`, `Category not found`, `Cart not found`, `Address not found`, `Product not found in cart`, `Inventory not found for product: Wireless Mouse` |
| `409 Conflict` | Duplicate data | `Email already registered`, `Product already exists`, `Category already exists`, `Inventory already exists for this product` |

---

## Sample API Requests

The examples below follow the natural order of using the system. They can be pasted into Postman or any HTTP client.

**Postman tip:** after logging in, open the **Authorization** tab, choose **Bearer Token** and paste the token returned by the login request (this sends `Authorization: Bearer <token>`).

### 1. User Registration

```http
POST http://localhost:8080/users/register
Content-Type: application/json

{
  "name": "Rahul Sharma",
  "email": "rahul@example.com",
  "password": "rahul123"
}
```

Response – `201 Created`:

```text
User registered successfully
```

### 2. User Login

```http
POST http://localhost:8080/users/login
Content-Type: application/json

{
  "email": "rahul@example.com",
  "password": "rahul123"
}
```

Response – `200 OK` (plain-text JWT):

```text
<header>.<payload>.<signature>
```

The real response is one long Base64URL-encoded string in this three-part format.

Send this token with every protected request:

```http
Authorization: Bearer <token>
```

### 3. Create a Category (SUPER_ADMIN)

```http
POST http://localhost:8080/super-admin/categories
Authorization: Bearer <SUPER_ADMIN_TOKEN>
Content-Type: application/json

{
  "name": "Electronics",
  "description": "Phones, laptops and accessories"
}
```

Response – `201 Created`:

```json
{
  "id": 1,
  "name": "Electronics",
  "description": "Phones, laptops and accessories"
}
```

### 4. Create a Product (ADMIN or SUPER_ADMIN)

```http
POST http://localhost:8080/admin/products
Authorization: Bearer <ADMIN_TOKEN>
Content-Type: application/json

{
  "name": "Wireless Mouse",
  "description": "2.4 GHz ergonomic wireless mouse",
  "price": 799.0,
  "categoryId": 1
}
```

Response – `201 Created`:

```json
{
  "id": 1,
  "name": "Wireless Mouse",
  "description": "2.4 GHz ergonomic wireless mouse",
  "price": 799.0,
  "enabled": true,
  "category": {
    "id": 1,
    "name": "Electronics",
    "description": "Phones, laptops and accessories"
  }
}
```

### 5. Add and Update Inventory (ADMIN or SUPER_ADMIN)

A product must have an inventory record before it can be ordered.

**Add inventory:**

```http
POST http://localhost:8080/admin/inventory
Authorization: Bearer <ADMIN_TOKEN>
Content-Type: application/json

{
  "productId": 1,
  "quantity": 50
}
```

**Update inventory** (the path variable is the **product ID**):

```http
PUT http://localhost:8080/admin/inventory/1?quantity=75
Authorization: Bearer <ADMIN_TOKEN>
```

Response – `200 OK`:

```json
{
  "id": 1,
  "quantity": 75,
  "product": {
    "id": 1,
    "name": "Wireless Mouse",
    "description": "2.4 GHz ergonomic wireless mouse",
    "price": 799.0,
    "enabled": true,
    "category": {
      "id": 1,
      "name": "Electronics",
      "description": "Phones, laptops and accessories"
    }
  }
}
```

### 6. Fetch Products (any logged-in role)

```http
GET http://localhost:8080/user/products
Authorization: Bearer <USER_TOKEN>
```

Filter by category:

```http
GET http://localhost:8080/user/products/category/1
Authorization: Bearer <USER_TOKEN>
```

Response – `200 OK`:

```json
[
  {
    "id": 1,
    "name": "Wireless Mouse",
    "description": "2.4 GHz ergonomic wireless mouse",
    "price": 799.0,
    "enabled": true,
    "category": {
      "id": 1,
      "name": "Electronics",
      "description": "Phones, laptops and accessories"
    }
  }
]
```

### 7. Add a Product to the Cart

```http
POST http://localhost:8080/user/cart/1?quantity=2
Authorization: Bearer <USER_TOKEN>
```

Response – `200 OK`:

```text
Product added to cart successfully
```

### 8. Add an Address

```http
POST http://localhost:8080/user/addresses
Authorization: Bearer <USER_TOKEN>
Content-Type: application/json

{
  "street": "221 MG Road",
  "city": "Pune",
  "state": "Maharashtra",
  "pincode": "411001"
}
```

Response – `201 Created`:

```json
{
  "id": 1,
  "street": "221 MG Road",
  "city": "Pune",
  "state": "Maharashtra",
  "pincode": "411001",
  "user": {
    "id": 2,
    "name": "Rahul Sharma",
    "email": "rahul@example.com",
    "role": { "id": 1, "name": "USER" }
  }
}
```

### 9. Place an Order

Places an order for everything in the cart and delivers it to address `1`:

```http
POST http://localhost:8080/user/orders/1
Authorization: Bearer <USER_TOKEN>
```

Response – `201 Created`:

```json
{
  "id": 1,
  "orderDate": "2026-11-28T16:05:09.123456",
  "totalAmount": 1598.0,
  "status": "PLACED",
  "user": {
    "id": 2,
    "name": "Rahul Sharma",
    "email": "rahul@example.com",
    "role": { "id": 1, "name": "USER" }
  },
  "address": {
    "id": 1,
    "street": "221 MG Road",
    "city": "Pune",
    "state": "Maharashtra",
    "pincode": "411001",
    "user": {
      "id": 2,
      "name": "Rahul Sharma",
      "email": "rahul@example.com",
      "role": { "id": 1, "name": "USER" }
    }
  },
  "items": [
    {
      "id": 1,
      "quantity": 2,
      "unitPrice": 799.0,
      "productName": "Wireless Mouse",
      "product": {
        "id": 1,
        "name": "Wireless Mouse",
        "description": "2.4 GHz ergonomic wireless mouse",
        "price": 799.0,
        "enabled": true,
        "category": {
          "id": 1,
          "name": "Electronics",
          "description": "Phones, laptops and accessories"
        }
      }
    }
  ]
}
```

After the order is placed, the stock of each product is reduced by the ordered quantity and the cart is emptied.

---

## Important Notes

### JWT Authentication

1. The client sends `email` and `password` to `POST /users/login`.
2. The backend verifies the password against the stored **BCrypt** hash and returns a JWT signed with an **HMAC-SHA** key created from `jwt.secret`.
3. The token contains the user's email (`sub`), the issue time (`iat`) and the expiry time (`exp`, based on `jwt.expiration` – 24 hours by default).
4. The client sends the token in the `Authorization: Bearer <token>` header with every protected request.
5. `JwtAuthenticationFilter` validates the token, loads the user by email and grants the authority `ROLE_<role>` from the database. Because the role is read on every request, a role change applies to the backend immediately.
6. The API is **stateless** (no HTTP session) and CSRF protection is disabled because authentication is token-based.
7. A missing, invalid or expired token is treated as unauthenticated, and protected endpoints respond with `403 Forbidden`.

### Role-Based Authorization

Access rules are defined at URL level in `config/SecurityConfig.java`:

```java
.requestMatchers("/users/register", "/users/login").permitAll()
.requestMatchers("/super-admin/**").hasRole("SUPER_ADMIN")
.requestMatchers("/admin/**").hasAnyRole("ADMIN", "SUPER_ADMIN")
.requestMatchers("/user/**").hasAnyRole("USER", "ADMIN", "SUPER_ADMIN")
.anyRequest().authenticated()
```

The frontend mirrors these rules with `ProtectedRoute`: users who are not logged in are sent to `/login`, and users without the required role are redirected to their own dashboard. Frontend checks improve navigation only – **the backend always enforces authorization**.

### Registration Creates a USER Account by Default

`POST /users/register` always assigns the `USER` role. Roles can only be changed by a SUPER_ADMIN (`PUT /super-admin/users/{userId}/role/{roleId}` or the **Manage Users** page). The very first SUPER_ADMIN must be promoted in MySQL – see [Create the First SUPER_ADMIN](#6-create-the-first-super_admin). After a role change, the user should log out and log in again so the frontend shows the correct dashboard.

### Configure the Database Before Running

1. Start MySQL and create the `product_order_db` database.
2. Set `spring.datasource.username` and `spring.datasource.password` in `application.properties`.
3. Set a `jwt.secret` of at least 32 characters.
4. Start the backend – tables are created automatically and the three roles are seeded.
5. Start the frontend.

### Frontend Authentication Flow

- The login API returns only the token, so after login the frontend determines the user's role by calling `GET /super-admin/categories` and then `GET /admin/products` with the new token: an allowed request identifies `SUPER_ADMIN` or `ADMIN`, and if both return `403` the user is a `USER`.
- The token, email and role are stored in the browser's `localStorage` and the Axios request interceptor attaches the token to every API call.
- An expired token is cleared when the app loads. If it expires while the app is open, the next failed API call clears the stored login data and redirects to the login page with a "session expired" message.
- Logging out clears all stored authentication data.

### Business Rules

- Customers see only **enabled** products; admins see all products.
- A cart is created automatically the first time a product is added to it.
- Stock is checked when an order is placed (not when adding to the cart). Every product in the cart must have an inventory record with enough quantity.
- Placing an order saves the order and its items, deducts inventory and empties the cart in one transaction. The order status is set to `PLACED`.
- Product and category names must be unique.
- A product or category that is still referenced by other records (inventory, cart items, orders or products) cannot be deleted. Disable a product instead of deleting it to hide it from customers.

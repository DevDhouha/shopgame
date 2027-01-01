# 🎮 ShopGame - Full Stack Game Store

ShopGame is a **full-stack single-page game store application** built with the **MERN stack (MongoDB, Express, React, Node.js)** and fully containerized using Docker.

It provides a modern interface to explore games, filter by platform, read reviews, and contact the team.

---

## 🚀 Features

* 🎮 Game catalog with platform filtering
* 🧩 Single Page Application (SPA) with React
* ⭐ Review system with modal interface
* 📩 Contact form with real email sending
* ⚡ REST API built with Express
* 🐳 Fully Dockerized (frontend + backend + database)

---

## 🧱 Tech Stack

### Frontend

* React
* Axios
* CSS / Bootstrap

### Backend

* Node.js
* Express.js

### Database

* MongoDB

### DevOps

* Docker & Docker Compose

---

## 📸 Pages / Sections

* 🏠 Home
* ℹ️ About Us
* 🎮 Games
* 📬 Contact

---

## 📁 Project Structure

```bash
shopgame/
│
├── backend/
├── frontend/
├── docker-compose.yml
└── README.md
```

---

## ⚙️ Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/DevDhouha/shopgame.git
cd shopgame
```

---

### 2. Environment Variables

Copy the template and fill in your own values (`.env` is gitignored and must never be committed):

```bash
cp .env.example .env
```

| Variable | Description |
| --- | --- |
| `MONGO_URI` | MongoDB connection string |
| `PORT` | Backend port (default `5000`) |
| `JWT_SECRET` | Secret used to sign admin tokens. **Required** – Docker Compose won't start without it |
| `ADMIN_USERNAME` | Admin login (default `admin`) |
| `ADMIN_PASSWORD` | Admin password. **Required** to seed the admin, there is no default |
| `REACT_APP_API_URL` | API URL used by the frontend |

Generate a strong `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

---

### 3. Run with Docker

```bash
docker-compose up --build
```

---

### 4. Create the admin account

With the containers running:

```bash
docker-compose exec -e ADMIN_PASSWORD=your-strong-password backend node seedAdmin.js
```

Or, without Docker, from `backend/` with `ADMIN_PASSWORD` and `MONGO_URI` set in `.env`:

```bash
node seedAdmin.js
```

> The seed script replaces any existing admin accounts.

---

### 5. Access the app

* Frontend: http://localhost:3001
* Admin panel: http://localhost:3001/admin/login
* Backend API: http://localhost:5000/api/games 

---

## 🧪 Testing

### API tests (Jest + Supertest)

Needs the Docker MongoDB running (`docker-compose up -d mongo`). Uses a separate `shopgame_test` database.

```bash
cd backend
npm test
```

### End-to-end tests (Playwright)

Needs the full stack running (`docker-compose up -d`) and the admin seeded. The admin password is read from the root `.env` (`ADMIN_PASSWORD`).

```bash
cd e2e
npm install
npx playwright install chromium   # first time only
npm test
npm run report                    # open the HTML report
```

Tests create data named `E2E ...` and remove it afterwards. See [docs/test-plan.md](docs/test-plan.md) for the test strategy.

---

## 🔗 API Features

* 📦 Get games list
* ⭐ Add & fetch reviews
* 📩 Send contact emails

---

## 📸 Screenshots

![Shopgame](screenshots/shopgame.png)

## 📌 Future Improvements

* 🔐 Authentication (login/register)
* ❤️ Favorites / wishlist
* 💳 Payment integration
* 📊 Admin dashboard

---

## 👤 Author

**Dhouha**
GitHub: https://github.com/DevDhouha

---

## ⭐ Support

If you like this project, give it a ⭐ on GitHub!

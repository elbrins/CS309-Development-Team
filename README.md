# Smart Library & E-Library

CS309 System Analysis and Design, Project 08. A web app that replaces paper borrowing logs: students search the catalog, see how many copies are available, reserve books through a basket, and review books after returning them. Librarians manage books, check reservations out as loans, record returns, and approve digital resources.

**Live demo**
- Frontend: `<add the deployed frontend link before submission>`
- API: `<add the deployed API link before submission>` (health check: `/api/health`)

## Team

| Member | Role |
|---|---|
| Muhammad Kamal | Team leader, backend and DevOps |
| Antonyos | Backend |
| Mohamed Nader | Frontend |
| Alaa | Frontend |
| Radwa | Frontend |
| Rawda | Frontend |

## Features

**Student:** register and log in, edit profile, search and filter the catalog, open a book page, add books to a reservation basket, submit one reservation, cancel a pending reservation, see loans and due dates, review a book after returning it, read approved digital resources.

**Librarian:** add, edit and delete books with a cover image, see pending reservations and check them out (due in 14 days), record returns (stock goes back up), upload digital PDFs (cover page only) and approve or reject them.

**Guest:** browse the catalog and read reviews.

## Tech stack

React (Create React App) with React Router, Node.js with Express 5, MongoDB with Mongoose, JWT authentication, bcrypt password hashing, multer for uploads, Cloudinary for cover images.

## Project structure

```
backend/
  src/
    app.js, server.js, seed.js
    config/        database connection
    routes/        which URL goes to which controller
    controllers/   the logic of each endpoint
    models/        Mongoose schemas (User, Book, Review, Reservation, Loan, DigitalResource)
    middleware/    auth (protect, restrictTo), upload, error handling
    utils/         AppError, Cloudinary helper
frontend/
  src/
    api.js         every request to the backend goes through here
    context/       logged-in user, reservation basket
    pages/, components/
docs/              API_CONTRACT.md
```

## Run it locally

**Requirements:** Node.js 22 (Mongoose 9 needs 20.19 or newer), a MongoDB Atlas database (free), and optionally a Cloudinary account.

**Backend**
```powershell
cd backend
npm install
Copy-Item .env.example .env      # then fill in the values
npm run seed                     # demo accounts and books, run once on an empty database
npm run dev                      # http://localhost:5000
```

**Frontend**
```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm start                        # http://localhost:3000
```

**Backend environment variables** (`backend/.env`, template in `backend/.env.example`)

| Variable | Meaning |
|---|---|
| `PORT` | Server port (default 5000; hosts set it themselves) |
| `MONGODB_URI` | MongoDB connection string, including the database name |
| `JWT_SECRET` | Long random secret that signs login tokens. The server refuses to start without it |
| `JWT_EXPIRES_IN` | Token lifetime, for example `7d` |
| `CLIENT_URL` | The exact frontend address allowed by CORS, no trailing slash (default `http://localhost:3000`) |
| `NODE_ENV` | `development` or `production` (production hides error stack traces) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cover image storage. If any is missing, covers are saved on the local disk instead |

**Frontend environment variable** (`frontend/.env`)

| Variable | Meaning |
|---|---|
| `REACT_APP_API_URL` | Backend address, ending in `/api` (default `http://localhost:5000/api`). It is read when the app is built |

Never commit `.env` files or `node_modules`.

## Sample test accounts (created by `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Librarian | `librarian@library.edu` | `Password123!` |
| Student | `student1@library.edu` | `Password123!` |
| Student | `student2@library.edu` | `Password123!` |

## Roles and permissions

There are two roles, **student** and **librarian**, chosen at registration. The brief names only these two roles, so there is no admin, and anyone can register as a librarian. This is a deliberate design decision for the course demo. Permissions are enforced on the server (`protect` and `restrictTo` middleware), not only in the interface.

| Action | Guest | Student | Librarian |
|---|---|---|---|
| Browse books, read reviews | yes | yes | yes |
| Register, log in | yes | yes | yes |
| View and edit own profile | 401 | yes | yes |
| Add, edit, delete books, upload covers | 401 | 403 | yes |
| Reserve books, view own reservations and loans | 401 | yes | 403 |
| Cancel a reservation | 401 | own, pending only | 403 |
| See all reservations and loans | 401 | 403 | yes |
| Check out a reservation, record a return | 401 | 403 | yes |
| Write a review | 401 | only after returning that book | 403 |
| Delete a review | 401 | own only | any |
| View digital resources | 401 | approved only | all |
| Upload, approve or reject a digital resource | 401 | 403 | yes |

401 means not logged in, 403 means logged in with the wrong role.

## API overview

All paths start with `/api`. Details are in `docs/API_CONTRACT.md`.

| Method | Path | Who |
|---|---|---|
| GET | `/health` | anyone |
| POST | `/auth/register`, `/auth/login` | anyone |
| GET | `/auth/me` | logged in |
| GET, PUT | `/profile` | logged in (only the name is editable) |
| GET | `/books` (query: `search`, `category`, `available`, `page`, `limit`), `/books/:id` | anyone |
| POST, PUT, DELETE | `/books`, `/books/:id` | librarian |
| POST | `/uploads/cover` (multipart: `cover` and `bookId`) | librarian |
| GET | `/books/:bookId/reviews` | anyone |
| POST | `/books/:bookId/reviews` | student who returned the book |
| DELETE | `/reviews/:id` | owner or librarian |
| POST | `/reservations` | student |
| GET | `/reservations/mine` | student |
| GET | `/reservations?status=` | librarian |
| PATCH | `/reservations/:id/cancel` | student |
| POST | `/reservations/:id/checkout` | librarian |
| GET | `/loans/mine` | student |
| GET | `/loans?status=active` | librarian |
| POST | `/loans/:id/return` | librarian |
| GET | `/digital` | public (approved only); librarian sees all |
| POST | `/digital` (multipart: `bookId` and `pdf`) | librarian |
| PATCH | `/digital/:id/approval` (`{ "approved": true }`) | librarian |

## Business rules

- Reserving holds one copy of each book, so the available count drops. Cancelling or returning gives it back. Checkout does not change the stock.
- A reservation is all-or-nothing: if any book has no copy left, nothing is held and the response lists `unavailableBookIds`, so the student knows what to remove from the basket.
- A student cannot reserve a book they already hold (a pending reservation or an unreturned loan).
- Checkout creates one loan per book, due in 14 days. A reservation becomes `returned` when all its loans are returned.
- Stock changes use atomic MongoDB updates, so two students cannot take the last copy at the same time.
- Only a student who returned a book can review it.
- The reservation basket lives in the browser. Only the final submit is stored.
- Digital resources are PDFs of a book's cover page, uploaded by a librarian and visible to students only after a librarian approves them.

## Known limitations

- Digital PDFs are stored on the server's disk. Free hosting often wipes the disk on redeploy, so uploaded PDFs may need re-uploading. Covers are on Cloudinary and are not affected.
- A free-tier API sleeps after a period without traffic. The first request can take about a minute.
- No fines, notifications or reservation queue. The brief does not require them.
- Backend tests are manual (Postman); the frontend has a few Jest tests.

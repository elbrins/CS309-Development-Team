# Smart Library API Contract (v0.2)

Written by Kamal. Frontend builds against these shapes with mock data. If something needs to change, tell me first so we change it in one place.

**Base URL (local):** `http://localhost:5000/api`
**Format:** JSON in, JSON out.
**Login:** after login the frontend sends `Authorization: Bearer <token>` on every protected request.
**Errors always look like:** `{ "message": "What went wrong" }`

| Status | Meaning |
|---|---|
| 200 / 201 | OK / Created |
| 400 | Validation error (missing or invalid field) |
| 401 | Not logged in or bad token |
| 403 | Logged in, but your role is not allowed |
| 404 | Not found |
| 409 | Conflict (e.g. no copies left, email already used) |

**Roles:** `student` and `librarian`, chosen at registration. Both are active immediately. There is no admin role.

---

## 1. Auth

| Method | Path | Who | Body | Success response |
|---|---|---|---|---|
| POST | `/auth/register` | public | `{ name, email, password, role }` role is `"student"` or `"librarian"` | 201 `{ user }` |
| POST | `/auth/login` | public | `{ email, password }` | 200 `{ token, user }` |
| GET | `/auth/me` | any logged in | none | 200 `{ user }` |

- Password: at least 8 characters.
- Wrong email or password: **401** `"Wrong email or password"`.
- Email already used: **409**.

**User shape:** `{ id, name, email, role }`

## 2. Profile

| Method | Path | Who | Body | Response |
|---|---|---|---|---|
| PUT | `/users/me` | any logged in | `{ name, email }` | 200 `{ user }` |

## 3. Books

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/books?search=&category=&available=true&page=1&limit=12` | public | `search` matches title or author. Returns `{ books, page, totalPages, total }` |
| GET | `/books/:id` | public | Returns `{ book }` |
| POST | `/books` | librarian | Body: `{ title, author, isbn, category, description, totalCopies }`. Returns 201 `{ book }` |
| PUT | `/books/:id` | librarian | Same body. If `totalCopies` changes, `availableCopies` changes by the same difference |
| DELETE | `/books/:id` | librarian | 409 if the book has open reservations or loans |
| POST | `/books/:id/cover` | librarian | `multipart/form-data`, file field name `cover`. Returns `{ coverUrl }` |

**Book shape:** `{ id, title, author, isbn, category, description, coverUrl, totalCopies, availableCopies, averageRating, reviewCount }`

## 4. Reviews

| Method | Path | Who | Body | Response |
|---|---|---|---|---|
| GET | `/books/:id/reviews` | public | none | 200 `{ reviews: [review] }` |
| POST | `/books/:id/reviews` | student | `{ rating (1-5), comment }` | 201 `{ review }` |

- Only a student who **returned** this book can review it: otherwise **403**.
- One review per student per book: second attempt is **409**.

**Review shape:** `{ id, bookId, userName, rating, comment, createdAt }`

## 5. Reservations (the basket is client-side, this is the submit)

| Method | Path | Who | Body / Notes |
|---|---|---|---|
| POST | `/reservations` | student | `{ bookIds: ["..."] }`. 201 `{ reservation }`. Holds one copy per book (availableCopies drops by 1) |
| GET | `/reservations/mine` | student | `{ reservations: [reservation] }` |
| GET | `/reservations?status=pending` | librarian | All reservations, optional status filter |
| PATCH | `/reservations/:id/cancel` | student (own, pending only) | Gives the copies back |

- If any book has no available copy, the **whole request fails** with **409** `{ message, unavailableBookIds: [...] }` and nothing is held. The student removes those books and submits again.

**Reservation shape:** `{ id, status, createdAt, user: { id, name }, books: [{ id, title }] }`
**Reservation statuses:** `pending`, `checked_out`, `returned`, `cancelled`

## 6. Loans

| Method | Path | Who | Notes |
|---|---|---|---|
| POST | `/reservations/:id/checkout` | librarian | Creates one loan per book, sets `dueDate`, reservation becomes `checked_out`. Only from `pending` |
| POST | `/loans/:id/return` | librarian | Marks the loan returned, `availableCopies` +1. When all loans of a reservation are returned, the reservation becomes `returned` |
| GET | `/loans/mine` | student | `{ loans: [loan] }` |
| GET | `/loans?status=active` | librarian | `{ loans: [loan] }` |

**Loan shape:** `{ id, reservationId, book: { id, title }, user: { id, name }, borrowedAt, dueDate, returnedAt }` (`returnedAt` is `null` until returned)

## 7. Digital resources (Week 3)

| Method | Path | Who | Notes |
|---|---|---|---|
| POST | `/digital` | librarian | `multipart/form-data`: `bookId` and file field `pdf` (cover page only) |
| GET | `/digital` | public and students see approved only; librarian sees all | `{ resources: [resource] }` |
| PATCH | `/digital/:id/approval` | librarian | `{ approved: true \| false }` |

**Resource shape:** `{ id, bookId, bookTitle, pdfUrl, status }` where status is `pending` or `approved`.

---

## Decisions

1. Loan period: 14 days.
2. A reservation is all-or-nothing. If any book is unavailable, the response lists `unavailableBookIds` so the frontend can show the student which books to remove from the basket.
3. Only a student who returned a book can review it, so reviews come from real borrowers.
4. No admin role. Anyone can register as a student or a librarian.

---

## Implementation notes (v0.3, final)

The code differs from the sections above in these places. The code is the source of truth.

- Profile: `GET` and `PUT /api/profile` (not `/users/me`). Only `name` is editable.
- Cover upload: `POST /api/uploads/cover`, multipart with `cover` and `bookId` (not `/books/:id/cover`).
- Reviews: a second review by the same student updates the first (response 201), not 409. Review shape: `{ id, user: { name, role }, rating, comment, createdAt }`.
- Reservations: if a student already holds a book (pending reservation or unreturned loan), the response is 409 with `alreadyHeldBookIds`.
- Digital resources: `GET /api/digital` is public and returns approved items to guests and students; librarians see all items. `POST /api/digital` (multipart `bookId` and `pdf`) and `PATCH /api/digital/:id/approval` with `{ "approved": true | false }` are librarian-only.
- There is no admin role and no `/users` admin endpoints.
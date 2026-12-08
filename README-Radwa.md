# Library Management System — Radwa Contribution

## Overview
This document covers the features and UI/UX workflows implemented by **Radwa** for the **Library Management System**, focusing on librarian operations, book catalog management, borrowing and return workflows, user profile management, and form validation with delete confirmation.

### Implemented Tasks
- **Librarian Dashboard:** Displays real-time statistics from the database on the librarian home view, including **Pending Reservations**, **Active Loans**, and **Overdue Loans** using the existing API endpoints.
- **Add Book:** Form to add a new book to the catalog with title, author, category, number of copies, and cover image.
- **Edit Book:** Pre-filled book form allowing librarians to update existing book details and copy counts at any time.
- **Borrow & Return Screen:** Enables librarians to view reservations, record book checkouts to students, and log book returns to manage loans and inventory instead of paper records.
- **Profile Page:** Displays user details (name, email, and role) and supports editing personal information.
- **Forms, Validation & Confirmation:** Reviewed validation across **Register**, **Profile**, **Add/Edit Book**, and **Review** forms with clear error messages, and added confirmation prompts before any delete action.

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, Axios
- **Backend & Database:** Node.js, Express, MongoDB

## Environment Variables
1. Copy `.env.example` to `.env` inside the project folder.
2. Set the required variables before running the application:
   - `VITE_API_BASE_URL`: Base URL of the backend API server.

## Installation & Running Locally

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
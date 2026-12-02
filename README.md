Smart Library Management System

A web-based library management system developed as part of the CS309 – System Design university course.

The system provides an integrated platform for students and librarians to manage books, reservations, borrowing, returns, and book reviews.

Project Information
Detail	Information
Project	Smart Library Management System
Course	CS309 – System Design
Team Group	3
Team Size	6 Members
Team Leader	Muhammad Kamal
Team Leader ID	2427090
Submission	Week 2
Deadline	Wednesday, 2 December 2026
Project Overview

The Smart Library Management System aims to simplify library operations by providing a centralized web application for students and librarians.

Students can browse available books, search and filter the library catalogue, reserve books, track their reservations and loans, and review books they have returned.

Librarians can manage the book catalogue, process student reservations, check out books, and record book returns.

The application follows a client-server architecture, with a React frontend communicating with a Node.js and Express backend through RESTful APIs. MongoDB is used for data persistence.

User Roles

The system supports two roles:

1. Student
Register and log in.
Browse and search the book catalogue.
Filter books by category and availability.
View individual book details.
Add books to a reservation basket.
Submit reservations.
View personal reservations and borrowing history.
Cancel pending reservations.
View loan due dates.
Review books after returning them.
2. Librarian
Register and log in.
View and manage the book catalogue.
Add new books.
Update existing book information.
Delete books when they have no active reservations or loans.
Upload book covers.
View and manage reservations.
Check out reserved books.
View active loans.
Process book returns.

Both roles become active immediately after registration. There is no administrator role.

Main Features
Authentication and Authorization
User registration and login.
JWT-based authentication.
Password hashing.
Role-based authorization.
Protected frontend routes.
Book Management
Browse the library catalogue.
Search by book title or author.
Filter by category and availability.
View individual book information.
Create, update, and delete books (librarian).
Upload book cover images.
Reservations
Client-side reservation basket.
Submit multiple books in one reservation.
All-or-nothing reservation processing.
Handle unavailable books using HTTP 409 responses.
View personal reservations.
Cancel pending reservations.
Borrowing and Returns
Librarian checkout functionality.
Automatic loan creation.
A fixed loan period of 14 days.
Track active loans and due dates.
Process book returns.
Automatically update available book copies.
Book Reviews
Students can review books they have returned.
Ratings from 1 to 5.
Written review comments.
One review per student per book.
Technology Stack
Frontend
React.js
JavaScript
React Router
HTML5
CSS3
Backend
Node.js
Express.js
MongoDB
Mongoose
JSON Web Tokens (JWT)
bcryptjs
Multer
Development and Testing
Git and GitHub
Postman
Visual Studio Code
npm
Project Structure
text
CS309-Development-Team/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── app.js
│   │   ├── server.js
│   │   └── seed.js
│   ├── uploads/
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
│
├── docs/
│   └── API_CONTRACT.md
│
├── postman/
│
├── .postman/
│
└── README.md

Installation and Setup

Follow these instructions to run the project locally.

Prerequisites

Make sure you have installed:

Node.js
npm
MongoDB (local installation or MongoDB Atlas account)
Git
1. Clone the Repository
bash
git clone https://github.com/elbrins/CS309-Development-Team.git


Navigate into the project directory:

bash
cd CS309-Development-Team

2. Backend Setup

Navigate to the backend directory:

bash
cd backend


Install dependencies:

bash
npm install


Create a .env file inside the backend directory and configure the required environment variables according to the backend configuration.

At minimum, the backend needs a MongoDB connection string and a JWT secret.

Example configuration (use the exact variable names expected by the backend):

env
PORT=5000
CLIENT_URL=http://localhost:3000


Start the backend in development mode:

bash
npm run dev


The backend should run at:

text
http://localhost:5000


The API base URL is:

text
http://localhost:5000/api

3. Frontend Setup

Open a second terminal and navigate to the frontend directory:

bash
cd frontend


Install dependencies:

bash
npm install


Start the React development server:

bash
npm start


The frontend should open at:

text
http://localhost:3000

API Documentation

The backend exposes RESTful API endpoints under:

text
http://localhost:5000/api


The API contract is maintained in:

docs/API_CONTRACT.md

Main API Endpoints
Method	Endpoint	Description
POST	/auth/register	Register a user
POST	/auth/login	Authenticate a user
GET	/auth/me	Get current user
PUT	/users/me	Update user profile
GET	/books	Get books
GET	/books/:id	Get book details
POST	/books	Create a book
PUT	/books/:id	Update a book
DELETE	/books/:id	Delete a book
POST	/books/:id/cover	Upload a book cover
GET	/books/:id/reviews	Get book reviews
POST	/books/:id/reviews	Submit a book review
POST	/reservations	Submit a reservation
GET	/reservations/mine	Get personal reservations
GET	/reservations	Get all reservations
PATCH	/reservations/:id/cancel	Cancel a reservation
POST	/reservations/:id/checkout	Check out a reservation
GET	/loans/mine	Get personal loans
GET	/loans	Get active loans
POST	/loans/:id/return	Return a borrowed book

All protected endpoints require a JWT access token:

http
Authorization: Bearer <token>


For detailed request bodies, response structures, authorization rules, and error handling, refer to docs/API_CONTRACT.md.

Important Business Rules

The system follows these agreed requirements:

Only two user roles exist: student and librarian.
Both roles become active immediately after registration.
Reservations are processed using an all-or-nothing approach.
If any requested book is unavailable, the entire reservation fails with HTTP 409 and the unavailable book IDs are returned.
Each successful reservation reduces the available copies of each reserved book by one.
The loan period is 14 days.
Only librarians can check out reservations and process returns.
Returning a book increases its available copy count.
Only students who have returned a book can review it.
Each student can submit only one review per book.
Testing

The backend API can be tested using Postman.

The main testing scenarios include:

User registration and authentication.
JWT authentication and protected endpoints.
Role-based access restrictions.
Book creation, retrieval, updating, and deletion.
Book cover uploads.
Reservation submission and unavailable-book conflicts.
Reservation cancellation.
Librarian checkout.
Loan creation and book returns.
Review authorization and duplicate review prevention.

The final end-to-end browser demonstration should follow this sequence:

A student logs in and browses the catalogue.
The student adds available books to the reservation basket.
The student submits the reservation.
A librarian logs in and views pending reservations.
The librarian checks out the reservation.
The student borrows the book.
The librarian processes the return.
The system updates the available book copies.
The student submits a review for the returned book.
Development Status

The project is being developed incrementally.

The backend provides RESTful API functionality, while the frontend is being integrated with the backend to replace mock data with real database-backed operations.

The API contract serves as the reference for communication between the frontend and backend.

Team

Developed by CS309 Development Team – Group 3 as part of the CS309 System Design course.

Repository: https://github.com/elbrins/CS309-Development-Team

Course: CS309 – System Design

Academic Year: 2026

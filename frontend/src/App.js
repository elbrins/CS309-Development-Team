import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { BasketProvider } from "./context/BasketContext";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import CatalogPage from "./pages/CatalogPage";
import BookDetailsPage from "./pages/BookDetailsPage";
import BasketPage from "./pages/BasketPage";
import MyReservationsPage from "./pages/MyReservationsPage";
import LibrarianBooksPage from "./pages/LibrarianBooksPage";
import AddBookPage from "./pages/AddBookPage";
import EditBookPage from "./pages/EditBookPage";
import BorrowReturnPage from "./pages/BorrowReturnPage";
import Login from "./Login";
import Register from "./Register";
import Profile from "./profile";
import "./App.css";

const student = (el) => <ProtectedRoute allowedRoles={["student"]}>{el}</ProtectedRoute>;
const librarian = (el) => <ProtectedRoute allowedRoles={["librarian"]}>{el}</ProtectedRoute>;

function NotFound() {
  return (
    <div className="lib-card empty-state" style={{ marginTop: 24 }}>
      <h2>Page not found</h2>
      <p><Link to="/">Back to Home</Link></p>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <BasketProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="catalog" element={<CatalogPage />} />
              <Route path="books/:id" element={<BookDetailsPage />} />
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
              <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="basket" element={student(<BasketPage />)} />
              <Route path="my-reservations" element={student(<MyReservationsPage />)} />
              <Route path="librarian" element={librarian(<LibrarianBooksPage />)} />
              <Route path="librarian/books/new" element={librarian(<AddBookPage />)} />
              <Route path="librarian/books/:id/edit" element={librarian(<EditBookPage />)} />
              <Route path="librarian/loans" element={librarian(<BorrowReturnPage />)} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BasketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

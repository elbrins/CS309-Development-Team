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
import ImageUpload from "./ImageUpload";
import Reviews from "./Reviews";
import BookCatalog from "./BookCatalog";
import SearchAndFilters from "./SearchAndFilters";
import ReservationCart from "./ReservationCart";
import BookDetails from "./BookDetails";
import DigitalLibraryPage from "./pages/DigitalLibraryPage";
import "./App.css";


const student = (el) => <ProtectedRoute allowedRoles={["student"]}>{el}</ProtectedRoute>;
const librarian = (el) => <ProtectedRoute allowedRoles={["librarian"]}>{el}</ProtectedRoute>;

// Stand-alone component demos (mock data) kept from Week 1 and 2 so each component can be shown on its own.
function DemoIndex() {
  const demos = [
    ["image-upload", "Image Upload"], ["reviews", "Reviews"], ["catalog", "Book Catalog"],
    ["search", "Search and Filters"], ["cart", "Reservation Cart"], ["details", "Book Details"],
  ];
  return (
    <div className="lib-card" style={{ marginTop: 24 }}>
      <h2>Component demos (mock data)</h2>
      <ul style={{ margin: "12px 0 0 20px" }}>
        {demos.map(([path, label]) => (
          <li key={path}><Link to={`/demo/${path}`}>{label}</Link></li>
        ))}
      </ul>
    </div>
  );
}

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
              <Route path="digital-library" element={<DigitalLibraryPage />} />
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
              <Route path="demo" element={<DemoIndex />} />
              <Route path="demo/image-upload" element={<ImageUpload />} />
              <Route path="demo/reviews" element={<Reviews />} />
              <Route path="demo/catalog" element={<BookCatalog />} />
              <Route path="demo/search" element={<SearchAndFilters />} />
              <Route path="demo/cart" element={<ReservationCart />} />
              <Route path="demo/details" element={<BookDetails />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BasketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
// import { useEffect, useState } from "react";
// import { EmptyBox, ErrorBox } from "../components/UIStatus";
//
// const BOOKS_STORAGE_KEY = "library_books";
//
// export default function EditBookPage() {
//   const [books, setBooks] = useState(() => {
//     try {
//       const saved = localStorage.getItem(BOOKS_STORAGE_KEY);
//       return saved ? JSON.parse(saved) : [];
//     } catch {
//       return [];
//     }
//   });
//
//   const [selectedId, setSelectedId] = useState(() => {
//     try {
//       const saved = localStorage.getItem(BOOKS_STORAGE_KEY);
//       const parsed = saved ? JSON.parse(saved) : [];
//       return parsed.length > 0 ? String(parsed[0].id) : "";
//     } catch {
//       return "";
//     }
//   });
//
//   const [title, setTitle] = useState("");
//   const [author, setAuthor] = useState("");
//   const [category, setCategory] = useState("");
//   const [copies, setCopies] = useState(1);
//   const [cover, setCover] = useState("");
//   const [message, setMessage] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//
//   useEffect(() => {
//     localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(books));
//   }, [books]);
//
//   useEffect(() => {
//     const book = books.find(
//       (b) => String(b.id) === String(selectedId)
//     );
//
//     if (book) {
//       setTitle(book.title || "");
//       setAuthor(book.author || "");
//       setCategory(book.category || "");
//       setCopies(book.copies || 1);
//       setCover(book.cover || "");
//     } else {
//       setTitle("");
//       setAuthor("");
//       setCategory("");
//       setCopies(1);
//       setCover("");
//     }
//   }, [selectedId, books]);
//
//   function handleUpdateBook(e) {
//     e.preventDefault();
//     setError("");
//     setMessage("");
//
//     if (!selectedId) {
//       setError("Please select a book to edit.");
//       return;
//     }
//
//     if (!title.trim()) {
//       setError("Book title is required.");
//       return;
//     }
//
//     if (!author.trim()) {
//       setError("Author name is required.");
//       return;
//     }
//
//     if (!category.trim()) {
//       setError("Category is required.");
//       return;
//     }
//
//     const parsedCopies = Number(copies);
//     if (!Number.isInteger(parsedCopies) || parsedCopies < 1) {
//       setError("Copies must be a whole number of at least 1.");
//       return;
//     }
//
//     setLoading(true);
//
//     try {
//       const updatedBooks = books.map((book) =>
//         String(book.id) === String(selectedId)
//           ? {
//               ...book,
//               title: title.trim(),
//               author: author.trim(),
//               category: category.trim(),
//               copies: parsedCopies,
//               cover: cover.trim(),
//             }
//           : book
//       );
//
//       setBooks(updatedBooks);
//       setMessage("Book updated successfully.");
//     } catch (err) {
//       setError(err?.message || "Failed to update book.");
//     } finally {
//       setLoading(false);
//     }
//   }
//
//   if (error) {
//     return (
//       <ErrorBox
//         title="Something went wrong"
//         description={error}
//       />
//     );
//   }
//
//   if (books.length === 0) {
//     return (
//       <EmptyBox
//         title="No books available"
//         description="Add a book before trying to edit it."
//       />
//     );
//   }
//
//   return (
//     <div className="page-container">
//       <div className="form-container">
//         <h2>Edit Book</h2>
//
//         {message && (
//           <div className="lib-alert-success">{message}</div>
//         )}
//
//         <form onSubmit={handleUpdateBook}>
//           <label>Select Book</label>
//           <select
//             value={selectedId}
//             onChange={(e) => setSelectedId(e.target.value)}
//           >
//             {books.map((book) => (
//               <option key={book.id} value={String(book.id)}>
//                 {book.title}
//               </option>
//             ))}
//           </select>
//
//           <label>Title</label>
//           <input
//             type="text"
//             value={title}
//             onChange={(e) => setTitle(e.target.value)}
//             required
//           />
//
//           <label>Author</label>
//           <input
//             type="text"
//             value={author}
//             onChange={(e) => setAuthor(e.target.value)}
//             required
//           />
//
//           <label>Category</label>
//           <input
//             type="text"
//             value={category}
//             onChange={(e) => setCategory(e.target.value)}
//             required
//           />
//
//           <label>Copies</label>
//           <input
//             type="number"
//             min="1"
//             value={copies}
//             onChange={(e) => setCopies(e.target.value)}
//           />
//
//           <label>Cover Image URL</label>
//           <input
//             type="text"
//             value={cover}
//             onChange={(e) => setCover(e.target.value)}
//           />
//
//           <button type="submit" disabled={loading}>
//             {loading ? "Updating..." : "Update Book"}
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// }

import BookForm from "../components/BookForm";

export default function EditBookPage() {
  return <BookForm mode="edit" />;
}
// import { useEffect, useState } from "react";
// import { LoadingBox, EmptyBox } from "../components/UIStatus";
//
// const BOOKS_STORAGE_KEY = "library_books";
//
// export default function AddBookPage() {
//   const [books, setBooks] = useState(() => {
//     const saved = localStorage.getItem(BOOKS_STORAGE_KEY);
//     return saved ? JSON.parse(saved) : [];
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
//   function handleSubmit(e) {
//     e.preventDefault();
//     setError("");
//     setMessage("");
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
//       setError("Number of copies must be a whole number of at least 1.");
//       return;
//     }
//
//     setLoading(true);
//     try {
//       const newBook = {
//         id: Date.now(),
//         title: title.trim(),
//         author: author.trim(),
//         category: category.trim(),
//         copies: parsedCopies,
//         availableCopies: parsedCopies,
//         cover: cover.trim(),
//       };
//
//       setBooks((prevBooks) => [...prevBooks, newBook]);
//       setTitle("");
//       setAuthor("");
//       setCategory("");
//       setCopies(1);
//       setCover("");
//       setMessage("Book added to catalog successfully.");
//     } catch (err) {
//       setError(err?.message || "Failed to add book to catalog.");
//     } finally {
//       setLoading(false);
//     }
//   }
//
//   if (loading) {
//     return (
//       <LoadingBox
//         title="Saving book..."
//         description="Please wait while updating the catalog."
//       />
//     );
//   }
//
//   return (
//     <div>
//       <h2>Add Book</h2>
//       {error && <div className="lib-alert-error">{error}</div>}
//       <form onSubmit={handleSubmit}>
//         <div>
//           <label>Title: </label>
//           <input
//             type="text"
//             value={title}
//             onChange={(e) => {
//               setTitle(e.target.value);
//               if (error) setError("");
//             }}
//             placeholder="Book title"
//           />
//         </div>
//
//         <div>
//           <label>Author: </label>
//           <input
//             type="text"
//             value={author}
//             onChange={(e) => {
//               setAuthor(e.target.value);
//               if (error) setError("");
//             }}
//             placeholder="Author name"
//           />
//         </div>
//
//         <div>
//           <label>Category: </label>
//           <input
//             type="text"
//             value={category}
//             onChange={(e) => {
//               setCategory(e.target.value);
//               if (error) setError("");
//             }}
//             placeholder="e.g. Programming, Science, History"
//           />
//         </div>
//
//         <div>
//           <label>Copies: </label>
//           <input
//             type="number"
//             min="1"
//             value={copies}
//             onChange={(e) => {
//               setCopies(e.target.value);
//               if (error) setError("");
//             }}
//           />
//         </div>
//
//         <div>
//           <label>Cover URL: </label>
//           <input
//             type="text"
//             value={cover}
//             onChange={(e) => {
//               setCover(e.target.value);
//               if (error) setError("");
//             }}
//             placeholder="https://example.com/cover.jpg"
//           />
//         </div>
//
//         <button type="submit">Add Book</button>
//       </form>
//
//       {message && <p>{message}</p>}
//
//       <h3>Added Books ({books.length})</h3>
//       {books.length === 0 ? (
//         <EmptyBox
//           title="No books added yet"
//           description="Use the form above to add a book to the catalog."
//         />
//       ) : (
//         <ul>
//           {books.map((book) => (
//             <li key={book.id}>
//               <strong>{book.title}</strong> - {book.author} ({book.category}) |
//               Copies: {book.copies}
//               {book.cover && (
//                 <div>
//                   <img src={book.cover} alt={book.title} width="80" />
//                 </div>
//               )}
//             </li>
//           ))}
//         </ul>
//       )}
//     </div>
//   );
// }

import BookForm from "../components/BookForm";

export default function AddBookPage() {
  return <BookForm mode="add" />;
}
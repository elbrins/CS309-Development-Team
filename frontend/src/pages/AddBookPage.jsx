// import { useEffect, useState } from "react";
// import { LoadingBox, EmptyBox, ErrorBox } from "../components/UIStatus";

// const BOOKS_STORAGE_KEY = "library_books";

// export default function AddBookPage() {
//   const [books, setBooks] = useState(() => {
//     const saved = localStorage.getItem(BOOKS_STORAGE_KEY);
//     return saved ? JSON.parse(saved) : [];
//   });

//   const [title, setTitle] = useState("");
//   const [author, setAuthor] = useState("");
//   const [category, setCategory] = useState("");
//   const [copies, setCopies] = useState(1);
//   const [cover, setCover] = useState("");
//   const [message, setMessage] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(books));
//   }, [books]);

//   function handleSubmit(e) {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     if (!title.trim() || !author.trim() || !category.trim()) {
//       setLoading(false);
//       setMessage("Please fill in title, author, and category.");
//       return;
//     }

//     const parsedCopies = Number(copies);
//     if (Number.isNaN(parsedCopies) || parsedCopies < 1) {
//       setLoading(false);
//       setMessage("Number of copies must be at least 1.");
//       return;
//     }

//     const newBook = {
//       id: Date.now(),
//       title: title.trim(),
//       author: author.trim(),
//       category: category.trim(),
//       copies: parsedCopies,
//       availableCopies: parsedCopies,
//       cover: cover.trim(),
//     };

//     setBooks((prevBooks) => [...prevBooks, newBook]);
//     setTitle("");
//     setAuthor("");
//     setCategory("");
//     setCopies(1);
//     setCover("");
//     setMessage("Book added to catalog successfully.");
//     setLoading(false);
//   }

//   if (loading) {
//     return (
//       <LoadingBox
//         title="Saving book..."
//         description="Please wait while updating the catalog."
//       />
//     );
//   }

//   if (error) {
//     return <ErrorBox title="Something went wrong" description={error} />;
//   }

//   return (
//     <div>
//       <h2>Add Book</h2>
//       <form onSubmit={handleSubmit}>
//         <div>
//           <label>Title: </label>
//           <input
//             type="text"
//             value={title}
//             onChange={(e) => setTitle(e.target.value)}
//             placeholder="Book title"
//           />
//         </div>

//         <div>
//           <label>Author: </label>
//           <input
//             type="text"
//             value={author}
//             onChange={(e) => setAuthor(e.target.value)}
//             placeholder="Author name"
//           />
//         </div>

//         <div>
//           <label>Category: </label>
//           <input
//             type="text"
//             value={category}
//             onChange={(e) => setCategory(e.target.value)}
//             placeholder="e.g. Programming, Science, History"
//           />
//         </div>

//         <div>
//           <label>Copies: </label>
//           <input
//             type="number"
//             min="1"
//             value={copies}
//             onChange={(e) => setCopies(e.target.value)}
//           />
//         </div>

//         <div>
//           <label>Cover URL: </label>
//           <input
//             type="text"
//             value={cover}
//             onChange={(e) => setCover(e.target.value)}
//             placeholder="https://example.com/cover.jpg"
//           />
//         </div>

//         <button type="submit">Add Book</button>
//       </form>

//       {message && <p>{message}</p>}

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

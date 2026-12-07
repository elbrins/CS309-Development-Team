import { createContext, useContext, useEffect, useState } from "react";

const BasketContext = createContext(null);
const KEY = "library_basket";

// The reservation basket lives in the browser only (our decision).
// Nothing reaches the server until the student presses "Submit reservation".
export function BasketProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  const add = (book) =>
    setItems((prev) =>
      prev.some((b) => b.id === book.id)
        ? prev
        : [...prev, { id: book.id, title: book.title, author: book.author, coverUrl: book.coverUrl || "" }]
    );
  const remove = (id) => setItems((prev) => prev.filter((b) => b.id !== id));
  const clear = () => setItems([]);
  const has = (id) => items.some((b) => b.id === id);

  return <BasketContext.Provider value={{ items, add, remove, clear, has }}>{children}</BasketContext.Provider>;
}

export function useBasket() {
  const ctx = useContext(BasketContext);
  if (!ctx) throw new Error("useBasket must be used inside a BasketProvider");
  return ctx;
}

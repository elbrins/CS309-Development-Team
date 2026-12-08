require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const Book = require("./models/Book");

const seedUsers = [
  { name: "Main Librarian", email: "librarian@library.edu", password: "Password123!", role: "librarian" },
  { name: "Antonyous Student", email: "student1@library.edu", password: "Password123!", role: "student" },
  { name: "Sara Student", email: "student2@library.edu", password: "Password123!", role: "student" },
];

const seedBooks = [
  {
    title: "Clean Code: A Handbook of Agile Software Craftsmanship",
    author: "Robert C. Martin",
    category: "Programming",
    description:
      "Practical guidelines for writing readable, maintainable, and clean code.",
    totalCopies: 5,
    availableCopies: 5,
  },
  {
    title: "Introduction to Algorithms",
    author: "Thomas H. Cormen",
    category: "Algorithms",
    description:
      "Comprehensive reference covering data structures, graph algorithms, and complexity.",
    totalCopies: 4,
    availableCopies: 4,
  },
  {
    title: "Designing Data-Intensive Applications",
    author: "Martin Kleppmann",
    category: "Distributed Systems",
    description:
      "Deep dive into replication, partitioning, consensus, and scalable storage systems.",
    totalCopies: 3,
    availableCopies: 3,
  },
  {
    title: "Database System Concepts",
    author: "Abraham Silberschatz",
    category: "Databases",
    description:
      "Core principles of relational databases, indexing, transactions, and concurrency.",
    totalCopies: 6,
    availableCopies: 6,
  },
];

async function upsertUsers() {
  for (const userData of seedUsers) {
    const existing = await User.findOne({ email: userData.email });
    if (!existing) {
      await User.create(userData);
    }
  }
}

async function upsertBooks() {
  for (const bookData of seedBooks) {
    await Book.findOneAndUpdate(
      { title: bookData.title },
      { $setOnInsert: bookData },
      { upsert: true, new: true, runValidators: true },
    );
  }
}

async function runSeed() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing in .env");
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB for seeding...");

  await upsertUsers();
  await upsertBooks();

  console.log("Seed completed successfully.");
}

runSeed()
  .catch((err) => {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });

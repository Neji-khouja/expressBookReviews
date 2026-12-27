const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// Address of this server, used by the Axios routes (Tasks 10-13)
const BASE_URL = "http://localhost:5000";


public_users.post("/register", (req,res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(400).json({message: "Username and password are required"});
  }
  if (!isValid(username)) {
    return res.status(409).json({message: "Username already exists"});
  }

  users.push({username: username, password: password});
  return res.status(201).json({message: "User successfully registered. Now you can login"});
});

// Get the book list available in the shop
public_users.get('/',function (req, res) {
  // Turn the books object into neat JSON text (4 spaces of indentation)
  return res.status(200).type("json").send(JSON.stringify(books, null, 4));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn',function (req, res) {
  // Read the ISBN from the URL, then look up that book
  const isbn = req.params.isbn;
  const book = books[isbn];

  if (!book) {
    return res.status(404).json({message: "Book not found"});
  }
  return res.status(200).json(book);
 });
  
// Get book details based on author
public_users.get('/author/:author',function (req, res) {
  const author = req.params.author;
  const matches = [];

  // Go through every ISBN and keep the books written by this author
  Object.keys(books).forEach((isbn) => {
    if (books[isbn].author === author) {
      matches.push({isbn: isbn, ...books[isbn]});
    }
  });

  if (matches.length === 0) {
    return res.status(404).json({message: "No books found for this author"});
  }
  return res.status(200).json(matches);
});

// Get all books based on title
public_users.get('/title/:title',function (req, res) {
  const title = req.params.title;
  const matches = [];

  // Go through every ISBN and keep the books with this title
  Object.keys(books).forEach((isbn) => {
    if (books[isbn].title === title) {
      matches.push({isbn: isbn, ...books[isbn]});
    }
  });

  if (matches.length === 0) {
    return res.status(404).json({message: "No books found with this title"});
  }
  return res.status(200).json(matches);
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  const book = books[req.params.isbn];

  if (!book) {
    return res.status(404).json({message: "Book not found"});
  }
  // The book exists, but nobody has reviewed it yet
  if (Object.keys(book.reviews).length === 0) {
    return res.status(200).json({message: "No reviews found for this book."});
  }
  return res.status(200).json(book.reviews);
});

// Task 10: Get all books using async-await with Axios
public_users.get('/async/books', async function (req, res) {
  try {
    const response = await axios.get(`${BASE_URL}/`);
    return res.status(200).json(response.data);
  } catch (error) {
    return res.status(500).json({message: "Error fetching books"});
  }
});

// Task 11: Get a book by ISBN using Promise callbacks with Axios
public_users.get('/async/isbn/:isbn', function (req, res) {
  const isbn = encodeURIComponent(req.params.isbn);

  axios.get(`${BASE_URL}/isbn/${isbn}`)
    .then((response) => {
      return res.status(200).json(response.data);
    })
    .catch((error) => {
      // Axios treats a 404 reply as an error, so check for it here
      if (error.response && error.response.status === 404) {
        return res.status(404).json({message: "Book not found"});
      }
      return res.status(500).json({message: "Error fetching book"});
    });
});

// Task 12: Get books by author using async-await with Axios
public_users.get('/async/author/:author', async function (req, res) {
  try {
    const author = encodeURIComponent(req.params.author);
    const response = await axios.get(`${BASE_URL}/author/${author}`);
    return res.status(200).json(response.data);
  } catch (error) {
    if (error.response && error.response.status === 404) {
      return res.status(404).json({message: "No books found for this author"});
    }
    return res.status(500).json({message: "Error fetching books by author"});
  }
});

// Task 13: Get books by title using async-await with Axios
public_users.get('/async/title/:title', async function (req, res) {
  try {
    const title = encodeURIComponent(req.params.title);
    const response = await axios.get(`${BASE_URL}/title/${title}`);
    return res.status(200).json(response.data);
  } catch (error) {
    if (error.response && error.response.status === 404) {
      return res.status(404).json({message: "No books found with this title"});
    }
    return res.status(500).json({message: "Error fetching books by title"});
  }
});

module.exports.general = public_users;

const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username)=>{ //returns boolean
  // A username is valid if nobody has registered it yet
  return !users.some((user) => user.username === username);
}

const authenticatedUser = (username,password)=>{ //returns boolean
  // True if one registered user has both this username and this password
  return users.some((user) => user.username === username && user.password === password);
}

//only registered users can login
regd_users.post("/login", (req,res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(400).json({message: "Username and password are required"});
  }
  if (!authenticatedUser(username, password)) {
    return res.status(401).json({message: "Invalid username or password"});
  }

  // Create a signed token that expires in 1 hour, and keep it in the session
  const accessToken = jwt.sign({username: username}, "access", {expiresIn: "1h"});
  req.session.authorization = {accessToken: accessToken, username: username};
  return res.status(200).json({message: "User successfully logged in"});
});

// Add a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
  const book = books[req.params.isbn];
  const review = req.query.review;
  const username = req.session.authorization.username;

  if (!book) {
    return res.status(404).json({message: "Book not found"});
  }
  if (!review) {
    return res.status(400).json({message: "Review text is required"});
  }

  // One review per user: this adds a new one or replaces their old one
  book.reviews[username] = review;
  return res.status(200).json({message: "Review added/updated successfully", reviews: book.reviews});
});

// Delete a book review
regd_users.delete("/auth/review/:isbn", (req, res) => {
  const book = books[req.params.isbn];
  const username = req.session.authorization.username;

  if (!book) {
    return res.status(404).json({message: "Book not found"});
  }
  if (!book.reviews[username]) {
    return res.status(404).json({message: "You have no review for this book"});
  }

  // Only removes the logged-in user's own review
  delete book.reviews[username];
  return res.status(200).json({message: "Review deleted successfully", reviews: book.reviews});
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;

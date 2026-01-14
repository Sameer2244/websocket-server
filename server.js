import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "./models/users.model.js";
import jwt from "jsonwebtoken";

dotenv.config();
const app = express();
const port = process.env.PORT;
app.use(express.json());
app.use((req, res, next) => {
  // check auth header and verify token if its not login and register api
  if (req.url === "/auth/login" || req.url === "/auth/register") {
    next();
  } else {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      const token = authHeader.split(" ")[1];
      const user = jwt.verify(token, process.env.SECRET_KEY);
      req.user = user;
    } else {
      return res.status(401).send("Unauthorized");
    }
    next();
  }
});

mongoose
  .connect(process.env.MONGODB_URL)
  .then(() => {
    console.log("MongoDB Connected!");

    app.listen(port, () => {
      console.log(`Example app listening on port ${port}`);
    });
  })
  .catch(() => {
    console.log("Mongodb Connection failed!");
  });

app.get("/", (req, res) => {
  res.send("hello world");
});

// ---------------- auth api -----------------//
app.get("/api/users", async (req, res) => {
  const users = await User.find();
  res.send(users);
});

app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email, password });
  if (user) {
    const token = jwt.sign({ email }, process.env.SECRET_KEY, {
      expiresIn: "1hr",
    });
    res.cookie("token", token);
    res.send({
      message: "Login Successfully",
      token,
    });
  } else {
    res.send("User Not Found");
  }
});

app.post("/auth/register", async (req, res) => {
  const existingUser = await User.findOne({ email: req.body.email });
  if (existingUser) {
    return res.send("User Already Exists");
  }
  const newUser = await User.create(req.body);
  res.send("New User created Successfully:", newUser);
});

app.get("/auth/deleteUser/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const deletedUser = await User.findByIdAndDelete(id);
    res.send("User deleted Successfully:", deletedUser.email);
  } catch (err) {
    console.log(err);
    res.send("User Not Found");
  }
});

app.get("/profile", async (req, res) => {
  const user = req.user;
  if (user) {
    res.send(user);
  } else {
    res.status(401).send("Unauthorized");
  }
});

app.get("/auth/logout", (req, res) => {
  //delete cookie and redirect to login page
  res.clearCookie("token");
  res.redirect("/auth/login");
});

//create crud with mongodb - done
//create auth with jwt - done
//create middleware - done
//create socket
//create chat apis

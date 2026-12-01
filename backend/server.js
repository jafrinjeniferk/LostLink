require("dotenv").config();

const express = require("express");
const cors = require("cors");

const db = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const itemRoutes = require("./routes/itemRoutes");
const claimRoutes = require("./routes/claimRoutes");

const app = express();

app.use(cors());

app.use(express.json());

/* SERVE UPLOADED IMAGES */
app.use("/uploads", express.static("uploads"));

app.use("/auth", authRoutes);

app.use("/items", itemRoutes);

app.use("/claims", claimRoutes);

app.get("/", (req, res) => {

    res.send("LostLink Backend is Running");

});

app.listen(5000, () => {

    console.log("Server running on port 5000");

});
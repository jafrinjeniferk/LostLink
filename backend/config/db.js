const mysql = require("mysql2");

console.log("Attempting MySQL connection...");
console.log("DB Host:", process.env.DB_HOST);
console.log("DB Port:", process.env.DB_PORT);
console.log("DB User:", process.env.DB_USER);
console.log("DB Name:", process.env.DB_NAME);

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: {
        rejectUnauthorized: false
    },
    connectTimeout: 10000
});

db.connect((err) => {
    if (err) {
        console.error("DATABASE CONNECTION ERROR:", err.message);
        console.error("ERROR CODE:", err.code);
    } else {
        console.log("DATABASE CONNECTED SUCCESSFULLY!");
    }
});

module.exports = db;

require('dotenv').config();

const mysql = require('mysql2');

const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'student_db',
    port: process.env.DB_PORT || 3306
});

db.connect(function(err) {
    if (err) {
        console.log("Database connection failed!");
        console.log(err);
        return;
    }

    console.log("MySQL Database Connected Successfully!");
});

module.exports = db;

const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'shree2005', // Your DB password
    database: 'pmsss_system'
});

connection.connect(err => {
    if (err) console.error("DB Connection Failed:", err);
    else console.log("Connected to MySQL!");
});

module.exports = connection;
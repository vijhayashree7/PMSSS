const db = require("../config/db");

exports.applyScholarship = (req, res) => {

  const { user_id, full_name, college, course, income, category } = req.body;

  const sql = `
  INSERT INTO applications 
  (user_id, full_name, college, course, income, category)
  VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(sql, [user_id, full_name, college, course, income, category], (err, result) => {

    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({ message: "Scholarship application submitted successfully" });

  });

};
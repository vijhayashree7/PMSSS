const db = require("../config/db");

/* ---------------- SUBMIT APPLICATION ---------------- */

exports.submitApplication = (req, res) => {

  const {
    fullName,
    dob,
    email,
    phone,
    address,
    tenthMarks,
    twelfthMarks,
    course,
    college,
    income
  } = req.body;

  const files = req.files;

  if (
    !fullName ||
    !dob ||
    !email ||
    !phone ||
    !address ||
    !tenthMarks ||
    !twelfthMarks ||
    !course ||
    !college ||
    !income
  ) {
    return res.status(400).json({
      message: "All fields are required"
    });
  }

  if (!files || files.length < 6) {
    return res.status(400).json({
      message: "All documents must be uploaded"
    });
  }

  const query = `
    INSERT INTO applications
    (full_name, dob, email, phone, address, tenth_marks, twelfth_marks, course, college, family_income)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    query,
    [
      fullName,
      dob,
      email,
      phone,
      address,
      tenthMarks,
      twelfthMarks,
      course,
      college,
      income
    ],
    (err) => {

      if (err) {
        console.log(err);
        return res.status(500).json({
          message: "Submission failed"
        });
      }

      res.json({
        message: "Application submitted successfully"
      });

    }
  );

};


/* ---------------- ADMIN GET ALL APPLICATIONS ---------------- */

exports.getApplications = (req, res) => {

  const query =
  "SELECT * FROM applications ORDER BY created_at DESC";

  db.query(query, (err, result) => {

    if (err) {
      return res.status(500).json({
        message: "Error fetching applications"
      });
    }

    res.json(result);

  });

};


/* ---------------- UPDATE APPLICATION STATUS ---------------- */

exports.updateStatus = (req, res) => {

  const { id } = req.params;
  const { status } = req.body;

  const query =
  "UPDATE applications SET status = ? WHERE id = ?";

  db.query(query, [status, id], (err) => {

    if (err) {
      return res.status(500).json({
        message: "Failed to update status"
      });
    }

    res.json({
      message: "Application status updated"
    });

  });

};


/* ---------------- STUDENT GET HIS APPLICATIONS ---------------- */

exports.getStudentApplications = (req, res) => {

  const { email } = req.query;

  const query =
  "SELECT * FROM applications WHERE email = ? ORDER BY created_at DESC";

  db.query(query, [email], (err, result) => {

    if (err) {
      return res.status(500).json({
        message: "Error fetching applications"
      });
    }

    res.json(result);

  });

};
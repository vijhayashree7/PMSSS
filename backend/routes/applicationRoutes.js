const express = require("express");
const router = express.Router();

const upload = require("../config/upload");
const applicationController = require("../controllers/applicationController");

/* ---------------- SUBMIT APPLICATION ---------------- */

router.post(
  "/applications",
  upload.any(),
  applicationController.submitApplication
);

/* ---------------- ADMIN: GET ALL APPLICATIONS ---------------- */

router.get(
  "/applications",
  applicationController.getApplications
);

/* ---------------- ADMIN: UPDATE STATUS ---------------- */

router.put(
  "/applications/:id",
  applicationController.updateStatus
);

/* ---------------- STUDENT: GET HIS APPLICATIONS ---------------- */

router.get(
  "/student-applications",
  applicationController.getStudentApplications
);

module.exports = router;
const express = require("express");
const router = express.Router();

const applicationController = require("../controllers/applicationController");

router.post("/apply", applicationController.applyScholarship);

module.exports = router;
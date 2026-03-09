const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const applicationRoutes = require("./routes/applicationRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));

// ROUTES
app.use("/api", authRoutes);
app.use("/api", applicationRoutes);

app.get("/", (req, res) => {
  res.send("PMSSS Backend Running");
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
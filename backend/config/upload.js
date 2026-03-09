const multer = require("multer");

const storage = multer.diskStorage({

  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },

  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }

});

const upload = multer({

  storage,

  fileFilter: (req, file, cb) => {

    const allowed = [
      "image/png",
      "image/jpeg",
      "application/pdf"
    ];

    if (!allowed.includes(file.mimetype)) {
      return cb(new Error("Only JPG, PNG, PDF allowed"));
    }

    cb(null, true);

  }

});

module.exports = upload;
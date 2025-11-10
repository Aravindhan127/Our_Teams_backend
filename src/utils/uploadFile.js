const multer = require('multer');
const path = require('path');
const fs = require('fs');

const upload_file = (req, res, next, fieldName, uploadPath) => {
  return new Promise((resolve, reject) => {
    // Ensure folder exists
    fs.mkdirSync(uploadPath, { recursive: true });

    const storage = multer.diskStorage({
      destination: function (req, file, cb) {
        cb(null, uploadPath);
      },
      filename: function (req, file, cb) {
        const ext = path.extname(file.originalname);
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}${ext}`;
        cb(null, fileName);
      }
    });

    const upload = multer({ storage }).single(fieldName);

    upload(req, res, function (err) {
      if (err) return reject(err);
      if (!req.file) return resolve(null);
      resolve(req.file.filename);
    });
  });
};

module.exports = { upload_file };

const fs = require("node:fs");
const multer = require("multer");
const { resolve } = require("node:path");
const { v4 } = require("uuid");

const uploadPath = resolve(__dirname, "..", "..", "uploads");
fs.mkdirSync(uploadPath, { recursive: true });

module.exports = {
  storage: multer.diskStorage({
    destination: uploadPath,
    filename: (_request, file, callback) => {
      const uniqueName = v4().concat(`-${file.originalname}`);
      return callback(null, uniqueName);
    },
  }),
};

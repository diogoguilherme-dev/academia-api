const fs = require("node:fs");
const { resolve } = require("node:path");
const express = require("express");

const uploadPath = resolve(__dirname, "..", "..", "uploads");
fs.mkdirSync(uploadPath, { recursive: true });

const fileRouteConfig = express.static(uploadPath);

module.exports = fileRouteConfig;

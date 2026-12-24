
const express = require("express");
const { getBriefController } = require("../controllers/briefController");

const router = express.Router();

router.get("/", getBriefController);

module.exports = router;

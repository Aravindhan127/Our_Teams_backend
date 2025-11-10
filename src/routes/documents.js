
const express = require('express');
const router = express.Router();
const { AppDocument } = require('../models');

router.get("/privacy-policy", async (req, res) => {
    let document = await AppDocument.findOne({ where: { docsType: 'privacy' } });
    let data = document ? document.toJSON().description : "<p>No content available.</p>";

    res.render("pages/privacy-policy", { data });
});

router.get("/terms-conditions", async (req, res) => {
    let document = await AppDocument.findOne({ where: { docsType: 'terms' } });
    let data = document ? document.toJSON().description : "<p>No content available.</p>";

    res.render("pages/terms-conditions", { data });
});

router.get("/", async (req, res) => {
    res.render("pages/welcome");
});

module.exports = router;

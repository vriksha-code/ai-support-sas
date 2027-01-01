const express = require("express");

const router = express.Router();

const authMiddleware = require(
    "../middleware/authMiddleware"
);

const {
    searchKnowledge
} = require("../controllers/searchController");


router.post(
    "/",
    authMiddleware,
    searchKnowledge
);


module.exports = router;
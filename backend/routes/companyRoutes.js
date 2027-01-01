const express = require("express");

const router = express.Router();

const {
    createCompany,
    getCompanies,
    updateCompany,
    deleteCompany
} = require("../controllers/companyController");

const authMiddleware = require("../middleware/authMiddleware");

router.post("/", authMiddleware, createCompany);

router.get("/", authMiddleware, getCompanies);

router.put("/:id", authMiddleware, updateCompany);

router.delete("/:id", authMiddleware, deleteCompany);

module.exports = router;
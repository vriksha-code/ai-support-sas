const express = require("express");
const router = express.Router();

const {
    addKnowledge,
    getKnowledge,
    getSingleKnowledge,
    updateKnowledge,
    deleteKnowledge,
    uploadPDF,
    uploadCSV
} = require("../controllers/knowledgeBaseController");
const {

    uploadPDFFile,

    uploadCSVFile,

    validatePDF,

    validateCSV

} = require("../middleware/secureUpload");


const {

    uploadLimiter

} = require("../middleware/rateLimitMiddleware");

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const csvUpload = require("../middleware/csvUploadMiddleware");

router.post("/", authMiddleware, addKnowledge);

router.get("/chatbot/:chatbotId", authMiddleware, getKnowledge);

router.get("/:id", authMiddleware, getSingleKnowledge);

router.put("/:id", authMiddleware, updateKnowledge);

router.delete("/:id", authMiddleware, deleteKnowledge);

router.post(

    "/upload-pdf",

    authMiddleware,

    uploadLimiter,

    uploadPDFFile,

    validatePDF,

    uploadPDF

);

router.post(

    "/upload-csv",

    authMiddleware,

    uploadLimiter,

    uploadCSVFile,

    validateCSV,

    uploadCSV

);

module.exports = router;
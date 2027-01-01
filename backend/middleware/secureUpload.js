const multer = require("multer");

const path = require("path");

const { TextDecoder } = require("util");


const createUploader = (extension, maxSize, allowedTypes) => {

    const uploader = multer({

        storage: multer.memoryStorage(),

        limits: {

            fileSize: maxSize,

            files: 1,

            fields: 10,

            fieldSize: 16 * 1024,

            parts: 11

        },

        fileFilter: (req, file, callback) => {

            const ext = path.extname(
                file.originalname
            ).toLowerCase();

            if (

                ext !== extension ||

                !allowedTypes.includes(file.mimetype)

            ) {

                const error =
                    new Error(`Only ${extension} files are allowed`);

                error.status = 415;

                return callback(error);

            }

            callback(null, true);

        }

    });

    return uploader.single("file");

};


const uploadPDFFile = createUploader(

    ".pdf",

    5 * 1024 * 1024,

    [
        "application/pdf",
        "application/octet-stream"
    ]

);


const uploadCSVFile = createUploader(

    ".csv",

    2 * 1024 * 1024,

    [

        "text/csv",

        "text/plain",

        "application/csv",

        "application/vnd.ms-excel",

        "application/octet-stream"

    ]

);


const validatePDF = (req, res, next) => {

    if (!req.file?.buffer?.length) {

        return res.status(400).json({

            message: "PDF file required"

        });

    }

    const signature = req.file.buffer

        .subarray(0, 5)

        .toString("ascii");

    if (signature !== "%PDF-") {

        return res.status(415).json({

            message: "Invalid PDF content"

        });

    }

    next();

};


const validateCSV = (req, res, next) => {

    if (!req.file?.buffer?.length) {

        return res.status(400).json({

            message: "CSV file required"

        });

    }

    try {

        const text = new TextDecoder(

            "utf-8",

            {
                fatal: true
            }

        ).decode(req.file.buffer);

        if (

            !text.trim() ||

            text.startsWith("%PDF-") ||

            /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(text)

        ) {

            return res.status(415).json({

                message: "Invalid CSV content"

            });

        }

        next();

    } catch {

        return res.status(415).json({

            message: "CSV must contain valid UTF-8 text"

        });

    }

};


module.exports = {

    uploadPDFFile,

    uploadCSVFile,

    validatePDF,

    validateCSV

};
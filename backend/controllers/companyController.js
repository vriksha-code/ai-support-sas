const Company = require("../models/Company");
const mongoose = require("mongoose");
const Chatbot = require("../models/Chatbot");
const Agent = require("../models/Agent");
const { createCompanyCode } = require("../utils/companyCode");

const createCompany = async (req, res) => {
    try {
        const { name, description, website } = req.body;

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "Company name is required"
            });
        }

        let company;

        for (let attempt = 0; attempt < 5; attempt += 1) {
            try {
                company = await Company.create({
                    name,
                    companyCode: createCompanyCode(name),
                    description,
                    website,
                    owner: req.user.id
                });
                break;
            } catch (error) {
                if (
                    error.code !== 11000 ||
                    !error.keyPattern?.companyCode ||
                    attempt === 4
                ) {
                    throw error;
                }
            }
        }

        res.status(201).json({
            message: "Company created successfully",
            company
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};

const getCompanies = async (req, res) => {
    try {
        const companies = await Company.find({
            owner: req.user.id
        });

        res.status(200).json(companies);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
const updateCompany = async (req, res) => {
    try {
        const { name, description, website } = req.body;

        const company = await Company.findOneAndUpdate(
            {
                _id: req.params.id,
                owner: req.user.id
            },
            { name, description, website },
            { new: true, runValidators: true }
        );

        if (!company) {
            return res.status(404).json({
                message: "Company not found"
            });
        }

        res.status(200).json({
            message: "Company updated successfully",
            company
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating company"
        });
    }
};

const deleteCompany = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                message: "Invalid company ID"
            });

        }

        const company = await Company.findOne({

            _id: id,

            owner: req.user.id

        });

        if (!company) {

            return res.status(404).json({
                message: "Company not found or access denied"
            });

        }

        const chatbotExists = await Chatbot.exists({
            company: company._id
        });

        const agentExists = await Agent.exists({
            company: company._id
        });

        if (chatbotExists || agentExists) {

            return res.status(409).json({

                message:
                    "Company contains chatbots or agents and cannot be deleted."

            });

        }

        const deletedCompany =
            await Company.findOneAndDelete({

                _id: id,

                owner: req.user.id

            });

        if (!deletedCompany) {

            return res.status(404).json({
                message: "Company not found"
            });

        }

        return res.status(200).json({

            message: "Company deleted successfully"

        });

    } catch (error) {

        console.log("Delete company error:", error);

        return res.status(500).json({

            message: "Unable to delete company"

        });

    }

};


module.exports = {
    createCompany,
    getCompanies,
    updateCompany,
    deleteCompany
};
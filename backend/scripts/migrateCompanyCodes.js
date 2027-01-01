const path = require("path");

require("dotenv").config({
    path: path.join(__dirname, "../.env")
});

const mongoose = require("mongoose");
const Company = require("../models/Company");
const { createCompanyCode } = require("../utils/companyCode");

const normalizeCode = code =>
    typeof code === "string" ? code.trim().toUpperCase() : "";

const updateCompanyCode = async (company, companyCode) => {
    const filter = { _id: company._id };

    if (Object.hasOwn(company, "companyCode")) {
        filter.companyCode = company.companyCode;
    } else {
        filter.companyCode = { $exists: false };
    }

    const result = await Company.collection.updateOne(
        filter,
        { $set: { companyCode } }
    );

    if (result.matchedCount !== 1) {
        throw new Error(
            `Company ${company._id} changed during migration; rerun the migration`
        );
    }
};

const run = async () => {
    if (!process.env.MONGO_URI) {
        throw new Error("Missing environment variable: MONGO_URI");
    }

    await mongoose.connect(process.env.MONGO_URI);

    const companies = await Company.collection
        .find({}, {
            projection: {
                _id: 1,
                name: 1,
                companyCode: 1
            }
        })
        .sort({ _id: 1 })
        .toArray();

    const codeCounts = new Map();

    for (const company of companies) {
        const code = normalizeCode(company.companyCode);
        if (code) codeCounts.set(code, (codeCounts.get(code) || 0) + 1);
    }

    const reservedCodes = new Set(codeCounts.keys());
    const retainedCodes = new Set();
    let updatedCount = 0;

    for (const company of companies) {
        const currentCode = normalizeCode(company.companyCode);
        let nextCode = currentCode;

        if (!currentCode || retainedCodes.has(currentCode)) {
            for (let attempt = 0; attempt < 100; attempt += 1) {
                const candidate = createCompanyCode(company.name);
                if (!reservedCodes.has(candidate)) {
                    nextCode = candidate;
                    break;
                }
            }

            if (!nextCode || nextCode === currentCode) {
                throw new Error(
                    `Unable to allocate a unique code for company ${company._id}`
                );
            }
        }

        if (currentCode) retainedCodes.add(currentCode);
        reservedCodes.add(nextCode);

        if (company.companyCode !== nextCode) {
            await updateCompanyCode(company, nextCode);
            updatedCount += 1;
        }
    }

    await Company.collection.createIndex(
        { companyCode: 1 },
        {
            unique: true,
            partialFilterExpression: {
                companyCode: { $type: "string" }
            },
            name: "companyCode_unique"
        }
    );

    console.log(
        `Company code migration complete: ${updatedCount} company record(s) updated; unique index ensured.`
    );
};

run()
    .catch(error => {
        console.error("Company code migration failed:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });

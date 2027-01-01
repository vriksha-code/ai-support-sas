const mongoose = require("mongoose");

const companySchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    companyCode: {
        type: String,
        required: true,
        immutable: true,
        uppercase: true,
        trim: true
    },

    description: {
        type: String
    },

    website: {
        type: String
    },
    

    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }

}, { timestamps: true });
companySchema.index({
    owner: 1
});

companySchema.index(
    { companyCode: 1 },
    {
        unique: true,
        partialFilterExpression: {
            companyCode: { $type: "string" }
        },
        name: "companyCode_unique"
    }
);

module.exports = mongoose.model("Company", companySchema);
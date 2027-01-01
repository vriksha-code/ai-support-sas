const { randomBytes } = require("crypto");

const createCompanyCode = name => {
    const prefix = String(name || "COMPANY")
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 12) || "COMPANY";

    return `${prefix}-${randomBytes(3).toString("hex").toUpperCase()}`;
};

module.exports = { createCompanyCode };

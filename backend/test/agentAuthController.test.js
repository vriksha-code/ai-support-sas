const assert = require("node:assert/strict");
const { after, test } = require("node:test");

process.env.FRONTEND_ORIGINS ||= "http://localhost:5173";
process.env.PUBLIC_BASE_URL ||= "http://localhost:5001";

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Agent = require("../models/Agent");
const Company = require("../models/Company");
const { loginAgent } = require("../controllers/agentAuthController");
const { createCompany } = require("../controllers/companyController");
const { createCompanyCode } = require("../utils/companyCode");

const originalMethods = {
    findCompanyById: Company.findById,
    findCompanyByCode: Company.findOne,
    createCompany: Company.create,
    findAgent: Agent.findOne,
    comparePassword: bcrypt.compare,
    signToken: jwt.sign
};

const testCompany = {
    _id: "507f1f77bcf86cd799439011"
};
const testAgent = {
    _id: "507f1f77bcf86cd799439012",
    company: testCompany._id,
    name: "Test Agent",
    email: "agent@example.com",
    availability: "offline",
    activeChats: 0,
    maxChats: 3,
    tokenVersion: 0
};

const configureAuthMocks = () => {
    let companyQuery;
    let agentQuery;

    Company.findById = async id => id === testCompany._id
        ? testCompany
        : null;
    Company.findOne = async query => {
        companyQuery = query;
        return query.companyCode === "TECHSTORE-A1B2C3"
            ? testCompany
            : null;
    };
    Agent.findOne = query => {
        agentQuery = query;
        return {
            select: async () => testAgent
        };
    };
    bcrypt.compare = async () => true;
    jwt.sign = () => "agent-test-token";

    return {
        getCompanyQuery: () => companyQuery,
        getAgentQuery: () => agentQuery
    };
};

const executeLogin = async body => {
    const response = {
        statusCode: 200,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(data) {
            this.data = data;
            return this;
        }
    };
    await loginAgent({ body }, response);
    return response;
};

after(() => {
    Company.findById = originalMethods.findCompanyById;
    Company.findOne = originalMethods.findCompanyByCode;
    Company.create = originalMethods.createCompany;
    Agent.findOne = originalMethods.findAgent;
    bcrypt.compare = originalMethods.comparePassword;
    jwt.sign = originalMethods.signToken;
});

test("company codes are readable and have a six-character unique suffix", () => {
    const generated = new Set(
        Array.from({ length: 20 }, () => createCompanyCode("Tech Store"))
    );

    assert.equal(generated.size, 20);
    for (const code of generated) {
        assert.match(code, /^TECHSTORE-[A-F0-9]{6}$/);
    }
});

test("owner-created companies receive a generated company code", async () => {
    let createdCompany;
    Company.create = async data => {
        createdCompany = data;
        return data;
    };

    const response = {
        statusCode: 200,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(data) {
            this.data = data;
            return this;
        }
    };

    await createCompany({
        body: { name: "Tech Store", description: "", website: "" },
        user: { id: "owner-id" }
    }, response);

    assert.equal(response.statusCode, 201);
    assert.equal(createdCompany.owner, "owner-id");
    assert.match(createdCompany.companyCode, /^TECHSTORE-[A-F0-9]{6}$/);
});

test("agent can authenticate using the company code", async () => {
    const mocks = configureAuthMocks();
    const response = await executeLogin({
        companyCode: " techstore-a1b2c3 ",
        email: "AGENT@example.com",
        password: "valid-password"
    });

    assert.deepEqual(mocks.getCompanyQuery(), {
        companyCode: "TECHSTORE-A1B2C3"
    });
    assert.deepEqual(mocks.getAgentQuery(), {
        company: testCompany._id,
        email: "agent@example.com",
        isActive: true
    });
    assert.equal(response.statusCode, 200);
    assert.equal(response.data.token, "agent-test-token");
});

test("legacy companyId login links remain compatible", async () => {
    const mocks = configureAuthMocks();
    const response = await executeLogin({
        companyId: testCompany._id,
        email: "agent@example.com",
        password: "valid-password"
    });

    assert.equal(mocks.getCompanyQuery(), undefined);
    assert.equal(response.statusCode, 200);
    assert.equal(response.data.token, "agent-test-token");
});

test("invalid company identifiers receive a generic credentials response", async () => {
    configureAuthMocks();
    const response = await executeLogin({
        companyCode: "UNKNOWN-CODE",
        email: "agent@example.com",
        password: "valid-password"
    });

    assert.equal(response.statusCode, 401);
    assert.deepEqual(response.data, { message: "Invalid credentials" });
});

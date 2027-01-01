const mongoose = require("mongoose");

const User = require("../models/Users");

const Agent = require("../models/Agent");


const assertCurrentSession = async (decoded, role) => {

    if (!["owner", "agent"].includes(role)) {

        throw new Error("Invalid session role");

    }

    if (

        !decoded ||

        decoded.sessionRole !== role ||

        !Number.isInteger(decoded.tokenVersion) ||

        !Number.isInteger(decoded.exp) ||

        decoded.exp * 1000 <= Date.now()

    ) {

        throw new Error("Invalid or expired session");

    }

    const isAgent = role === "agent";

    const Model = isAgent ? Agent : User;

    const id = isAgent
        ? decoded.agentId || decoded.id
        : decoded.id;

    if (!mongoose.isValidObjectId(id)) {

        throw new Error("Invalid account ID");

    }

    const filter = isAgent

        ? { _id: id, isActive: true }

        : { _id: id };


    const account = await Model.findOne(filter)

        .select("tokenVersion")

        .lean();


    if (

        !account ||

        (account.tokenVersion ?? 0) !== decoded.tokenVersion

    ) {

        throw new Error("Session revoked. Please log in again");

    }

    return {

        id: String(account._id),

        role,

        version: decoded.tokenVersion,

        expiresAt: decoded.exp * 1000

    };

};


module.exports = {
    assertCurrentSession
};
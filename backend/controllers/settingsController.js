const User = require("../models/Users");
const Agent = require("../models/Agent");

const createSettingsService = require(
    "../services/profileSettingsService"
);

const ownerSettings = createSettingsService(User, false);

const agentSettings = createSettingsService(Agent, true);

module.exports = {
    ownerSettings,
    agentSettings
};
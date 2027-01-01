const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const {

    revokeAccountSockets

} = require("../utils/socketSession");

const createSettingsService = (Model, isAgent = false) => {

    const accountKey = isAgent ? "agent" : "user";

    const fail = (status, message) => {
        const error = new Error(message);
        error.status = status;
        throw error;
    };

    // Identify the logged-in account
    const getFilter = (req) => {

        const account = isAgent ? req.agent : req.user;

        const id = account?._id || account?.id;

        if (!mongoose.isValidObjectId(id)) {
            fail(401, "Authentication required");
        }

        return isAgent
            ? { _id: id, isActive: true }
            : { _id: id };
    };

    // Never return the password to the frontend
    const formatProfile = (account) => {

        const profile = {
            _id: account._id,
            id: account._id,
            name: account.name,
            email: account.email
        };

        if (!isAgent) {

            profile.preferences = {
                timezone:
                    account.preferences?.timezone || "Asia/Kolkata",

                emailNotifications:
                    account.preferences?.emailNotifications ?? true
            };

        }

        return profile;
    };

    const handleError = (res, error) => {

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        if (error.status) {
            return res.status(error.status).json({
                message: error.message
            });
        }

        console.error("Settings error:", error.name);

        return res.status(500).json({
            message: "Unable to process settings request"
        });
    };

    // GET PROFILE
    const getProfile = async (req, res) => {

        try {

            const account = await Model.findOne(
                getFilter(req)
            ).select("name email preferences");

            if (!account) {
                fail(404, "Account not found");
            }

            return res.status(200).json({
                [accountKey]: formatProfile(account)
            });

        } catch (error) {
            return handleError(res, error);
        }
    };

    // UPDATE NAME AND EMAIL
    const updateProfile = async (req, res) => {

        try {

            const {
                name,
                email,
                currentPassword
            } = req.body || {};

            if (
                typeof name !== "string" ||
                name.trim().length < 2 ||
                name.trim().length > 100
            ) {
                fail(400, "Enter a valid name");
            }

            if (
                typeof email !== "string" ||
                email.trim().length > 254 ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
            ) {
                fail(400, "Enter a valid email address");
            }

            const filter = getFilter(req);

            const account = await Model.findOne(
                filter
            ).select("+password");

            if (!account) {
                fail(404, "Account not found");
            }

            const newEmail = email.trim().toLowerCase();

            const updateFilter = {
                ...filter,
                email: account.email
            };

            // Changing email requires password verification
            if (newEmail !== account.email) {

                if (
                    typeof currentPassword !== "string" ||
                    !currentPassword
                ) {
                    fail(400, "Current password is required");
                }

                const isMatch = await bcrypt.compare(
                    currentPassword,
                    account.password
                );

                if (!isMatch) {
                    fail(400, "Current password is incorrect");
                }

                // Check uniqueness
                const duplicateFilter = {
                    email: newEmail,
                    _id: { $ne: account._id }
                };

                if (isAgent) {
                    duplicateFilter.company = account.company;
                }

                const existingAccount =
                    await Model.exists(duplicateFilter);

                if (existingAccount) {
                    fail(409, "Email already exists");
                }

                updateFilter.password = account.password;
            }

            const updatedAccount =
                await Model.findOneAndUpdate(

                    updateFilter,

                    {
                        $set: {
                            name: name.trim(),
                            email: newEmail
                        }
                    },

                    {
                        new: true,
                        runValidators: true
                    }

                ).select("name email preferences");

            if (!updatedAccount) {
                fail(409, "Account changed. Please try again");
            }

            return res.status(200).json({

                message: "Profile updated successfully",

                [accountKey]: formatProfile(updatedAccount)

            });

        } catch (error) {
            return handleError(res, error);
        }
    };

    // CHANGE PASSWORD
    const changePassword = async (req, res) => {

        try {

            const {
                currentPassword,
                newPassword,
                confirmPassword
            } = req.body || {};

            if (
                typeof currentPassword !== "string" ||
                !currentPassword ||
                typeof newPassword !== "string"
            ) {
                fail(400, "Current and new passwords are required");
            }

            if (newPassword.length < 15) {
                fail(400, "New password must have at least 15 characters");
            }

            if (Buffer.byteLength(newPassword, "utf8") > 72) {
                fail(400, "New password cannot exceed 72 bytes");
            }

            if (newPassword !== confirmPassword) {
                fail(400, "Passwords do not match");
            }

            const filter = getFilter(req);

            const account = await Model.findOne(
                filter
            ).select("+password");

            if (!account) {
                fail(404, "Account not found");
            }

            const isMatch = await bcrypt.compare(
                currentPassword,
                account.password
            );

            if (!isMatch) {
                fail(400, "Current password is incorrect");
            }

            const samePassword = await bcrypt.compare(
                newPassword,
                account.password
            );

            if (samePassword) {
                fail(400, "Choose a different password");
            }

            const hashedPassword = await bcrypt.hash(
                newPassword,
                12
            );

            const result = await Model.updateOne(

                {
                    ...filter,
                    password: account.password
                },

               {

    $set: {

        password: hashedPassword

    },

    $inc: {

        tokenVersion: 1

    }

}

            );

            if (result.matchedCount !== 1) {
                fail(409, "Account changed. Please try again");
            }
            revokeAccountSockets(

    isAgent ? "agent" : "owner",

    account._id

);

            return res.status(200).json({
                message: "Password changed successfully"
            });

        } catch (error) {
            return handleError(res, error);
        }
    };

    // UPDATE OWNER PREFERENCES
    const updatePreferences = async (req, res) => {

        try {

            if (isAgent) {
                fail(403, "Owner access required");
            }

            const {
                timezone,
                emailNotifications
            } = req.body || {};

            if (
                typeof timezone !== "string" ||
                typeof emailNotifications !== "boolean"
            ) {
                fail(400, "Invalid preferences");
            }

            try {

                new Intl.DateTimeFormat("en", {
                    timeZone: timezone
                });

            } catch {
                fail(400, "Invalid timezone");
            }

            const account = await Model.findOneAndUpdate(

                getFilter(req),

                {
                    $set: {
                        "preferences.timezone": timezone,
                        "preferences.emailNotifications":
                            emailNotifications
                    }
                },

                {
                    new: true,
                    runValidators: true
                }

            ).select("name email preferences");

            if (!account) {
                fail(404, "Account not found");
            }

            return res.status(200).json({

                message: "Preferences updated successfully",

                user: formatProfile(account)

            });

        } catch (error) {
            return handleError(res, error);
        }
    };

    return {
        getProfile,
        updateProfile,
        changePassword,
        updatePreferences
    };
};

module.exports = createSettingsService;
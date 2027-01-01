const helmet = require("helmet");

const isProduction =
    process.env.NODE_ENV === "production";


const standardHeaders = helmet({

    strictTransportSecurity:
        isProduction ? undefined : false,

    contentSecurityPolicy: {

        directives: {

            upgradeInsecureRequests:
                isProduction ? [] : null

        }

    }

});


const widgetScriptHeaders = helmet({

    strictTransportSecurity:
        isProduction ? undefined : false,

    crossOriginResourcePolicy: {
        policy: "cross-origin"
    }

});


const widgetFrameHeaders = helmet({

    strictTransportSecurity:
        isProduction ? undefined : false,

    crossOriginResourcePolicy: {
        policy: "cross-origin"
    },

    // The existing widget domain middleware
    // must supply the frame-ancestors policy.

    xFrameOptions: false,

    contentSecurityPolicy: false

});


const securityHeaders = (req, res, next) => {

    if (req.path === "/widget.js") {

        return widgetScriptHeaders(req, res, next);

    }

    if (req.path === "/chat.html") {

        return widgetFrameHeaders(req, res, next);

    }

    return standardHeaders(req, res, next);

};

module.exports = securityHeaders;
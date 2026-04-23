const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
    try {
        const token = req.header("Authorization");

        if (!token) {
            return res.status(401).json({ message: "No token, unauthorized" });
        }

        // remove "Bearer " if present
        const actualToken = token.startsWith("Bearer ")
            ? token.slice(7)
            : token;

        const decoded = jwt.verify(
            actualToken,
            process.env.JWT_SECRET || "secret123"
        );

        req.user = decoded; // contains user id
        next();

    } catch (error) {
        return res.status(401).json({ message: "Token is not valid" });
    }
};

module.exports = authMiddleware;
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { prisma } from "../lib/db.js";
import { STAFF_ROLES, isStaff, normalizeRole } from "../lib/roles.js";

dotenv.config({ path: "../.env" });

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;
const ACCESS_TOKEN_EXPIRES_IN = process.env.ACCESS_TOKEN_EXPIRES_IN;
const REFRESH_TOKEN_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN;

// House rule: a resident is signed in for five minutes and must then sign in
// again. They get no refresh token, so nothing can extend this. The app uses
// the same limit (RESIDENT_SESSION_MS in client/contexts/auth-context.tsx).
const RESIDENT_SESSION = "5m";

export const generateAccessToken = async (req, res, next) => {
  try {
    const { userId } = res.locals;

    if (!userId) {
      return res.status(404).json({
        message: "User not found in request",
      });
    }

    // Retrieve user's role from res.locals or the database
    let role = null;
    if (res.locals.user) {
      role = res.locals.user.userRole;
    } else {
      const user = await prisma.user.findUnique({
        where: { id: parseInt(userId) },
        select: { userRole: true }
      });
      if (user) {
        role = user.userRole;
      }
    }

    // create jwt
    const accessToken = jwt.sign({ userId, role: normalizeRole(role) }, ACCESS_TOKEN_SECRET, {
      expiresIn: isStaff(role) ? ACCESS_TOKEN_EXPIRES_IN : RESIDENT_SESSION,
    });

    res.locals.accessToken = accessToken;
    next();
  } catch (e) {
    console.error(e.message);
    return res.status(400).json({
      message: "An error has occurred in generating an access token",
    });
  }
};

export const generateRefreshToken = async (req, res, next) => {
  try {
    const { userId } = res.locals;

    if (!userId) {
      return res.status(404).json({
        message: "User not found in request",
      });
    }

    // Only staff can renew their sign-in
    if (!isStaff(res.locals.user?.userRole)) return next();

    const refreshToken = jwt.sign({ userId }, REFRESH_TOKEN_SECRET, {
      expiresIn: REFRESH_TOKEN_EXPIRES_IN,
    });

    res.locals.refreshToken = refreshToken;
    next();
  } catch (e) {
    console.error(e.message);
    return res.status(400).json({
      message: "An error has occurred while generating a refresh token ",
    });
  }
};

export const verifyAccessToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(403).json({ message: "Access token missing" });
    }

    const accessToken = authHeader.split(" ")[1];

    const accessTokenPayload = jwt.verify(accessToken, ACCESS_TOKEN_SECRET);
    
    // Support casing variations of the payload properties
    const userId = accessTokenPayload.userId || accessTokenPayload.User_ID;
    const role = normalizeRole(accessTokenPayload.role || accessTokenPayload.userRole);

    res.locals.userId = userId;
    res.locals.User_ID = userId;

    req.user = {
      userId,
      role
    };

    next();
  } catch (e) {
    if (e.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Access token expired",
      });
    }

    if (e.name === "JsonWebTokenError") {
      return res.status(403).json({
        message: "Invalid access token",
      });
    }

    console.error(e.message);
    return res.status(400).json({
      message: "An error has occurred while verifying access token",
    });
  }
};

// Must run after verifyAccessToken (reads req.user.role)
export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: "Insufficient permissions" });
  }
  next();
};

/** Any signed-in member of staff */
export const staffOnly = [verifyAccessToken, requireRole(...STAFF_ROLES)];

/** Admins only (staff accounts) */
export const adminOnly = [verifyAccessToken, requireRole("admin")];

/** The signed-in user whose id is in the URL, or any staff */
export const selfOrStaff = (param) => [
  verifyAccessToken,
  (req, res, next) => {
    if (!isStaff(req.user.role) && Number(req.params[param]) !== Number(req.user.userId)) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    next();
  },
];

/**
 * For routes that show less to visitors. With no token the request continues
 * without req.user; a bad or expired token is still refused, so the app knows
 * to renew it.
 */
export const optionalAccessToken = (req, res, next) =>
  req.headers.authorization ? verifyAccessToken(req, res, next) : next();

export const verifyRefreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body ?? {};

    if (!refreshToken) {
      return res.status(403).json({ message: "Refresh token missing" });
    }

    const refreshTokenPayload = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET);
    
    // Support casing variations of the payload properties
    const userId = refreshTokenPayload.userId || refreshTokenPayload.User_ID;

    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) },
      select: { userRole: true },
    });
    if (!isStaff(user?.userRole)) {
      return res.status(403).json({ message: "This sign-in cannot be renewed" });
    }

    res.locals.userId = userId;
    res.locals.User_ID = userId;

    next();
  } catch (e) {
    console.error(e.message);

    if (e.name === "TokenExpiredError") {
      return res.status(403).json({ message: "Refresh token expired" });
    }

    if (e.name === "JsonWebTokenError") {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    return res.status(400).json({ message: "An unknown error occurred" });
  }
};

export const handleAccessToken = async (req, res) => {
  try {
    const { accessToken } = res.locals;

    if (!accessToken) {
      return res.status(404).json({
        message: "missing access token",
      });
    }

    res.status(200).json({
      message: "New access token generated",
      accessToken: accessToken,
    });
  } catch (e) {
    console.error(e.message);
    return res.status(400).json({
      message: "An error has occurred while handling access token",
    });
  }
};


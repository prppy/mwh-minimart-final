/*
checkUserExists removed temporarily until i figure out a better way to approach it :<

*/

import { Router } from "express";
const router = Router();
import * as authenticationController from "../controllers/authenticationController.js";
import * as argonMiddleware from "../middlewares/argonMiddleware.js";
import * as jwtMiddleware from "../middlewares/jwtMiddleware.js";

// register resident (staff only)
router.post("/register/resident",
    jwtMiddleware.staffOnly,
    // authenticationController.checkUserExists,
    argonMiddleware.generateHashedPassword,
    authenticationController.createResident,
    authenticationController.sendRegistered
);

// register officer (admin only)
router.post("/register/officer",
    jwtMiddleware.adminOnly,
    // authenticationController.checkUserExists,
    argonMiddleware.generateHashedPassword,
    authenticationController.createStaff("officer"),
    authenticationController.sendRegistered
);

// register admin (admin only)
router.post("/register/admin",
    jwtMiddleware.adminOnly,
    argonMiddleware.generateHashedPassword,
    authenticationController.createStaff("admin"),
    authenticationController.sendRegistered
);

// login resident
router.post("/login/resident", 
    authenticationController.validateResidentCredentials, 
    argonMiddleware.verifyHashedPassword, 
    jwtMiddleware.generateAccessToken, 
    jwtMiddleware.generateRefreshToken, 
    authenticationController.sendAuthResponse
);

// login officer
router.post("/login/officer", 
    authenticationController.validateOfficerCredentials, 
    argonMiddleware.verifyHashedPassword, 
    jwtMiddleware.generateAccessToken, 
    jwtMiddleware.generateRefreshToken, 
    authenticationController.sendAuthResponse
);

// generate new access token
router.post("/refresh", 
    jwtMiddleware.verifyRefreshToken, 
    jwtMiddleware.generateAccessToken, 
    jwtMiddleware.handleAccessToken
);

export default router;
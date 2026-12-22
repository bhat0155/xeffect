import { Router } from "express";
import passport from "passport";
import jwt from "jsonwebtoken";

const router = Router();

type SameSite = "lax" | "none";

// SameSite=None is only needed when the frontend and backend are on different sites.
// Set COOKIE_SAMESITE=lax when both are served from the same site (e.g. behind one ingress) to reduce CSRF risk.
// Unknown values are ignored so a typo cannot break login or logout.
function getCookieSameSite(): SameSite {
    const configured = process.env.COOKIE_SAMESITE?.trim().toLowerCase();
    if (configured === "lax" || configured === "none") {
        return configured;
    }
    return process.env.NODE_ENV === "production" ? "none" : "lax";
}

router.get("/google", passport.authenticate("google", {scope:["profile","email"], session: false}))

router.get("/google/callback", passport.authenticate("google", {failureRedirect: "/", session: false}), (req,res)=>{
    //passport puts user info in req.user
    const user = req.user as {userId: string};

    const jwtSecret = process.env.JWT_SECRET;
    if(!jwtSecret){
        return res.status(500).json({code: "SERVER_MISCONFIG", message:"JWT_SECRET not configured"})
    }

    const token = jwt.sign({userId: user.userId}, jwtSecret, {expiresIn: "7d"});

    const isProd = process.env.NODE_ENV === "production";
    const sameSite = getCookieSameSite();

    // send the code as cookie
    res.cookie("xeffect_token", token, {
        httpOnly: true,
        sameSite,
        // SameSite=None cookies are only accepted by browsers when Secure is set
        secure: isProd || sameSite === "none",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: "/"
    });

    // redirect to frontend app
    const frontendOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:3000";
    const redirectTo = process.env.FRONTEND_APP_REDIRECT || `${frontendOrigin}/app`;
    res.redirect(redirectTo)
})

// logout, clears the auth cookie so subsequent requests give 401
router.post("/logout", (req, res)=>{
    const isProd = process.env.NODE_ENV === "production";
    const sameSite = getCookieSameSite();
    res.clearCookie("xeffect_token", {
        httpOnly: true,
        sameSite,
        secure: isProd || sameSite === "none",
        path: "/"
    })

    return res.status(200).json({loggedOut: true})
})

export default router;

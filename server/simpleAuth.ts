import { Express, RequestHandler } from "express";
import session from "express-session";
import MemoryStore from "memorystore";
import { storage } from "./storage";

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const MemStore = MemoryStore(session);
  const sessionStore = new MemStore({
    checkPeriod: sessionTtl,
  });
  
  return session({
    secret: process.env.SESSION_SECRET || "fallback-secret-for-development",
    store: sessionStore,
    resave: true,
    saveUninitialized: true,
    cookie: {
      httpOnly: true,
      secure: false, // Set to false for development
      maxAge: sessionTtl,
    },
  });
}

export async function setupSimpleAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());

  // Login route - creates a test user session
  app.get("/api/login", async (req, res) => {
    try {
      console.log("Creating test user session...");
      
      // Create a test user
      const testUser = await storage.upsertUser({
        id: "test-user-123",
        email: "test@example.com",
        firstName: "Test",
        lastName: "User",
        profileImageUrl: "https://via.placeholder.com/150",
      });

      // Set up session
      (req.session as any).user = {
        id: testUser.id,
        email: testUser.email,
        firstName: testUser.firstName,
        lastName: testUser.lastName,
        profileImageUrl: testUser.profileImageUrl,
      };

      // Force session save before redirect
      req.session.save((err) => {
        if (err) {
          console.error("Session save error:", err);
          return res.status(500).json({ error: "Session error" });
        }
        console.log("Test user session created and saved:", testUser.id);
        res.redirect("/");
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  // Logout route
  app.get("/api/logout", (req, res) => {
    req.session.destroy(() => {
      res.redirect("/");
    });
  });
}

export const isAuthenticated: RequestHandler = (req, res, next) => {
  const user = (req.session as any)?.user;
  
  console.log("Session check:", {
    sessionId: req.sessionID,
    hasSession: !!req.session,
    hasUser: !!user,
    user: user ? { id: user.id, email: user.email } : null
  });
  
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  
  (req as any).user = user;
  next();
};
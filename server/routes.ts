import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertPostSchema,
  insertCommentSchema,
  insertEventSchema,
  insertEventRsvpSchema,
  insertPrayerRequestSchema,
  insertPrayerSchema,
  insertMessageSchema,
  insertMentorSchema,
  insertStarSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Create a default demo user for the app
  const defaultUserId = "demo-user-123";
  
  // Auth routes (simplified for demo)
  app.get('/api/auth/user', async (req: any, res) => {
    try {
      // Always return the demo user
      let user = await storage.getUser(defaultUserId);
      
      // Create demo user if doesn't exist
      if (!user) {
        user = await storage.upsertUser({
          id: defaultUserId,
          email: "demo@faithfusion.com",
          firstName: "Demo",
          lastName: "User",
          profileImageUrl: "https://via.placeholder.com/150",
        });
      }
      
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Post routes
  app.post('/api/posts', async (req: any, res) => {
    try {
      const validatedData = insertPostSchema.parse(req.body);
      
      const post = await storage.createPost({
        ...validatedData,
        authorId: defaultUserId,
      });
      
      // Award points for creating a post
      await storage.updateUserPoints(defaultUserId, 10);
      
      res.json(post);
    } catch (error) {
      console.error("Error creating post:", error);
      res.status(500).json({ message: "Failed to create post" });
    }
  });

  app.get('/api/posts', async (req: any, res) => {
    try {
      const limit = parseInt(req.query.limit) || 20;
      const offset = parseInt(req.query.offset) || 0;
      
      const posts = await storage.getPosts(limit, offset);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching posts:", error);
      res.status(500).json({ message: "Failed to fetch posts" });
    }
  });

  app.post('/api/posts/:id/like', async (req: any, res) => {
    try {
      const postId = req.params.id;
      await storage.likePost(postId, defaultUserId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error liking post:", error);
      res.status(500).json({ message: "Failed to like post" });
    }
  });

  app.post('/api/posts/:id/pray', async (req: any, res) => {
    try {
      const postId = req.params.id;
      await storage.prayForPost(postId, defaultUserId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error praying for post:", error);
      res.status(500).json({ message: "Failed to pray for post" });
    }
  });

  // Comment routes
  app.post('/api/comments', async (req: any, res) => {
    try {
      const validatedData = insertCommentSchema.parse(req.body);
      
      const comment = await storage.createComment({
        ...validatedData,
        authorId: defaultUserId,
      });
      
      res.json(comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  app.get('/api/posts/:postId/comments', async (req: any, res) => {
    try {
      const postId = req.params.postId;
      const comments = await storage.getCommentsByPost(postId);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  // Event routes
  app.post('/api/events', async (req: any, res) => {
    try {
      const validatedData = insertEventSchema.parse(req.body);
      
      const event = await storage.createEvent({
        ...validatedData,
        organizerId: defaultUserId,
      });
      
      res.json(event);
    } catch (error) {
      console.error("Error creating event:", error);
      res.status(500).json({ message: "Failed to create event" });
    }
  });

  app.get('/api/events', async (req: any, res) => {
    try {
      const limit = parseInt(req.query.limit) || 20;
      const events = await storage.getEvents(limit);
      res.json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.post('/api/events/:id/rsvp', async (req: any, res) => {
    try {
      const eventId = req.params.id;
      const validatedData = insertEventRsvpSchema.parse(req.body);
      
      await storage.rsvpEvent({
        ...validatedData,
        eventId,
        userId: defaultUserId,
      });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error RSVPing to event:", error);
      res.status(500).json({ message: "Failed to RSVP" });
    }
  });

  // Prayer request routes
  app.post('/api/prayer-requests', async (req: any, res) => {
    try {
      const validatedData = insertPrayerRequestSchema.parse(req.body);
      
      const request = await storage.createPrayerRequest({
        ...validatedData,
        requesterId: defaultUserId,
      });
      
      res.json(request);
    } catch (error) {
      console.error("Error creating prayer request:", error);
      res.status(500).json({ message: "Failed to create prayer request" });
    }
  });

  app.get('/api/prayer-requests', async (req: any, res) => {
    try {
      const limit = parseInt(req.query.limit) || 20;
      const requests = await storage.getPrayerRequests(limit);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching prayer requests:", error);
      res.status(500).json({ message: "Failed to fetch prayer requests" });
    }
  });

  app.post('/api/prayer-requests/:id/pray', async (req: any, res) => {
    try {
      const prayerRequestId = req.params.id;
      const validatedData = insertPrayerSchema.parse(req.body);
      
      await storage.prayForRequest({
        ...validatedData,
        prayerRequestId,
        prayerId: defaultUserId,
      });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error praying for request:", error);
      res.status(500).json({ message: "Failed to pray for request" });
    }
  });

  // Message routes
  app.post('/api/messages', async (req: any, res) => {
    try {
      const validatedData = insertMessageSchema.parse(req.body);
      
      const message = await storage.createMessage({
        ...validatedData,
        senderId: defaultUserId,
      });
      
      res.json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  app.get('/api/conversations/:userId', async (req: any, res) => {
    try {
      const otherUserId = req.params.userId;
      const messages = await storage.getConversation(defaultUserId, otherUserId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ message: "Failed to fetch conversation" });
    }
  });

  // Mentor routes
  app.post('/api/mentors', async (req: any, res) => {
    try {
      const validatedData = insertMentorSchema.parse(req.body);
      
      const mentor = await storage.createMentor({
        ...validatedData,
        userId: defaultUserId,
      });
      
      res.json(mentor);
    } catch (error) {
      console.error("Error creating mentor:", error);
      res.status(500).json({ message: "Failed to create mentor" });
    }
  });

  app.get('/api/mentors', async (req: any, res) => {
    try {
      const mentors = await storage.getMentors();
      res.json(mentors);
    } catch (error) {
      console.error("Error fetching mentors:", error);
      res.status(500).json({ message: "Failed to fetch mentors" });
    }
  });

  // Star routes
  app.post('/api/stars', async (req: any, res) => {
    try {
      const validatedData = insertStarSchema.parse(req.body);
      
      await storage.giveStar({
        ...validatedData,
        giverId: defaultUserId,
      });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error giving star:", error);
      res.status(500).json({ message: "Failed to give star" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import passport from 'passport';
import { storage } from './storage';
import {
  insertUserSchema,
  insertPostSchema,
  insertCommentSchema,
  insertEventSchema,
  insertEventRsvpSchema,
  insertMessageSchema,
  insertPostLikeSchema,
  insertPostPrayerSchema,
  SelectUser,
} from '../shared/schema';

const router = Router();

// Extend Express Request interface to include authenticated user
declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

// Authentication wrapper with type safety
type AuthedRequest = Request & { user: Express.User };

const authed = (handler: (req: AuthedRequest, res: Response, next: NextFunction) => Promise<void> | void): any => 
  (req: Request, res: Response, next: NextFunction) => {
    // DEV MODE: Skip authentication if SKIP_AUTH is set
    if (process.env.SKIP_AUTH === 'true') {
      // Create a mock dev user
      const mockUser: Express.User = {
        id: 'dev-user-id',
        email: 'dev@faithfusion.app',
        username: 'devuser',
        passwordHash: 'not-used',
        firstName: 'Dev',
        lastName: 'User',
        bio: null,
        avatar: null,
        teamType: null,
        points: 0,
        badges: [],
        isVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      req.user = mockUser;
      Promise.resolve(handler(req as AuthedRequest, res, next)).catch(next);
      return;
    }
    
    // Normal authentication check
    if (!req.isAuthenticated() || !req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    Promise.resolve(handler(req as AuthedRequest, res, next)).catch(next);
  };

const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<void> | void): any => 
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

// Auth routes
router.post('/api/auth/register', asyncHandler(async (req: Request, res: Response) => {
  try {
    const userData = insertUserSchema.parse(req.body);
    
    // Check if user already exists
    const existingUser = await storage.getUserByEmail(userData.email);
    if (existingUser) {
      res.status(400).json({ error: 'User already exists' });
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.passwordHash, 10);
    
    // Create user
    const newUser = await storage.createUser({
      ...userData,
      passwordHash: hashedPassword,
    });

    // Remove password from response
    const { passwordHash, ...userWithoutPassword } = newUser;
    res.status(201).json(userWithoutPassword);
  } catch (error) {
    console.error('Registration error:', error);
    res.status(400).json({ error: 'Registration failed' });
  }
}));

router.post('/api/auth/login', passport.authenticate('local'), (req: Request, res: Response) => {
  if (req.user) {
    const { passwordHash, ...userWithoutPassword } = req.user;
    res.json(userWithoutPassword);
  } else {
    res.status(401).json({ error: 'Authentication failed' });
  }
});

router.post('/api/auth/logout', (req: Request, res: Response) => {
  req.logout(() => {
    res.json({ message: 'Logged out successfully' });
  });
});

router.get('/api/auth/me', authed(async (req: AuthedRequest, res: Response) => {
  const { passwordHash, ...userWithoutPassword } = req.user;
  res.json(userWithoutPassword);
}));

// User routes
router.get('/api/users/:id', authed(async (req: AuthedRequest, res: Response) => {
  try {
    const user = await storage.getUserById(req.params.id);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    const { passwordHash, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
}));

router.patch('/api/users/:id', authed(async (req: AuthedRequest, res: Response) => {
  try {
    if (req.user.id !== req.params.id) {
      res.status(403).json({ error: 'Unauthorized' });
      return;
    }
    
    const updateData = insertUserSchema.partial().parse(req.body);
    const updatedUser = await storage.updateUser(req.params.id, updateData);
    const { passwordHash, ...userWithoutPassword } = updatedUser;
    res.json(userWithoutPassword);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update user' });
  }
}));

// Post routes
router.get('/api/posts', authed(async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;
    const type = req.query.type as string;
    
    let posts;
    if (type) {
      posts = await storage.getPostsByType(type, limit, offset);
    } else {
      posts = await storage.getPosts(limit, offset);
    }
    
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
}));

router.get('/api/posts/:id', authed(async (req, res) => {
  try {
    const post = await storage.getPostById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch post' });
  }
}));

router.post('/api/posts', authed(async (req, res) => {
  try {
    const postData = insertPostSchema.parse({
      ...req.body,
      authorId: req.user.id,
    });
    
    const newPost = await storage.createPost(postData);
    res.status(201).json(newPost);
  } catch (error) {
    res.status(400).json({ error: 'Failed to create post' });
  }
}));

router.patch('/api/posts/:id', authed(async (req, res) => {
  try {
    const post = await storage.getPostById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    if (post.authorId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    const updateData = insertPostSchema.partial().parse(req.body);
    const updatedPost = await storage.updatePost(req.params.id, updateData);
    res.json(updatedPost);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update post' });
  }
}));

router.delete('/api/posts/:id', authed(async (req, res) => {
  try {
    const post = await storage.getPostById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    if (post.authorId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    await storage.deletePost(req.params.id);
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete post' });
  }
}));

// Comment routes
router.get('/api/posts/:id/comments', authed(async (req, res) => {
  try {
    const comments = await storage.getCommentsByPost(req.params.id);
    res.json(comments);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
}));

router.post('/api/posts/:id/comments', authed(async (req, res) => {
  try {
    const commentData = insertCommentSchema.parse({
      ...req.body,
      postId: req.params.id,
      authorId: req.user.id,
    });
    
    const newComment = await storage.createComment(commentData);
    res.status(201).json(newComment);
  } catch (error) {
    res.status(400).json({ error: 'Failed to create comment' });
  }
}));

// Event routes
router.get('/api/events', authed(async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;
    const events = await storage.getEvents(limit, offset);
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch events' });
  }
}));

router.get('/api/events/:id', authed(async (req, res) => {
  try {
    const event = await storage.getEventById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch event' });
  }
}));

router.post('/api/events', authed(async (req, res) => {
  try {
    const eventData = insertEventSchema.parse({
      ...req.body,
      organizerId: req.user.id,
    });
    
    const newEvent = await storage.createEvent(eventData);
    res.status(201).json(newEvent);
  } catch (error) {
    res.status(400).json({ error: 'Failed to create event' });
  }
}));

router.patch('/api/events/:id', authed(async (req, res) => {
  try {
    const event = await storage.getEventById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    if (event.organizerId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    const updateData = insertEventSchema.partial().parse(req.body);
    const updatedEvent = await storage.updateEvent(req.params.id, updateData);
    res.json(updatedEvent);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update event' });
  }
}));

// Event RSVP routes
router.get('/api/events/:id/rsvps', authed(async (req, res) => {
  try {
    const rsvps = await storage.getEventRsvps(req.params.id);
    res.json(rsvps);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch RSVPs' });
  }
}));

router.post('/api/events/:id/rsvps', authed(async (req, res) => {
  try {
    const rsvpData = insertEventRsvpSchema.parse({
      ...req.body,
      eventId: req.params.id,
      userId: req.user.id,
    });
    
    // Check if user already has an RSVP
    const existingRsvp = await storage.getUserEventRsvp(req.params.id, req.user.id);
    if (existingRsvp) {
      const updatedRsvp = await storage.updateEventRsvp(existingRsvp.id, { status: rsvpData.status });
      return res.json(updatedRsvp);
    }
    
    const newRsvp = await storage.createEventRsvp(rsvpData);
    res.status(201).json(newRsvp);
  } catch (error) {
    res.status(400).json({ error: 'Failed to create RSVP' });
  }
}));

// Post like routes
router.post('/api/posts/:id/like', authed(async (req, res) => {
  try {
    const likeData = insertPostLikeSchema.parse({
      postId: req.params.id,
      userId: req.user.id,
    });
    
    const newLike = await storage.createPostLike(likeData);
    res.status(201).json(newLike);
  } catch (error) {
    res.status(400).json({ error: 'Failed to like post' });
  }
}));

router.delete('/api/posts/:id/like', authed(async (req, res) => {
  try {
    await storage.deletePostLike(req.params.id, req.user.id);
    res.json({ message: 'Like removed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove like' });
  }
}));

// Post prayer routes
router.post('/api/posts/:id/pray', authed(async (req, res) => {
  try {
    const prayerData = insertPostPrayerSchema.parse({
      postId: req.params.id,
      userId: req.user.id,
    });
    
    const newPrayer = await storage.createPostPrayer(prayerData);
    res.status(201).json(newPrayer);
  } catch (error) {
    res.status(400).json({ error: 'Failed to add prayer' });
  }
}));

router.delete('/api/posts/:id/pray', authed(async (req, res) => {
  try {
    await storage.deletePostPrayer(req.params.id, req.user.id);
    res.json({ message: 'Prayer removed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove prayer' });
  }
}));

// Message routes
router.get('/api/messages', authed(async (req, res) => {
  try {
    const messages = await storage.getUserMessages(req.user.id);
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
}));

router.post('/api/messages', authed(async (req, res) => {
  try {
    const messageData = insertMessageSchema.parse({
      ...req.body,
      senderId: req.user.id,
    });
    
    const newMessage = await storage.createMessage(messageData);
    res.status(201).json(newMessage);
  } catch (error) {
    res.status(400).json({ error: 'Failed to send message' });
  }
}));

export default router;
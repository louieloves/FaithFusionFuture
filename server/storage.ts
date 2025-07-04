import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { eq, and, desc, asc, or } from 'drizzle-orm';
import * as schema from '../shared/schema';
import {
  SelectUser,
  InsertUser,
  SelectPost,
  InsertPost,
  SelectComment,
  InsertComment,
  SelectEvent,
  InsertEvent,
  SelectEventRsvp,
  InsertEventRsvp,
  SelectMessage,
  InsertMessage,
  SelectPostLike,
  InsertPostLike,
  SelectPostPrayer,
  InsertPostPrayer,
} from '../shared/schema';

export interface IStorage {
  // Users
  createUser(user: InsertUser): Promise<SelectUser>;
  getUserById(id: string): Promise<SelectUser | null>;
  getUserByEmail(email: string): Promise<SelectUser | null>;
  getUserByUsername(username: string): Promise<SelectUser | null>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<SelectUser>;
  deleteUser(id: string): Promise<void>;
  
  // Posts
  createPost(post: InsertPost): Promise<SelectPost>;
  getPostById(id: string): Promise<SelectPost | null>;
  getPosts(limit?: number, offset?: number): Promise<SelectPost[]>;
  getPostsByType(type: string, limit?: number, offset?: number): Promise<SelectPost[]>;
  getPostsByAuthor(authorId: string, limit?: number, offset?: number): Promise<SelectPost[]>;
  updatePost(id: string, post: Partial<InsertPost>): Promise<SelectPost>;
  deletePost(id: string): Promise<void>;
  
  // Comments
  createComment(comment: InsertComment): Promise<SelectComment>;
  getCommentsByPost(postId: string): Promise<SelectComment[]>;
  deleteComment(id: string): Promise<void>;
  
  // Events
  createEvent(event: InsertEvent): Promise<SelectEvent>;
  getEventById(id: string): Promise<SelectEvent | null>;
  getEvents(limit?: number, offset?: number): Promise<SelectEvent[]>;
  getEventsByOrganizer(organizerId: string): Promise<SelectEvent[]>;
  updateEvent(id: string, event: Partial<InsertEvent>): Promise<SelectEvent>;
  deleteEvent(id: string): Promise<void>;
  
  // Event RSVPs
  createEventRsvp(rsvp: InsertEventRsvp): Promise<SelectEventRsvp>;
  getEventRsvps(eventId: string): Promise<SelectEventRsvp[]>;
  getUserEventRsvp(eventId: string, userId: string): Promise<SelectEventRsvp | null>;
  updateEventRsvp(id: string, rsvp: Partial<InsertEventRsvp>): Promise<SelectEventRsvp>;
  deleteEventRsvp(id: string): Promise<void>;
  
  // Messages
  createMessage(message: InsertMessage): Promise<SelectMessage>;
  getMessagesBetweenUsers(user1Id: string, user2Id: string): Promise<SelectMessage[]>;
  getUserMessages(userId: string): Promise<SelectMessage[]>;
  markMessageAsRead(id: string): Promise<void>;
  deleteMessage(id: string): Promise<void>;
  
  // Post Interactions
  createPostLike(like: InsertPostLike): Promise<SelectPostLike>;
  deletePostLike(postId: string, userId: string): Promise<void>;
  getPostLikes(postId: string): Promise<SelectPostLike[]>;
  
  createPostPrayer(prayer: InsertPostPrayer): Promise<SelectPostPrayer>;
  deletePostPrayer(postId: string, userId: string): Promise<void>;
  getPostPrayers(postId: string): Promise<SelectPostPrayer[]>;
}

export class PostgresStorage implements IStorage {
  private db: ReturnType<typeof drizzle>;

  constructor() {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
    this.db = drizzle(pool, { schema });
  }

  // Users
  async createUser(user: InsertUser): Promise<SelectUser> {
    const [created] = await this.db.insert(schema.users).values(user).returning();
    return created;
  }

  async getUserById(id: string): Promise<SelectUser | null> {
    const [user] = await this.db.select().from(schema.users).where(eq(schema.users.id, id));
    return user || null;
  }

  async getUserByEmail(email: string): Promise<SelectUser | null> {
    const [user] = await this.db.select().from(schema.users).where(eq(schema.users.email, email));
    return user || null;
  }

  async getUserByUsername(username: string): Promise<SelectUser | null> {
    const [user] = await this.db.select().from(schema.users).where(eq(schema.users.username, username));
    return user || null;
  }

  async updateUser(id: string, user: Partial<InsertUser>): Promise<SelectUser> {
    const [updated] = await this.db.update(schema.users).set(user).where(eq(schema.users.id, id)).returning();
    return updated;
  }

  async deleteUser(id: string): Promise<void> {
    await this.db.delete(schema.users).where(eq(schema.users.id, id));
  }

  // Posts
  async createPost(post: InsertPost): Promise<SelectPost> {
    const [created] = await this.db.insert(schema.posts).values(post).returning();
    return created;
  }

  async getPostById(id: string): Promise<SelectPost | null> {
    const [post] = await this.db.select().from(schema.posts).where(eq(schema.posts.id, id));
    return post || null;
  }

  async getPosts(limit = 50, offset = 0): Promise<SelectPost[]> {
    return await this.db.select().from(schema.posts).orderBy(desc(schema.posts.createdAt)).limit(limit).offset(offset);
  }

  async getPostsByType(type: string, limit = 50, offset = 0): Promise<SelectPost[]> {
    return await this.db.select().from(schema.posts).where(eq(schema.posts.type, type as any)).orderBy(desc(schema.posts.createdAt)).limit(limit).offset(offset);
  }

  async getPostsByAuthor(authorId: string, limit = 50, offset = 0): Promise<SelectPost[]> {
    return await this.db.select().from(schema.posts).where(eq(schema.posts.authorId, authorId)).orderBy(desc(schema.posts.createdAt)).limit(limit).offset(offset);
  }

  async updatePost(id: string, post: Partial<InsertPost>): Promise<SelectPost> {
    const [updated] = await this.db.update(schema.posts).set(post).where(eq(schema.posts.id, id)).returning();
    return updated;
  }

  async deletePost(id: string): Promise<void> {
    await this.db.delete(schema.posts).where(eq(schema.posts.id, id));
  }

  // Comments
  async createComment(comment: InsertComment): Promise<SelectComment> {
    const [created] = await this.db.insert(schema.comments).values(comment).returning();
    return created;
  }

  async getCommentsByPost(postId: string): Promise<SelectComment[]> {
    return await this.db.select().from(schema.comments).where(eq(schema.comments.postId, postId)).orderBy(asc(schema.comments.createdAt));
  }

  async deleteComment(id: string): Promise<void> {
    await this.db.delete(schema.comments).where(eq(schema.comments.id, id));
  }

  // Events
  async createEvent(event: InsertEvent): Promise<SelectEvent> {
    const [created] = await this.db.insert(schema.events).values(event).returning();
    return created;
  }

  async getEventById(id: string): Promise<SelectEvent | null> {
    const [event] = await this.db.select().from(schema.events).where(eq(schema.events.id, id));
    return event || null;
  }

  async getEvents(limit = 50, offset = 0): Promise<SelectEvent[]> {
    return await this.db.select().from(schema.events).orderBy(asc(schema.events.startDate)).limit(limit).offset(offset);
  }

  async getEventsByOrganizer(organizerId: string): Promise<SelectEvent[]> {
    return await this.db.select().from(schema.events).where(eq(schema.events.organizerId, organizerId)).orderBy(asc(schema.events.startDate));
  }

  async updateEvent(id: string, event: Partial<InsertEvent>): Promise<SelectEvent> {
    const [updated] = await this.db.update(schema.events).set(event).where(eq(schema.events.id, id)).returning();
    return updated;
  }

  async deleteEvent(id: string): Promise<void> {
    await this.db.delete(schema.events).where(eq(schema.events.id, id));
  }

  // Event RSVPs
  async createEventRsvp(rsvp: InsertEventRsvp): Promise<SelectEventRsvp> {
    const [created] = await this.db.insert(schema.eventRsvps).values(rsvp).returning();
    return created;
  }

  async getEventRsvps(eventId: string): Promise<SelectEventRsvp[]> {
    return await this.db.select().from(schema.eventRsvps).where(eq(schema.eventRsvps.eventId, eventId));
  }

  async getUserEventRsvp(eventId: string, userId: string): Promise<SelectEventRsvp | null> {
    const [rsvp] = await this.db.select().from(schema.eventRsvps).where(
      and(eq(schema.eventRsvps.eventId, eventId), eq(schema.eventRsvps.userId, userId))
    );
    return rsvp || null;
  }

  async updateEventRsvp(id: string, rsvp: Partial<InsertEventRsvp>): Promise<SelectEventRsvp> {
    const [updated] = await this.db.update(schema.eventRsvps).set(rsvp).where(eq(schema.eventRsvps.id, id)).returning();
    return updated;
  }

  async deleteEventRsvp(id: string): Promise<void> {
    await this.db.delete(schema.eventRsvps).where(eq(schema.eventRsvps.id, id));
  }

  // Messages
  async createMessage(message: InsertMessage): Promise<SelectMessage> {
    const [created] = await this.db.insert(schema.messages).values(message).returning();
    return created;
  }

  async getMessagesBetweenUsers(user1Id: string, user2Id: string): Promise<SelectMessage[]> {
    return await this.db.select().from(schema.messages).where(
      or(
        and(
          eq(schema.messages.senderId, user1Id),
          eq(schema.messages.receiverId, user2Id)
        ),
        and(
          eq(schema.messages.senderId, user2Id),
          eq(schema.messages.receiverId, user1Id)
        )
      )
    ).orderBy(asc(schema.messages.createdAt));
  }

  async getUserMessages(userId: string): Promise<SelectMessage[]> {
    return await this.db.select().from(schema.messages).where(
      or(
        eq(schema.messages.receiverId, userId),
        eq(schema.messages.senderId, userId)
      )
    ).orderBy(desc(schema.messages.createdAt));
  }

  async markMessageAsRead(id: string): Promise<void> {
    await this.db.update(schema.messages).set({ isRead: true }).where(eq(schema.messages.id, id));
  }

  async deleteMessage(id: string): Promise<void> {
    await this.db.delete(schema.messages).where(eq(schema.messages.id, id));
  }

  // Post Interactions
  async createPostLike(like: InsertPostLike): Promise<SelectPostLike> {
    const [created] = await this.db.insert(schema.postLikes).values(like).returning();
    return created;
  }

  async deletePostLike(postId: string, userId: string): Promise<void> {
    await this.db.delete(schema.postLikes).where(
      and(eq(schema.postLikes.postId, postId), eq(schema.postLikes.userId, userId))
    );
  }

  async getPostLikes(postId: string): Promise<SelectPostLike[]> {
    return await this.db.select().from(schema.postLikes).where(eq(schema.postLikes.postId, postId));
  }

  async createPostPrayer(prayer: InsertPostPrayer): Promise<SelectPostPrayer> {
    const [created] = await this.db.insert(schema.postPrayers).values(prayer).returning();
    return created;
  }

  async deletePostPrayer(postId: string, userId: string): Promise<void> {
    await this.db.delete(schema.postPrayers).where(
      and(eq(schema.postPrayers.postId, postId), eq(schema.postPrayers.userId, userId))
    );
  }

  async getPostPrayers(postId: string): Promise<SelectPostPrayer[]> {
    return await this.db.select().from(schema.postPrayers).where(eq(schema.postPrayers.postId, postId));
  }
}

export const storage = new PostgresStorage();
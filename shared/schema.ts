import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  bio: text("bio"),
  dateOfBirth: timestamp("date_of_birth"),
  roles: text("roles").array().default([]), // Worship, Tech, Vibe
  points: integer("points").default(0),
  level: integer("level").default(1),
  badges: text("badges").array().default([]),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const posts = pgTable("posts", {
  id: varchar("id").primaryKey().notNull(),
  authorId: varchar("author_id").notNull(),
  content: text("content").notNull(),
  category: varchar("category").notNull(), // announcement, prayer, celebration, devotional, photo
  mediaUrls: text("media_urls").array().default([]),
  verseReference: varchar("verse_reference"),
  likes: integer("likes").default(0),
  prayerCount: integer("prayer_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const comments = pgTable("comments", {
  id: varchar("id").primaryKey().notNull(),
  postId: varchar("post_id").notNull(),
  authorId: varchar("author_id").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const events = pgTable("events", {
  id: varchar("id").primaryKey().notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  dateTime: timestamp("date_time").notNull(),
  location: varchar("location"),
  organizerId: varchar("organizer_id").notNull(),
  maxAttendees: integer("max_attendees"),
  imageUrl: varchar("image_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const eventRsvps = pgTable("event_rsvps", {
  id: varchar("id").primaryKey().notNull(),
  eventId: varchar("event_id").notNull(),
  userId: varchar("user_id").notNull(),
  status: varchar("status").notNull(), // going, maybe, not_going
  createdAt: timestamp("created_at").defaultNow(),
});

export const prayerRequests = pgTable("prayer_requests", {
  id: varchar("id").primaryKey().notNull(),
  requesterId: varchar("requester_id").notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  isAnonymous: boolean("is_anonymous").default(false),
  prayerCount: integer("prayer_count").default(0),
  isResolved: boolean("is_resolved").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const prayers = pgTable("prayers", {
  id: varchar("id").primaryKey().notNull(),
  prayerRequestId: varchar("prayer_request_id").notNull(),
  prayerId: varchar("prayer_id").notNull(),
  message: text("message"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().notNull(),
  senderId: varchar("sender_id").notNull(),
  receiverId: varchar("receiver_id").notNull(),
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const mentors = pgTable("mentors", {
  id: varchar("id").primaryKey().notNull(),
  userId: varchar("user_id").notNull(),
  specialties: text("specialties").array().default([]),
  languages: text("languages").array().default([]),
  isAvailable: boolean("is_available").default(true),
  contactInfo: text("contact_info"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const stars = pgTable("stars", {
  id: varchar("id").primaryKey().notNull(),
  giverId: varchar("giver_id").notNull(),
  receiverId: varchar("receiver_id").notNull(),
  reason: text("reason"),
  points: integer("points").default(10),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPostSchema = createInsertSchema(posts).omit({
  id: true,
  createdAt: true,
  likes: true,
  prayerCount: true,
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  createdAt: true,
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
});

export const insertEventRsvpSchema = createInsertSchema(eventRsvps).omit({
  id: true,
  createdAt: true,
});

export const insertPrayerRequestSchema = createInsertSchema(prayerRequests).omit({
  id: true,
  createdAt: true,
  prayerCount: true,
});

export const insertPrayerSchema = createInsertSchema(prayers).omit({
  id: true,
  createdAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export const insertMentorSchema = createInsertSchema(mentors).omit({
  id: true,
  createdAt: true,
});

export const insertStarSchema = createInsertSchema(stars).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertPost = z.infer<typeof insertPostSchema>;
export type Post = typeof posts.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type Comment = typeof comments.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof events.$inferSelect;
export type InsertEventRsvp = z.infer<typeof insertEventRsvpSchema>;
export type EventRsvp = typeof eventRsvps.$inferSelect;
export type InsertPrayerRequest = z.infer<typeof insertPrayerRequestSchema>;
export type PrayerRequest = typeof prayerRequests.$inferSelect;
export type InsertPrayer = z.infer<typeof insertPrayerSchema>;
export type Prayer = typeof prayers.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMentor = z.infer<typeof insertMentorSchema>;
export type Mentor = typeof mentors.$inferSelect;
export type InsertStar = z.infer<typeof insertStarSchema>;
export type Star = typeof stars.$inferSelect;

// Extended types for API responses
export type PostWithAuthor = Post & {
  author: User;
  comments: (Comment & { author: User })[];
  hasLiked?: boolean;
  hasPrayed?: boolean;
};

export type EventWithDetails = Event & {
  organizer: User;
  rsvps: (EventRsvp & { user: User })[];
  userRsvp?: EventRsvp;
  attendeeCount: number;
};

export type PrayerRequestWithDetails = PrayerRequest & {
  requester: User;
  prayers: (Prayer & { prayer: User })[];
  hasPrayed?: boolean;
};

export type MessageWithUsers = Message & {
  sender: User;
  receiver: User;
};

export type MentorWithUser = Mentor & {
  user: User;
};

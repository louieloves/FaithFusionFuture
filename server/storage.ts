import {
  users,
  posts,
  comments,
  events,
  eventRsvps,
  prayerRequests,
  prayers,
  messages,
  mentors,
  stars,
  type User,
  type UpsertUser,
  type InsertPost,
  type Post,
  type PostWithAuthor,
  type InsertComment,
  type Comment,
  type InsertEvent,
  type Event,
  type EventWithDetails,
  type InsertEventRsvp,
  type EventRsvp,
  type InsertPrayerRequest,
  type PrayerRequest,
  type PrayerRequestWithDetails,
  type InsertPrayer,
  type Prayer,
  type InsertMessage,
  type Message,
  type MessageWithUsers,
  type InsertMentor,
  type Mentor,
  type MentorWithUser,
  type InsertStar,
  type Star,
} from "@shared/schema";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserPoints(userId: string, points: number): Promise<void>;
  
  // Post operations
  createPost(post: InsertPost): Promise<Post>;
  getPosts(limit?: number, offset?: number): Promise<PostWithAuthor[]>;
  getPost(id: string): Promise<PostWithAuthor | undefined>;
  likePost(postId: string, userId: string): Promise<void>;
  prayForPost(postId: string, userId: string): Promise<void>;
  
  // Comment operations
  createComment(comment: InsertComment): Promise<Comment>;
  getCommentsByPost(postId: string): Promise<(Comment & { author: User })[]>;
  
  // Event operations
  createEvent(event: InsertEvent): Promise<Event>;
  getEvents(limit?: number): Promise<EventWithDetails[]>;
  getEvent(id: string): Promise<EventWithDetails | undefined>;
  rsvpEvent(rsvp: InsertEventRsvp): Promise<void>;
  getUserRsvp(eventId: string, userId: string): Promise<EventRsvp | undefined>;
  
  // Prayer request operations
  createPrayerRequest(request: InsertPrayerRequest): Promise<PrayerRequest>;
  getPrayerRequests(limit?: number): Promise<PrayerRequestWithDetails[]>;
  prayForRequest(prayer: InsertPrayer): Promise<void>;
  
  // Message operations
  createMessage(message: InsertMessage): Promise<Message>;
  getConversation(userId1: string, userId2: string): Promise<MessageWithUsers[]>;
  getUserConversations(userId: string): Promise<{ user: User; lastMessage: Message }[]>;
  markMessageAsRead(messageId: string): Promise<void>;
  
  // Mentor operations
  createMentor(mentor: InsertMentor): Promise<Mentor>;
  getMentors(): Promise<MentorWithUser[]>;
  
  // Star operations
  giveStar(star: InsertStar): Promise<void>;
  getUserStars(userId: string): Promise<(Star & { giver: User })[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private posts: Map<string, Post> = new Map();
  private comments: Map<string, Comment> = new Map();
  private events: Map<string, Event> = new Map();
  private eventRsvps: Map<string, EventRsvp> = new Map();
  private prayerRequests: Map<string, PrayerRequest> = new Map();
  private prayers: Map<string, Prayer> = new Map();
  private messages: Map<string, Message> = new Map();
  private mentors: Map<string, Mentor> = new Map();
  private stars: Map<string, Star> = new Map();
  private postLikes: Map<string, Set<string>> = new Map();
  private postPrayers: Map<string, Set<string>> = new Map();
  private requestPrayers: Map<string, Set<string>> = new Map();

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = this.users.get(userData.id!);
    const user: User = {
      ...existingUser,
      ...userData,
      updatedAt: new Date(),
      createdAt: existingUser?.createdAt || new Date(),
    };
    this.users.set(user.id, user);
    return user;
  }

  async updateUserPoints(userId: string, points: number): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.points = (user.points || 0) + points;
      user.level = Math.floor((user.points || 0) / 200) + 1;
      this.users.set(userId, user);
    }
  }

  // Post operations
  async createPost(postData: InsertPost): Promise<Post> {
    const id = `post_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const post: Post = {
      id,
      ...postData,
      likes: 0,
      prayerCount: 0,
      createdAt: new Date(),
    };
    this.posts.set(id, post);
    this.postLikes.set(id, new Set());
    this.postPrayers.set(id, new Set());
    
    // Award points for posting
    await this.updateUserPoints(postData.authorId, 10);
    
    return post;
  }

  async getPosts(limit: number = 50, offset: number = 0): Promise<PostWithAuthor[]> {
    const allPosts = Array.from(this.posts.values())
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime())
      .slice(offset, offset + limit);

    const postsWithAuthors: PostWithAuthor[] = [];
    for (const post of allPosts) {
      const author = this.users.get(post.authorId);
      const comments = await this.getCommentsByPost(post.id);
      if (author) {
        postsWithAuthors.push({
          ...post,
          author,
          comments,
        });
      }
    }
    
    return postsWithAuthors;
  }

  async getPost(id: string): Promise<PostWithAuthor | undefined> {
    const post = this.posts.get(id);
    if (!post) return undefined;
    
    const author = this.users.get(post.authorId);
    const comments = await this.getCommentsByPost(id);
    
    if (!author) return undefined;
    
    return {
      ...post,
      author,
      comments,
    };
  }

  async likePost(postId: string, userId: string): Promise<void> {
    const likes = this.postLikes.get(postId) || new Set();
    if (!likes.has(userId)) {
      likes.add(userId);
      this.postLikes.set(postId, likes);
      
      const post = this.posts.get(postId);
      if (post) {
        post.likes = likes.size;
        this.posts.set(postId, post);
      }
      
      // Award points for engagement
      await this.updateUserPoints(userId, 2);
    }
  }

  async prayForPost(postId: string, userId: string): Promise<void> {
    const prayers = this.postPrayers.get(postId) || new Set();
    if (!prayers.has(userId)) {
      prayers.add(userId);
      this.postPrayers.set(postId, prayers);
      
      const post = this.posts.get(postId);
      if (post) {
        post.prayerCount = prayers.size;
        this.posts.set(postId, post);
      }
      
      // Award points for praying
      await this.updateUserPoints(userId, 5);
    }
  }

  // Comment operations
  async createComment(commentData: InsertComment): Promise<Comment> {
    const id = `comment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const comment: Comment = {
      id,
      ...commentData,
      createdAt: new Date(),
    };
    this.comments.set(id, comment);
    
    // Award points for commenting
    await this.updateUserPoints(commentData.authorId, 3);
    
    return comment;
  }

  async getCommentsByPost(postId: string): Promise<(Comment & { author: User })[]> {
    const postComments = Array.from(this.comments.values())
      .filter(comment => comment.postId === postId)
      .sort((a, b) => a.createdAt!.getTime() - b.createdAt!.getTime());

    const commentsWithAuthors: (Comment & { author: User })[] = [];
    for (const comment of postComments) {
      const author = this.users.get(comment.authorId);
      if (author) {
        commentsWithAuthors.push({
          ...comment,
          author,
        });
      }
    }
    
    return commentsWithAuthors;
  }

  // Event operations
  async createEvent(eventData: InsertEvent): Promise<Event> {
    const id = `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const event: Event = {
      id,
      ...eventData,
      createdAt: new Date(),
    };
    this.events.set(id, event);
    return event;
  }

  async getEvents(limit: number = 20): Promise<EventWithDetails[]> {
    const allEvents = Array.from(this.events.values())
      .sort((a, b) => a.dateTime.getTime() - b.dateTime.getTime())
      .slice(0, limit);

    const eventsWithDetails: EventWithDetails[] = [];
    for (const event of allEvents) {
      const organizer = this.users.get(event.organizerId);
      const eventRsvps = Array.from(this.eventRsvps.values()).filter(rsvp => rsvp.eventId === event.id);
      const rsvpsWithUsers = [];
      
      for (const rsvp of eventRsvps) {
        const user = this.users.get(rsvp.userId);
        if (user) {
          rsvpsWithUsers.push({ ...rsvp, user });
        }
      }
      
      if (organizer) {
        eventsWithDetails.push({
          ...event,
          organizer,
          rsvps: rsvpsWithUsers,
          attendeeCount: eventRsvps.filter(r => r.status === 'going').length,
        });
      }
    }
    
    return eventsWithDetails;
  }

  async getEvent(id: string): Promise<EventWithDetails | undefined> {
    const event = this.events.get(id);
    if (!event) return undefined;
    
    const organizer = this.users.get(event.organizerId);
    if (!organizer) return undefined;
    
    const eventRsvps = Array.from(this.eventRsvps.values()).filter(rsvp => rsvp.eventId === id);
    const rsvpsWithUsers = [];
    
    for (const rsvp of eventRsvps) {
      const user = this.users.get(rsvp.userId);
      if (user) {
        rsvpsWithUsers.push({ ...rsvp, user });
      }
    }
    
    return {
      ...event,
      organizer,
      rsvps: rsvpsWithUsers,
      attendeeCount: eventRsvps.filter(r => r.status === 'going').length,
    };
  }

  async rsvpEvent(rsvpData: InsertEventRsvp): Promise<void> {
    const id = `rsvp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Remove existing RSVP if any
    const existingRsvps = Array.from(this.eventRsvps.entries());
    for (const [rsvpId, rsvp] of existingRsvps) {
      if (rsvp.eventId === rsvpData.eventId && rsvp.userId === rsvpData.userId) {
        this.eventRsvps.delete(rsvpId);
      }
    }
    
    const rsvp: EventRsvp = {
      id,
      ...rsvpData,
      createdAt: new Date(),
    };
    this.eventRsvps.set(id, rsvp);
    
    // Award points for attending events
    if (rsvpData.status === 'going') {
      await this.updateUserPoints(rsvpData.userId, 15);
    }
  }

  async getUserRsvp(eventId: string, userId: string): Promise<EventRsvp | undefined> {
    return Array.from(this.eventRsvps.values())
      .find(rsvp => rsvp.eventId === eventId && rsvp.userId === userId);
  }

  // Prayer request operations
  async createPrayerRequest(requestData: InsertPrayerRequest): Promise<PrayerRequest> {
    const id = `prayer_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const request: PrayerRequest = {
      id,
      ...requestData,
      prayerCount: 0,
      createdAt: new Date(),
    };
    this.prayerRequests.set(id, request);
    this.requestPrayers.set(id, new Set());
    return request;
  }

  async getPrayerRequests(limit: number = 20): Promise<PrayerRequestWithDetails[]> {
    const allRequests = Array.from(this.prayerRequests.values())
      .filter(request => !request.isResolved)
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime())
      .slice(0, limit);

    const requestsWithDetails: PrayerRequestWithDetails[] = [];
    for (const request of allRequests) {
      const requester = this.users.get(request.requesterId);
      const requestPrayers = Array.from(this.prayers.values())
        .filter(prayer => prayer.prayerRequestId === request.id);
      
      const prayersWithUsers = [];
      for (const prayer of requestPrayers) {
        const prayerUser = this.users.get(prayer.prayerId);
        if (prayerUser) {
          prayersWithUsers.push({ ...prayer, prayer: prayerUser });
        }
      }
      
      if (requester) {
        requestsWithDetails.push({
          ...request,
          requester,
          prayers: prayersWithUsers,
        });
      }
    }
    
    return requestsWithDetails;
  }

  async prayForRequest(prayerData: InsertPrayer): Promise<void> {
    const id = `prayer_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const prayer: Prayer = {
      id,
      ...prayerData,
      createdAt: new Date(),
    };
    this.prayers.set(id, prayer);
    
    // Update prayer count
    const prayers = this.requestPrayers.get(prayerData.prayerRequestId) || new Set();
    prayers.add(prayerData.prayerId);
    this.requestPrayers.set(prayerData.prayerRequestId, prayers);
    
    const request = this.prayerRequests.get(prayerData.prayerRequestId);
    if (request) {
      request.prayerCount = prayers.size;
      this.prayerRequests.set(prayerData.prayerRequestId, request);
    }
    
    // Award points for praying
    await this.updateUserPoints(prayerData.prayerId, 5);
  }

  // Message operations
  async createMessage(messageData: InsertMessage): Promise<Message> {
    const id = `message_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const message: Message = {
      id,
      ...messageData,
      createdAt: new Date(),
    };
    this.messages.set(id, message);
    return message;
  }

  async getConversation(userId1: string, userId2: string): Promise<MessageWithUsers[]> {
    const conversation = Array.from(this.messages.values())
      .filter(msg => 
        (msg.senderId === userId1 && msg.receiverId === userId2) ||
        (msg.senderId === userId2 && msg.receiverId === userId1)
      )
      .sort((a, b) => a.createdAt!.getTime() - b.createdAt!.getTime());

    const conversationWithUsers: MessageWithUsers[] = [];
    for (const message of conversation) {
      const sender = this.users.get(message.senderId);
      const receiver = this.users.get(message.receiverId);
      if (sender && receiver) {
        conversationWithUsers.push({
          ...message,
          sender,
          receiver,
        });
      }
    }
    
    return conversationWithUsers;
  }

  async getUserConversations(userId: string): Promise<{ user: User; lastMessage: Message }[]> {
    const userMessages = Array.from(this.messages.values())
      .filter(msg => msg.senderId === userId || msg.receiverId === userId)
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());

    const conversations = new Map<string, Message>();
    
    for (const message of userMessages) {
      const otherUserId = message.senderId === userId ? message.receiverId : message.senderId;
      if (!conversations.has(otherUserId)) {
        conversations.set(otherUserId, message);
      }
    }

    const result: { user: User; lastMessage: Message }[] = [];
    for (const [otherUserId, lastMessage] of conversations) {
      const user = this.users.get(otherUserId);
      if (user) {
        result.push({ user, lastMessage });
      }
    }
    
    return result;
  }

  async markMessageAsRead(messageId: string): Promise<void> {
    const message = this.messages.get(messageId);
    if (message) {
      message.isRead = true;
      this.messages.set(messageId, message);
    }
  }

  // Mentor operations
  async createMentor(mentorData: InsertMentor): Promise<Mentor> {
    const id = `mentor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const mentor: Mentor = {
      id,
      ...mentorData,
      createdAt: new Date(),
    };
    this.mentors.set(id, mentor);
    return mentor;
  }

  async getMentors(): Promise<MentorWithUser[]> {
    const allMentors = Array.from(this.mentors.values());
    const mentorsWithUsers: MentorWithUser[] = [];
    
    for (const mentor of allMentors) {
      const user = this.users.get(mentor.userId);
      if (user) {
        mentorsWithUsers.push({
          ...mentor,
          user,
        });
      }
    }
    
    return mentorsWithUsers;
  }

  // Star operations
  async giveStar(starData: InsertStar): Promise<void> {
    const id = `star_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const star: Star = {
      id,
      ...starData,
      createdAt: new Date(),
    };
    this.stars.set(id, star);
    
    // Award points to receiver
    await this.updateUserPoints(starData.receiverId, starData.points || 10);
  }

  async getUserStars(userId: string): Promise<(Star & { giver: User })[]> {
    const userStars = Array.from(this.stars.values())
      .filter(star => star.receiverId === userId)
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());

    const starsWithGivers: (Star & { giver: User })[] = [];
    for (const star of userStars) {
      const giver = this.users.get(star.giverId);
      if (giver) {
        starsWithGivers.push({
          ...star,
          giver,
        });
      }
    }
    
    return starsWithGivers;
  }
}

export const storage = new MemStorage();

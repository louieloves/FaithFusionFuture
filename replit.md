# Faith Fusion Youth App

## Overview

The Faith Fusion Youth App is a dynamic, interactive platform designed to foster community, spiritual growth, and active participation among youth group members. The app focuses on building connections through social features, event management, and community engagement tools.

## System Architecture

### Frontend Architecture
- Mobile-first responsive design
- Modern JavaScript framework (React/React Native recommended)
- Component-based architecture for reusable UI elements
- State management for user authentication and data synchronization

### Backend Architecture
- RESTful API design
- Authentication and authorization system
- Real-time messaging capabilities
- File upload and media management
- Push notification system

### Database Design
- User profiles and authentication data
- Community posts and interactions
- Event management and RSVP tracking
- Private and group messaging
- Points and badge system

## Key Components

### User Management System
- Secure authentication with sign-up/login
- Profile management with customizable fields
- Role-based access (Worship, Tech, Vibe teams)
- Points and badge tracking system

### Community Features
- Central feed for announcements, prayer requests, and celebrations
- User-generated content with multimedia support
- Interactive engagement (likes, comments, "I Prayed For You" button)
- Content categorization (Birthdays, Testimonies, Shoutouts, Prayers)

### Event Management
- Event creation and management interface
- RSVP system with multiple response options
- Interactive comment sections
- Integrated ride-sharing functionality

### Messaging System
- One-on-one private messaging
- Group chat functionality
- Real-time message delivery

## Data Flow

1. **User Authentication**: Secure login flow with profile creation
2. **Content Creation**: Users create posts that flow to community feed
3. **Event Interaction**: Event creation triggers notifications, RSVP responses update attendance
4. **Messaging**: Real-time bidirectional communication between users
5. **Engagement Tracking**: User interactions generate points and badges

## External Dependencies

- Authentication service (Firebase Auth or similar)
- Push notification service
- Media storage and CDN
- Real-time messaging infrastructure
- Payment processing (if applicable for events)

## Deployment Strategy

- Progressive Web App (PWA) for cross-platform compatibility
- Cloud-based backend deployment
- Automated CI/CD pipeline
- Environment-specific configurations (development, staging, production)

## User Preferences

Preferred communication style: Simple, everyday language.

## Project Status

### Current Architecture
- **Backend**: Express.js server with TypeScript
- **Frontend**: React with Vite, Tailwind CSS
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Passport.js with local strategy

### Recent Progress
- ✓ Database schema defined with comprehensive data model
- ✓ Backend storage layer implemented with PostgreSQL integration
- ✓ Basic authentication routes created
- ✓ Frontend structure with React and Tailwind CSS
- → Working on TypeScript configuration issues
- → Need to set up database tables
- → Need to fix Vite integration with Express

### Technical Issues to Resolve
1. TypeScript errors in Express route handlers
2. Database schema deployment (drizzle-kit push timed out)
3. Vite integration with Express server
4. Workflow configuration for development server

## Changelog

- July 04, 2025: Initial setup and core architecture implementation
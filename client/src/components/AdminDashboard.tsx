import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Users, Calendar, Pause, Heart, TrendingUp, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { PostWithAuthor, EventWithDetails, PrayerRequestWithDetails } from "@shared/schema";

export default function AdminDashboard() {
  const { isAuthenticated, user } = useAuth();

  // Only show admin dashboard to admin users (for now, show to all authenticated users)
  if (!isAuthenticated) return null;

  const { data: posts = [] } = useQuery<PostWithAuthor[]>({
    queryKey: ["/api/posts"],
    enabled: isAuthenticated,
    retry: false,
    select: (data) => data.slice(0, 5), // Show recent activity
  });

  const { data: events = [] } = useQuery<EventWithDetails[]>({
    queryKey: ["/api/events"],
    enabled: isAuthenticated,
    retry: false,
  });

  const { data: prayerRequests = [] } = useQuery<PrayerRequestWithDetails[]>({
    queryKey: ["/api/prayer-requests"],
    enabled: isAuthenticated,
    retry: false,
  });

  // Calculate stats
  const totalMembers = 124; // This would come from a real user count API
  const upcomingEvents = events.filter(event => new Date(event.dateTime) > new Date()).length;
  const activePrayerRequests = prayerRequests.filter(req => !req.isResolved).length;
  const totalEngagement = posts.reduce((sum, post) => sum + (post.likes || 0) + (post.comments?.length || 0), 0);
  const engagementRate = totalMembers > 0 ? Math.round((totalEngagement / totalMembers) * 100) : 0;

  const recentActivity = [
    ...posts.slice(0, 3).map(post => ({
      id: post.id,
      type: 'post',
      description: `New ${post.category} posted by ${post.author.firstName} ${post.author.lastName}`,
      timestamp: post.createdAt!,
      status: 'new' as const,
    })),
    ...events.slice(0, 2).map(event => ({
      id: event.id,
      type: 'event',
      description: `Event "${event.title}" created by ${event.organizer.firstName} ${event.organizer.lastName}`,
      timestamp: event.createdAt!,
      status: 'new' as const,
    })),
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 5);

  return (
    <Card className="mt-12 animate-fadeIn">
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">Community Dashboard</h2>
        <p className="text-sm text-gray-600 mt-1">Overview of community activity and engagement</p>
      </div>
      <CardContent className="p-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-blue-50 rounded-lg p-4 card-hover">
            <div className="flex items-center">
              <Users className="w-8 h-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900">{totalMembers}</p>
                <p className="text-sm text-gray-600">Active Members</p>
              </div>
            </div>
          </div>
          
          <div className="bg-green-50 rounded-lg p-4 card-hover">
            <div className="flex items-center">
              <Calendar className="w-8 h-8 text-green-600" />
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900">{upcomingEvents}</p>
                <p className="text-sm text-gray-600">Upcoming Events</p>
              </div>
            </div>
          </div>
          
          <div className="bg-purple-50 rounded-lg p-4 card-hover">
            <div className="flex items-center">
              <Pause className="w-8 h-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900">{activePrayerRequests}</p>
                <p className="text-sm text-gray-600">Prayer Requests</p>
              </div>
            </div>
          </div>
          
          <div className="bg-yellow-50 rounded-lg p-4 card-hover">
            <div className="flex items-center">
              <TrendingUp className="w-8 h-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900">{engagementRate}%</p>
                <p className="text-sm text-gray-600">Engagement Rate</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Activity */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-4">
              {recentActivity.length === 0 ? (
                <div className="text-center py-8">
                  <Clock className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600">No recent activity</p>
                </div>
              ) : (
                recentActivity.map((activity) => (
                  <div key={`${activity.type}-${activity.id}`} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-gray-700">{activity.description}</span>
                    </div>
                    <span className="text-xs text-gray-500">
                      {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Content Overview */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Content Overview</h3>
            <div className="space-y-4">
              <div className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-900">Recent Posts</span>
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                    {posts.length} active
                  </Badge>
                </div>
                <p className="text-xs text-gray-600 mb-3">
                  Community members are actively sharing announcements, prayers, and devotionals
                </p>
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline" className="text-xs">
                    View All Posts
                  </Button>
                </div>
              </div>
              
              <div className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-900">Community Engagement</span>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    High Activity
                  </Badge>
                </div>
                <p className="text-xs text-gray-600 mb-3">
                  Members are actively liking, commenting, and praying for each other
                </p>
                <div className="flex items-center space-x-4 text-xs text-gray-600">
                  <div className="flex items-center space-x-1">
                    <Heart className="w-3 h-3 text-red-500" />
                    <span>{posts.reduce((sum, post) => sum + (post.likes || 0), 0)} likes</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Pause className="w-3 h-3 text-purple-500" />
                    <span>{posts.reduce((sum, post) => sum + (post.prayerCount || 0), 0)} prayers</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { Star, Award, Calendar, MessageCircle, Heart, Pause } from "lucide-react";
import type { Star as StarType } from "@shared/schema";

export default function Profile() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: userStars = [] } = useQuery<(StarType & { giver: any })[]>({
    queryKey: ["/api/users", user?.id, "stars"],
    enabled: isAuthenticated && !!user?.id,
    retry: false,
  });

  if (isLoading || !isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const getRoleDisplay = (roles: string[] | null) => {
    if (!roles || roles.length === 0) return "Member";
    return roles.join(", ");
  };

  const getLevelName = (level: number | null) => {
    const levels = [
      "New Member",
      "Growing Faith",
      "Active Participant", 
      "Community Builder",
      "Faithful Friend",
      "Spiritual Leader",
      "Faith Champion"
    ];
    return levels[Math.min((level || 1) - 1, levels.length - 1)];
  };

  const getBadgeEmoji = (badge: string) => {
    const badges: Record<string, string> = {
      "Event Goer": "🏆",
      "Encourager": "💬",
      "Bible Reader": "📖",
      "Prayer Warrior": "🙏",
      "Community Helper": "🤝",
      "Newcomer": "🌟"
    };
    return badges[badge] || "🎖️";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="mobile-nav-safe">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Profile Header */}
          <Card className="mb-8">
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-6">
                <img
                  src={user.profileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.firstName + ' ' + user.lastName)}&background=6366f1&color=fff&size=128`}
                  alt={`${user.firstName} ${user.lastName}`}
                  className="w-32 h-32 rounded-full object-cover border-4 border-primary/20"
                />
                <div className="text-center md:text-left flex-1">
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {user.firstName} {user.lastName}
                  </h1>
                  <p className="text-lg text-gray-600 mb-3">{getRoleDisplay(user.roles)}</p>
                  {user.bio && (
                    <p className="text-gray-700 mb-4">{user.bio}</p>
                  )}
                  <div className="flex flex-wrap justify-center md:justify-start gap-2">
                    {user.badges && user.badges.map((badge, index) => (
                      <Badge key={index} variant="secondary" className="bg-primary/10 text-primary">
                        {getBadgeEmoji(badge)} {badge}
                      </Badge>
                    ))}
                  </div>
                </div>
                <Button 
                  onClick={() => window.location.href = '/api/logout'}
                  variant="outline"
                  className="whitespace-nowrap"
                >
                  Sign Out
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Stats Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Points and Level */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Award className="w-5 h-5 text-primary" />
                    <span>Your Progress</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center w-20 h-20 gradient-bg rounded-full text-white text-2xl font-bold mb-4">
                      ⭐
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900">{user.points || 0} Points</h3>
                    <p className="text-gray-600">Level {user.level || 1} - {getLevelName(user.level)}</p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Next Level</span>
                      <span className="font-medium">
                        {Math.max(0, ((user.level || 1) * 200) - (user.points || 0))} points to go
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className="bg-gradient-to-r from-primary to-secondary h-3 rounded-full transition-all duration-500"
                        style={{ 
                          width: `${Math.min(100, ((user.points || 0) % 200) / 2)}%` 
                        }}
                      ></div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Stars */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Star className="w-5 h-5 text-amber-500" />
                    <span>Recent Recognition</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {userStars.length === 0 ? (
                    <div className="text-center py-8">
                      <Star className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">No stars received yet</p>
                      <p className="text-sm text-gray-500 mt-1">
                        Keep participating to earn recognition from your community!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {userStars.slice(0, 5).map((star) => (
                        <div key={star.id} className="flex items-start space-x-3 p-3 bg-amber-50 rounded-lg">
                          <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                            <Star className="w-4 h-4 text-amber-600 fill-current" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm">
                              <span className="font-medium text-gray-900">
                                {star.giver.firstName} {star.giver.lastName}
                              </span>
                              <span className="text-gray-600"> gave you a star</span>
                            </p>
                            {star.reason && (
                              <p className="text-sm text-gray-700 mt-1">"{star.reason}"</p>
                            )}
                            <div className="text-xs text-amber-600 mt-1">
                              +{star.points} points
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Activity Summary */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Activity Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <span className="text-sm font-medium">Events Attended</span>
                    </div>
                    <Badge variant="secondary">Coming Soon</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <MessageCircle className="w-5 h-5 text-green-600" />
                      <span className="text-sm font-medium">Posts Created</span>
                    </div>
                    <Badge variant="secondary">Coming Soon</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Pause className="w-5 h-5 text-purple-600" />
                      <span className="text-sm font-medium">Prayers Offered</span>
                    </div>
                    <Badge variant="secondary">Coming Soon</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Heart className="w-5 h-5 text-red-600" />
                      <span className="text-sm font-medium">Likes Given</span>
                    </div>
                    <Badge variant="secondary">Coming Soon</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Account Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <label className="text-sm text-gray-600">Email</label>
                    <p className="font-medium">{user.email || "Not provided"}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Member Since</label>
                    <p className="font-medium">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "Recently"}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Roles</label>
                    <p className="font-medium">{getRoleDisplay(user.roles)}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

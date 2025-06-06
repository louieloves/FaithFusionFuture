import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { Star, Trophy, BookOpen, Heart } from "lucide-react";

export default function PointsAndBadges() {
  const { user } = useAuth();

  if (!user) return null;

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

  const getProgressToNextLevel = () => {
    const currentPoints = user.points || 0;
    const pointsForNextLevel = (user.level || 1) * 200;
    const progress = ((currentPoints % 200) / 200) * 100;
    return Math.min(100, Math.max(0, progress));
  };

  const getDefaultBadges = () => {
    const badges = [];
    if ((user.points || 0) >= 50) badges.push({ name: "Event Goer", icon: "🏆" });
    if ((user.points || 0) >= 100) badges.push({ name: "Encourager", icon: "💬" });
    if ((user.points || 0) >= 150) badges.push({ name: "Bible Reader", icon: "📖" });
    return badges;
  };

  const displayBadges = user.badges && user.badges.length > 0 ? user.badges : getDefaultBadges().map(b => b.name);

  return (
    <Card className="animate-fadeIn">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Progress</h3>
        
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 gradient-bg rounded-full text-white text-xl font-bold mb-3 animate-pulse-gentle">
            ⭐
          </div>
          <p className="font-semibold text-gray-900 text-lg">
            {user.points?.toLocaleString() || 0} Points
          </p>
          <p className="text-sm text-gray-600">
            Level {user.level || 1} - {getLevelName(user.level)}
          </p>
        </div>
        
        <div className="space-y-2 mb-6">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Next Level</span>
            <span className="font-medium">
              {Math.max(0, ((user.level || 1) * 200) - (user.points || 0))} points to go
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-primary to-secondary h-2 rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${getProgressToNextLevel()}%` }}
            ></div>
          </div>
        </div>
        
        <div className="grid grid-cols-3 gap-2">
          {displayBadges.length > 0 ? (
            displayBadges.slice(0, 3).map((badge, index) => {
              const badgeConfig = {
                "Event Goer": { icon: Trophy, color: "bg-blue-50 text-blue-600" },
                "Encourager": { icon: Heart, color: "bg-purple-50 text-purple-600" },
                "Bible Reader": { icon: BookOpen, color: "bg-green-50 text-green-600" },
                "Prayer Warrior": { icon: Star, color: "bg-amber-50 text-amber-600" },
              };
              
              const config = badgeConfig[badge as keyof typeof badgeConfig] || { 
                icon: Star, 
                color: "bg-gray-50 text-gray-600" 
              };
              const IconComponent = config.icon;
              
              return (
                <div key={index} className={`text-center p-3 rounded-lg ${config.color} transition-transform hover:scale-105`}>
                  <IconComponent className="w-5 h-5 mx-auto mb-1" />
                  <span className="text-xs font-medium leading-tight block">
                    {badge}
                  </span>
                </div>
              );
            })
          ) : (
            <>
              <div className="text-center p-3 bg-gray-50 rounded-lg opacity-50">
                <Trophy className="w-5 h-5 mx-auto mb-1 text-gray-400" />
                <span className="text-xs text-gray-500">Event Goer</span>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg opacity-50">
                <Heart className="w-5 h-5 mx-auto mb-1 text-gray-400" />
                <span className="text-xs text-gray-500">Encourager</span>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg opacity-50">
                <BookOpen className="w-5 h-5 mx-auto mb-1 text-gray-400" />
                <span className="text-xs text-gray-500">Bible Reader</span>
              </div>
            </>
          )}
        </div>
        
        {displayBadges.length === 0 && (
          <p className="text-xs text-gray-500 text-center mt-3">
            Keep participating to earn your first badges!
          </p>
        )}
      </CardContent>
    </Card>
  );
}

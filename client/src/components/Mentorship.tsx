import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { MessageCircle } from "lucide-react";
import type { MentorWithUser } from "@shared/schema";

export default function Mentorship() {
  const { isAuthenticated } = useAuth();

  const { data: mentors = [] } = useQuery<MentorWithUser[]>({
    queryKey: ["/api/mentors"],
    enabled: isAuthenticated,
    retry: false,
    select: (data) => data.filter(mentor => mentor.isAvailable).slice(0, 2), // Show only 2 available mentors
  });

  return (
    <Card className="animate-fadeIn">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Mentors</h3>
        
        {mentors.length === 0 ? (
          <div className="text-center py-6">
            <div className="text-gray-400 mb-2">👥</div>
            <p className="text-sm text-gray-600 mb-1">No mentors available</p>
            <p className="text-xs text-gray-500">Check back later for mentorship opportunities</p>
          </div>
        ) : (
          <div className="space-y-4">
            {mentors.map((mentor) => (
              <div key={mentor.id} className="flex items-center space-x-3">
                <img
                  src={mentor.user.profileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(mentor.user.firstName + ' ' + mentor.user.lastName)}&background=6366f1&color=fff`}
                  alt={`${mentor.user.firstName} ${mentor.user.lastName}`}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900">
                    {mentor.user.firstName} {mentor.user.lastName}
                  </h4>
                  <p className="text-sm text-gray-600 truncate">
                    {mentor.specialties && mentor.specialties.length > 0 
                      ? mentor.specialties.join(", ")
                      : "General Mentorship"
                    }
                  </p>
                  <div className="flex items-center space-x-2 mt-1">
                    <Badge 
                      variant="secondary" 
                      className={mentor.isAvailable ? "status-online" : "status-busy"}
                    >
                      {mentor.isAvailable ? "Available" : "Busy"}
                    </Badge>
                    {mentor.languages && mentor.languages.length > 0 && (
                      <span className="text-xs text-gray-500">
                        Speaks: {mentor.languages.join(", ")}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        <Button 
          className="w-full mt-4 bg-amber-100 text-amber-700 hover:bg-amber-200 transition-colors"
          disabled={mentors.length === 0}
        >
          <MessageCircle className="w-4 h-4 mr-2" />
          Connect with Mentor
        </Button>
      </CardContent>
    </Card>
  );
}

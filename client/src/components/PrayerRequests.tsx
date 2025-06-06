import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { PrayerRequestWithDetails } from "@shared/schema";

export default function PrayerRequests() {
  const { isAuthenticated } = useAuth();

  const { data: prayerRequests = [] } = useQuery<PrayerRequestWithDetails[]>({
    queryKey: ["/api/prayer-requests"],
    enabled: isAuthenticated,
    retry: false,
    select: (data) => data.slice(0, 3), // Show only recent 3
  });

  return (
    <Card className="animate-fadeIn">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Prayer Requests</h3>
        
        {prayerRequests.length === 0 ? (
          <div className="text-center py-6">
            <div className="text-gray-400 mb-2">🙏</div>
            <p className="text-sm text-gray-600">No prayer requests yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {prayerRequests.map((request) => (
              <div key={request.id} className="flex items-start space-x-3">
                <img
                  src={
                    request.isAnonymous 
                      ? "https://ui-avatars.com/api/?name=Anonymous&background=6b7280&color=fff"
                      : request.requester.profileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(request.requester.firstName + ' ' + request.requester.lastName)}&background=6366f1&color=fff`
                  }
                  alt={request.isAnonymous ? "Anonymous" : `${request.requester.firstName} ${request.requester.lastName}`}
                  className="w-8 h-8 rounded-full object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700 line-clamp-2">{request.title}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-gray-500">
                      {request.isAnonymous ? "Anonymous" : `${request.requester.firstName} ${request.requester.lastName?.charAt(0)}.`}
                    </span>
                    <span className="text-xs text-purple-600 font-medium">
                      {request.prayerCount} prayers
                    </span>
                  </div>
                  <div className="flex items-center text-xs text-gray-400 mt-1">
                    <Clock className="w-3 h-3 mr-1" />
                    {formatDistanceToNow(new Date(request.createdAt!), { addSuffix: true })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        <Button 
          className="w-full mt-4 bg-purple-100 text-purple-700 hover:bg-purple-200 transition-colors"
          onClick={() => window.location.href = '/prayer'}
        >
          View All Requests
        </Button>
      </CardContent>
    </Card>
  );
}

import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Calendar, Clock, Users } from "lucide-react";
import { format, isToday, isTomorrow } from "date-fns";
import type { EventWithDetails } from "@shared/schema";

export default function UpcomingEvents() {
  const { isAuthenticated } = useAuth();

  const { data: events = [] } = useQuery<EventWithDetails[]>({
    queryKey: ["/api/events"],
    enabled: isAuthenticated,
    retry: false,
    select: (data) => data.slice(0, 2), // Show only next 2 events
  });

  const formatEventDate = (date: Date) => {
    if (isToday(date)) return "Today";
    if (isTomorrow(date)) return "Tomorrow";
    return format(date, "MMM d");
  };

  return (
    <Card className="animate-fadeIn">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Events</h3>
        
        {events.length === 0 ? (
          <div className="text-center py-6">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600 mb-1">No upcoming events</p>
            <p className="text-xs text-gray-500">Check back soon for new activities!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {events.map((event) => (
              <div key={event.id} className="border-l-4 border-primary pl-4">
                <h4 className="font-medium text-gray-900 mb-1">{event.title}</h4>
                <div className="space-y-1">
                  <div className="flex items-center text-sm text-gray-600">
                    <Clock className="w-4 h-4 mr-2" />
                    <span>
                      {formatEventDate(new Date(event.dateTime))}, {format(new Date(event.dateTime), "h:mm a")}
                    </span>
                  </div>
                  {event.location && (
                    <div className="flex items-center text-sm text-gray-600">
                      <span className="w-4 h-4 mr-2 text-center">📍</span>
                      <span className="truncate">{event.location}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center">
                    <div className="flex -space-x-2">
                      {event.rsvps
                        .filter(rsvp => rsvp.status === 'going')
                        .slice(0, 3)
                        .map((rsvp) => (
                          <img
                            key={rsvp.id}
                            src={rsvp.user.profileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(rsvp.user.firstName + ' ' + rsvp.user.lastName)}&background=6366f1&color=fff`}
                            alt={`${rsvp.user.firstName} ${rsvp.user.lastName}`}
                            className="w-6 h-6 rounded-full border-2 border-white object-cover"
                          />
                        ))}
                    </div>
                    <span className="text-xs text-gray-500 ml-2">
                      {event.attendeeCount > 0 ? (
                        event.attendeeCount > 3 ? `+${event.attendeeCount - 3} more` : `${event.attendeeCount} going`
                      ) : (
                        "No RSVPs yet"
                      )}
                    </span>
                  </div>
                  {event.attendeeCount === 0 && (
                    <span className="text-xs text-emerald-600 font-medium">
                      Be the first to RSVP!
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

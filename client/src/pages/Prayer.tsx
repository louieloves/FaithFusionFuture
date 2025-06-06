import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/Navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { insertPrayerRequestSchema, type PrayerRequestWithDetails, type InsertPrayerRequest } from "@shared/schema";
import { Heart, MessageCircle, Plus, Pause, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Prayer() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const queryClient = useQueryClient();
  const [showCreateDialog, setShowCreateDialog] = useState(false);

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

  const { data: prayerRequests = [], isLoading: requestsLoading } = useQuery<PrayerRequestWithDetails[]>({
    queryKey: ["/api/prayer-requests"],
    enabled: isAuthenticated,
    retry: false,
  });

  const form = useForm<InsertPrayerRequest>({
    resolver: zodResolver(insertPrayerRequestSchema),
    defaultValues: {
      title: "",
      description: "",
      isAnonymous: false,
    },
  });

  const createRequestMutation = useMutation({
    mutationFn: async (data: InsertPrayerRequest) => {
      await apiRequest("POST", "/api/prayer-requests", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/prayer-requests"] });
      setShowCreateDialog(false);
      form.reset();
      toast({
        title: "Success",
        description: "Prayer request submitted successfully!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to submit prayer request. Please try again.",
        variant: "destructive",
      });
    },
  });

  const prayMutation = useMutation({
    mutationFn: async ({ requestId, message }: { requestId: string; message?: string }) => {
      await apiRequest("POST", `/api/prayer-requests/${requestId}/pray`, { message });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/prayer-requests"] });
      toast({
        title: "Prayer Added",
        description: "Thank you for praying! 🙏",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to record prayer. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertPrayerRequest) => {
    createRequestMutation.mutate(data);
  };

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="mobile-nav-safe">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Prayer Requests</h1>
              <p className="text-gray-600 mt-2">Join our community in prayer and support</p>
            </div>
            
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button className="prayer-button">
                  <Plus className="w-4 h-4 mr-2" />
                  New Request
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Submit Prayer Request</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Request Title</FormLabel>
                          <FormControl>
                            <Input placeholder="What can we pray for?" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Details (Optional)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Share more details if you'd like..."
                              rows={3}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="isAnonymous"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Anonymous Request</FormLabel>
                            <div className="text-sm text-gray-600">
                              Your name won't be shown with this request
                            </div>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <div className="flex justify-end space-x-2 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowCreateDialog(false)}
                      >
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={createRequestMutation.isPending}
                        className="prayer-button"
                      >
                        {createRequestMutation.isPending ? "Submitting..." : "Submit Request"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Prayer Requests */}
          {requestsLoading ? (
            <div className="space-y-6">
              {[...Array(4)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : prayerRequests.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Pause className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No prayer requests yet</h3>
                <p className="text-gray-600 mb-4">Be the first to share a prayer request with your community.</p>
                <Button 
                  onClick={() => setShowCreateDialog(true)}
                  className="prayer-button"
                >
                  Submit First Request
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {prayerRequests.map((request) => (
                <Card key={request.id} className="card-hover">
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-4">
                      <img
                        src={
                          request.isAnonymous 
                            ? "https://ui-avatars.com/api/?name=Anonymous&background=6b7280&color=fff"
                            : request.requester.profileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(request.requester.firstName + ' ' + request.requester.lastName)}&background=6366f1&color=fff`
                        }
                        alt={request.isAnonymous ? "Anonymous" : `${request.requester.firstName} ${request.requester.lastName}`}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-semibold text-gray-900">
                            {request.isAnonymous ? "Anonymous" : `${request.requester.firstName} ${request.requester.lastName}`}
                          </h3>
                          <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                            Prayer Request
                          </Badge>
                          <div className="flex items-center text-sm text-gray-500">
                            <Clock className="w-4 h-4 mr-1" />
                            {formatDistanceToNow(new Date(request.createdAt!), { addSuffix: true })}
                          </div>
                        </div>
                        
                        <h4 className="text-lg font-medium text-gray-900 mb-2">{request.title}</h4>
                        
                        {request.description && (
                          <p className="text-gray-700 mb-4">{request.description}</p>
                        )}
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-1 text-sm text-gray-600">
                              <Heart className="w-4 h-4 text-purple-600" />
                              <span>{request.prayerCount} prayers</span>
                            </div>
                            {request.prayers.length > 0 && (
                              <div className="flex items-center space-x-1 text-sm text-gray-600">
                                <MessageCircle className="w-4 h-4" />
                                <span>{request.prayers.length} responses</span>
                              </div>
                            )}
                          </div>
                          
                          <Button 
                            onClick={() => prayMutation.mutate({ requestId: request.id })}
                            disabled={prayMutation.isPending}
                            className="prayer-button interactive-scale"
                          >
                            <Pause className="w-4 h-4 mr-2" />
                            I Prayed For You
                          </Button>
                        </div>

                        {/* Show some recent prayers */}
                        {request.prayers.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-gray-100">
                            <h5 className="text-sm font-medium text-gray-700 mb-2">Recent Prayers:</h5>
                            <div className="space-y-2">
                              {request.prayers.slice(0, 3).map((prayer) => (
                                <div key={prayer.id} className="flex items-start space-x-2">
                                  <img
                                    src={prayer.prayer.profileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(prayer.prayer.firstName + ' ' + prayer.prayer.lastName)}&background=6366f1&color=fff`}
                                    alt={`${prayer.prayer.firstName} ${prayer.prayer.lastName}`}
                                    className="w-6 h-6 rounded-full object-cover"
                                  />
                                  <div className="flex-1">
                                    <div className="text-sm">
                                      <span className="font-medium text-gray-900">
                                        {prayer.prayer.firstName} {prayer.prayer.lastName}
                                      </span>
                                      <span className="text-gray-600"> prayed for you</span>
                                    </div>
                                    {prayer.message && (
                                      <p className="text-sm text-gray-600 mt-1">{prayer.message}</p>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

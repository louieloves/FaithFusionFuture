import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { insertCommentSchema, type PostWithAuthor, type InsertComment } from "@shared/schema";
import { Heart, MessageCircle, Star, Pause, Clock, Send } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface CommunityPostProps {
  post: PostWithAuthor;
}

export default function CommunityPost({ post }: CommunityPostProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [showCommentForm, setShowCommentForm] = useState(false);

  const likeMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/posts/${post.id}/like`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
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
        description: "Failed to like post. Please try again.",
        variant: "destructive",
      });
    },
  });

  const prayMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/posts/${post.id}/pray`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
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
        description: "Failed to add prayer. Please try again.",
        variant: "destructive",
      });
    },
  });

  const commentMutation = useMutation({
    mutationFn: async (data: InsertComment) => {
      await apiRequest("POST", "/api/comments", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setCommentText("");
      setShowCommentForm(false);
      toast({
        title: "Success",
        description: "Comment added successfully!",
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
        description: "Failed to add comment. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleComment = () => {
    if (!commentText.trim() || !user) return;

    const commentData: InsertComment = {
      postId: post.id,
      authorId: user.id,
      content: commentText.trim(),
    };

    commentMutation.mutate(commentData);
  };

  const getCategoryBadge = (category: string) => {
    const badges = {
      announcement: { label: "Announcement", className: "bg-blue-100 text-blue-800" },
      prayer: { label: "Prayer Request", className: "bg-purple-100 text-purple-800" },
      celebration: { label: "Celebration", className: "bg-green-100 text-green-800" },
      devotional: { label: "Devotional", className: "bg-amber-100 text-amber-800" },
      photo: { label: "Photos", className: "bg-pink-100 text-pink-800" },
    };
    return badges[category as keyof typeof badges] || { label: category, className: "bg-gray-100 text-gray-800" };
  };

  const categoryBadge = getCategoryBadge(post.category);

  return (
    <Card className="card-hover animate-fadeIn overflow-hidden">
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <img
            src={post.author.profileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(post.author.firstName + ' ' + post.author.lastName)}&background=6366f1&color=fff`}
            alt={`${post.author.firstName} ${post.author.lastName}`}
            className="w-12 h-12 rounded-full object-cover"
          />
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <h4 className="font-semibold text-gray-900">
                {post.author.firstName} {post.author.lastName}
              </h4>
              <Badge className={categoryBadge.className}>
                {categoryBadge.label}
              </Badge>
              <div className="flex items-center text-sm text-gray-500">
                <Clock className="w-4 h-4 mr-1" />
                {formatDistanceToNow(new Date(post.createdAt!), { addSuffix: true })}
              </div>
            </div>

            {/* Devotional Verse Display */}
            {post.category === "devotional" && post.verseReference && (
              <div className="verse-card p-4 mb-3 rounded-lg">
                <p className="text-lg font-medium text-gray-800 mb-2">
                  {post.content.split('\n')[0]}
                </p>
                <p className="text-sm text-primary font-medium">{post.verseReference}</p>
              </div>
            )}

            {/* Regular Post Content */}
            {post.category !== "devotional" && (
              <p className="text-gray-700 mb-3">{post.content}</p>
            )}

            {/* Additional devotional content */}
            {post.category === "devotional" && post.content.includes('\n') && (
              <p className="text-gray-700 mb-3">
                {post.content.split('\n').slice(1).join('\n')}
              </p>
            )}
          </div>
        </div>

        {/* Media Display */}
        {post.mediaUrls && post.mediaUrls.length > 0 && (
          <div className={`mt-4 ${post.mediaUrls.length === 1 ? 'aspect-video' : 'grid grid-cols-3 gap-1'}`}>
            {post.mediaUrls.slice(0, 3).map((url, index) => (
              <img
                key={index}
                src={url}
                alt={`Post media ${index + 1}`}
                className={`object-cover rounded ${post.mediaUrls!.length === 1 ? 'w-full h-full' : 'aspect-square'}`}
              />
            ))}
          </div>
        )}

        {/* Interaction Buttons */}
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center space-x-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => likeMutation.mutate()}
              disabled={likeMutation.isPending}
              className="flex items-center space-x-2 text-gray-500 hover:text-red-500 transition-colors interactive-scale"
            >
              <Heart className="w-4 h-4" />
              <span className="text-sm">{post.likes} likes</span>
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowComments(!showComments)}
              className="flex items-center space-x-2 text-gray-500 hover:text-blue-500 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span className="text-sm">{post.comments.length} comments</span>
            </Button>

            {post.category === "prayer" && (
              <Button
                onClick={() => prayMutation.mutate()}
                disabled={prayMutation.isPending}
                className="prayer-button text-sm px-4 py-2 interactive-scale"
              >
                <Pause className="w-4 h-4 mr-2" />
                I Prayed For You
              </Button>
            )}

            {post.category === "devotional" && (
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center space-x-2 star-button transition-colors"
              >
                <Star className="w-4 h-4" />
                <span className="text-sm">Give Star</span>
              </Button>
            )}
          </div>

          {post.category === "prayer" && (
            <div className="text-sm text-purple-600 font-medium">
              {post.prayerCount} prayers
            </div>
          )}
        </div>

        {/* Comments Section */}
        {showComments && (
          <div className="mt-4 pt-4 border-t border-gray-100 space-y-4">
            {post.comments.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-4">
                No comments yet. Be the first to share your thoughts!
              </p>
            ) : (
              <div className="space-y-3">
                {post.comments.map((comment) => (
                  <div key={comment.id} className="flex items-start space-x-3">
                    <img
                      src={comment.author.profileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(comment.author.firstName + ' ' + comment.author.lastName)}&background=6366f1&color=fff`}
                      alt={`${comment.author.firstName} ${comment.author.lastName}`}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div className="flex-1 bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-medium text-sm text-gray-900">
                          {comment.author.firstName} {comment.author.lastName}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatDistanceToNow(new Date(comment.createdAt!), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Comment Form */}
            {!showCommentForm ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCommentForm(true)}
                className="w-full"
              >
                Add a comment...
              </Button>
            ) : (
              <div className="flex items-start space-x-3">
                <img
                  src={user?.profileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent((user?.firstName || '') + ' ' + (user?.lastName || ''))}&background=6366f1&color=fff`}
                  alt="Your profile"
                  className="w-8 h-8 rounded-full object-cover"
                />
                <div className="flex-1 space-y-2">
                  <Textarea
                    placeholder="Write a comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    rows={2}
                    className="resize-none"
                  />
                  <div className="flex justify-end space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowCommentForm(false);
                        setCommentText("");
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleComment}
                      disabled={commentMutation.isPending || !commentText.trim()}
                      className="bg-primary hover:bg-primary/90"
                    >
                      <Send className="w-4 h-4 mr-2" />
                      {commentMutation.isPending ? "Posting..." : "Post"}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

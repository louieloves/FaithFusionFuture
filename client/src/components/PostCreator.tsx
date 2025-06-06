import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { insertPostSchema, type InsertPost } from "@shared/schema";
import { Image, Calendar, Pause, Send } from "lucide-react";

export default function PostCreator() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<string>("");
  const [verseReference, setVerseReference] = useState("");

  const createPostMutation = useMutation({
    mutationFn: async (data: InsertPost) => {
      await apiRequest("POST", "/api/posts", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setContent("");
      setCategory("");
      setVerseReference("");
      toast({
        title: "Success",
        description: "Your post has been shared!",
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
        description: "Failed to create post. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!content.trim() || !category) {
      toast({
        title: "Incomplete",
        description: "Please add content and select a category.",
        variant: "destructive",
      });
      return;
    }

    const postData: InsertPost = {
      content: content.trim(),
      category,
      authorId: user!.id,
      ...(verseReference && { verseReference }),
    };

    createPostMutation.mutate(postData);
  };

  if (!user) return null;

  return (
    <Card className="animate-fadeIn">
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <img
            src={user.profileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.firstName + ' ' + user.lastName)}&background=6366f1&color=fff`}
            alt="Your profile"
            className="w-10 h-10 rounded-full object-cover"
          />
          <div className="flex-1 space-y-3">
            <div className="flex space-x-2">
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="announcement">📢 Announcement</SelectItem>
                  <SelectItem value="prayer">🙏 Prayer Request</SelectItem>
                  <SelectItem value="celebration">🎉 Celebration</SelectItem>
                  <SelectItem value="devotional">📖 Devotional</SelectItem>
                  <SelectItem value="photo">📸 Photos</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Textarea
              placeholder="Share what's on your heart..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="resize-none focus:ring-2 focus:ring-primary focus:border-transparent"
              rows={3}
            />

            {category === "devotional" && (
              <Input
                placeholder="Bible verse reference (e.g., John 3:16)"
                value={verseReference}
                onChange={(e) => setVerseReference(e.target.value)}
                className="focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            )}

            <div className="flex justify-between items-center">
              <div className="flex space-x-2">
                <Button variant="ghost" size="sm" className="text-gray-500 hover:text-gray-700">
                  <Image className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" className="text-gray-500 hover:text-gray-700">
                  <Calendar className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" className="text-gray-500 hover:text-gray-700">
                  <Pause className="w-4 h-4" />
                </Button>
              </div>
              <Button
                onClick={handleSubmit}
                disabled={createPostMutation.isPending || !content.trim() || !category}
                className="bg-primary hover:bg-primary/90 text-white interactive-scale"
              >
                {createPostMutation.isPending ? (
                  "Sharing..."
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Share
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

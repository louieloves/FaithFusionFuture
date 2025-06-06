import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Pause, Calendar } from "lucide-react";
import PostCreator from "./PostCreator";

export default function QuickActions() {
  const [showPostDialog, setShowPostDialog] = useState(false);

  return (
    <Card className="animate-fadeIn">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="space-y-3">
          <Dialog open={showPostDialog} onOpenChange={setShowPostDialog}>
            <DialogTrigger asChild>
              <Button className="w-full bg-primary hover:bg-primary/90 text-white interactive-scale">
                <Plus className="w-4 h-4 mr-2" />
                New Post
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Post</DialogTitle>
              </DialogHeader>
              <div className="mt-4">
                <PostCreator />
              </div>
            </DialogContent>
          </Dialog>

          <Button 
            className="w-full prayer-button interactive-scale"
            onClick={() => window.location.href = '/prayer'}
          >
            <Pause className="w-4 h-4 mr-2" />
            Prayer Request
          </Button>
          
          <Button 
            className="w-full bg-accent hover:bg-accent/90 text-white interactive-scale"
            onClick={() => window.location.href = '/events'}
          >
            <Calendar className="w-4 h-4 mr-2" />
            Create Event
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

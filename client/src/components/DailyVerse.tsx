import { Card, CardContent } from "@/components/ui/card";
import { BookOpen } from "lucide-react";

export default function DailyVerse() {
  // In a real implementation, this would fetch from a Bible API or database
  const dailyVerse = {
    text: "Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.",
    reference: "Joshua 1:9",
  };

  return (
    <Card className="gradient-bg text-white animate-fadeIn">
      <CardContent className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <BookOpen className="w-5 h-5" />
          <h3 className="text-lg font-semibold">Daily Verse</h3>
        </div>
        <blockquote className="text-lg font-medium mb-3 leading-relaxed">
          "{dailyVerse.text}"
        </blockquote>
        <cite className="text-primary-100 text-sm font-medium">
          {dailyVerse.reference}
        </cite>
      </CardContent>
    </Card>
  );
}

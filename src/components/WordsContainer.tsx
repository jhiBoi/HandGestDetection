import { Card } from "@/components/ui/card";

export const WordsContainer = () => {
  return (
    <Card className="h-full p-6 bg-card border-border shadow-[var(--shadow-card)] transition-[var(--transition-smooth)]">
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-foreground">Words Container</h2>
        <div className="space-y-3 text-muted-foreground">
          <p>
            This is your words container on the left side. You can add any text,
            instructions, or content here.
          </p>
          <p>
            The container is responsive and will stack on top of the webcam feed
            on mobile devices for better usability.
          </p>
          <div className="mt-6 p-4 bg-secondary rounded-lg">
            <p className="text-sm text-secondary-foreground font-medium">
              💡 Tip: This space can be used for displaying captions, transcriptions,
              or any dynamic text content you need!
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
};

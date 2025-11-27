import { Card } from "@/components/ui/card";

export const WordsContainer = () => {
  return (
    <Card className="h-full p-6 bg-card border-border shadow-[var(--shadow-card)] transition-[var(--transition-smooth)]">
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-foreground">Words Container</h2>
        <div className="space-y-3 text-muted-foreground">
          <p>
            
          </p>
          <p>
            
          </p>
          <div className="mt-6 p-4 bg-secondary rounded-lg">
            <p className="text-sm text-secondary-foreground font-medium">
              
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
};

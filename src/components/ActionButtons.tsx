import { Button } from "@/components/ui/button";
import { Zap } from "lucide-react";

export const ActionButtons = () => {
  const handleButton1 = () => {
    console.log("Button 1 clicked");
  };

  const handleButton2 = () => {
    console.log("Button 2 clicked");
  };

  const handleButton3 = () => {
    console.log("Button 3 clicked");
  };

  return (
    <div className="flex flex-wrap gap-4 justify-center">
      <Button
        onClick={handleButton1}
        variant="outline"
        size="lg"
        className="border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-[var(--transition-smooth)]"
      >
        <Zap className="mr-2 h-4 w-4" />
        Action 1
      </Button>
      <Button
        onClick={handleButton2}
        variant="outline"
        size="lg"
        className="border-accent text-accent hover:bg-accent hover:text-accent-foreground transition-[var(--transition-smooth)]"
      >
        <Zap className="mr-2 h-4 w-4" />
        Action 2
      </Button>
      <Button
        onClick={handleButton3}
        variant="outline"
        size="lg"
        className="border-secondary-foreground text-secondary-foreground hover:bg-secondary hover:text-secondary-foreground transition-[var(--transition-smooth)]"
      >
        <Zap className="mr-2 h-4 w-4" />
        Action 3
      </Button>
    </div>
  );
};

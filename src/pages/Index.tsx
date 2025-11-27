import { WebcamFeed } from "@/components/WebcamFeed";
import { WordsContainer } from "@/components/WordsContainer";
import { ActionButtons } from "@/components/ActionButtons";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <header className="text-center space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground">
            Webcam Interface
          </h1>
          <p className="text-muted-foreground text-lg">
            Your responsive camera application
          </p>
        </header>

        {/* Desktop Layout - Three Panel Resizable */}
        <div className="hidden lg:block">
          <ResizablePanelGroup direction="horizontal" className="h-[600px] rounded-lg border border-border">
            {/* Left Words Container */}
            <ResizablePanel defaultSize={25} minSize={15}>
              <div className="h-full p-4">
                <WordsContainer />
              </div>
            </ResizablePanel>
            
            <ResizableHandle withHandle />
            
            {/* Center Webcam Feed */}
            <ResizablePanel defaultSize={50} minSize={30}>
              <div className="h-full p-4 flex flex-col">
                <WebcamFeed />
                <div className="mt-4">
                  <ActionButtons />
                </div>
              </div>
            </ResizablePanel>
            
            <ResizableHandle withHandle />
            
            {/* Right Words Container */}
            <ResizablePanel defaultSize={25} minSize={15}>
              <div className="h-full p-4">
                <WordsContainer />
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>

        {/* Mobile Layout - Stacked */}
        <div className="lg:hidden space-y-6">
          {/* Webcam Feed on Top */}
          <div className="space-y-4">
            <WebcamFeed />
            <ActionButtons />
          </div>
          
          {/* Two Word Containers Below - Side by Side */}
          <div className="grid grid-cols-2 gap-4">
            <WordsContainer />
            <WordsContainer />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;

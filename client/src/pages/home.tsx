import { useState } from "react";
import { WorksheetConfig } from "@shared/schema";
import { ConfigurationPanel } from "@/components/configuration-panel";
import { WorksheetPreview } from "@/components/worksheet-preview";
import { Info, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function Home() {
  const [config, setConfig] = useState<WorksheetConfig>({
    minTable: 2,
    maxTable: 5,
    problemCount: "30",
    orderType: "random",
    includeAnswerKey: false,
    layout: "horizontal",
    fontSize: "medium",
    operations: ["multiplication"],
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">
              Multiplication Worksheet Generator
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  data-testid="button-about"
                  aria-label="About"
                >
                  <Info className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Generate printable multiplication worksheets</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  data-testid="button-settings"
                  aria-label="Settings"
                >
                  <Settings className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Settings</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </header>

      <main className="flex-1 container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <ConfigurationPanel config={config} onConfigChange={setConfig} />
          </div>
          <div>
            <WorksheetPreview config={config} />
          </div>
        </div>
      </main>

      <footer className="border-t py-6 md:py-8">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} Multiplication Worksheet Generator</p>
            <div className="flex gap-4">
              <a
                href="#"
                className="hover:text-foreground transition-colors"
                data-testid="link-github"
              >
                GitHub
              </a>
              <a
                href="#"
                className="hover:text-foreground transition-colors"
                data-testid="link-privacy"
              >
                Privacy
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

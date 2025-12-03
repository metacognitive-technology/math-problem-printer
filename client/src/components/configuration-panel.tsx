import { WorksheetConfig } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Download, Eye, FileText, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

interface ConfigurationPanelProps {
  config: WorksheetConfig;
  onConfigChange: (config: WorksheetConfig) => void;
}

export function ConfigurationPanel({
  config,
  onConfigChange,
}: ConfigurationPanelProps) {
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const { toast } = useToast();

  const generatePdfMutation = useMutation({
    mutationFn: async (worksheetConfig: WorksheetConfig) => {
      const response = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(worksheetConfig),
      });

      if (!response.ok) {
        throw new Error("Failed to generate PDF");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `multiplication-worksheet-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      return true;
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Your worksheet PDF has been downloaded.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate PDF. Please try again.",
        variant: "destructive",
      });
    },
  });

  const generateAnswerKeyMutation = useMutation({
    mutationFn: async (worksheetConfig: WorksheetConfig) => {
      const response = await fetch("/api/generate-answer-key", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(worksheetConfig),
      });

      if (!response.ok) {
        throw new Error("Failed to generate answer key PDF");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `answer-key-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      return true;
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Your answer key PDF has been downloaded.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate answer key. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleGeneratePdf = () => {
    generatePdfMutation.mutate(config);
  };

  const handleGenerateAnswerKey = () => {
    generateAnswerKeyMutation.mutate(config);
  };

  const updateConfig = (updates: Partial<WorksheetConfig>) => {
    onConfigChange({ ...config, ...updates });
  };

  const handleMinTableChange = (value: number[]) => {
    const newMin = value[0];
    updateConfig({
      minTable: newMin,
      maxTable: Math.max(newMin, config.maxTable),
    });
  };

  const handleMaxTableChange = (value: number[]) => {
    const newMax = value[0];
    updateConfig({
      maxTable: newMax,
      minTable: Math.min(newMax, config.minTable),
    });
  };

  const problemDescription = `Generating ${config.problemCount} problems from ${config.minTable}×1 to ${config.maxTable}×12`;

  return (
    <Card className="border-card-border" data-testid="card-configuration">
      <CardHeader className="space-y-1 pb-4">
        <CardTitle className="text-2xl font-semibold">
          Configure Worksheet
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Customize your multiplication practice sheet
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="min-table"
                className="text-sm font-medium uppercase tracking-wide"
              >
                Minimum Times Table
              </Label>
              <span
                className="text-sm font-semibold text-primary"
                data-testid="text-min-table"
              >
                {config.minTable}
              </span>
            </div>
            <Slider
              id="min-table"
              min={1}
              max={12}
              step={1}
              value={[config.minTable]}
              onValueChange={handleMinTableChange}
              className="w-full"
              data-testid="slider-min-table"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="max-table"
                className="text-sm font-medium uppercase tracking-wide"
              >
                Maximum Times Table
              </Label>
              <span
                className="text-sm font-semibold text-primary"
                data-testid="text-max-table"
              >
                {config.maxTable}
              </span>
            </div>
            <Slider
              id="max-table"
              min={1}
              max={12}
              step={1}
              value={[config.maxTable]}
              onValueChange={handleMaxTableChange}
              className="w-full"
              data-testid="slider-max-table"
            />
          </div>
        </div>

        <div className="space-y-3">
          <Label className="text-sm font-medium uppercase tracking-wide">
            Number of Problems
          </Label>
          <RadioGroup
            value={config.problemCount}
            onValueChange={(value) =>
              updateConfig({
                problemCount: value as WorksheetConfig["problemCount"],
              })
            }
            className="grid grid-cols-2 gap-3"
            data-testid="radio-group-problem-count"
          >
            {["10", "20", "30", "50"].map((count) => (
              <div key={count} className="flex items-center">
                <RadioGroupItem
                  value={count}
                  id={`count-${count}`}
                  className="peer sr-only"
                  data-testid={`radio-count-${count}`}
                />
                <Label
                  htmlFor={`count-${count}`}
                  className="flex flex-1 items-center justify-center rounded-md border-2 border-muted bg-card px-3 py-3 hover-elevate active-elevate-2 cursor-pointer peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 transition-all"
                >
                  <span className="font-medium">{count}</span>
                </Label>
              </div>
            ))}
          </RadioGroup>
          
          {config.problemCount === "50" && config.layout === "vertical" && (
            <Alert className="mt-3" data-testid="alert-vertical-limit">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Vertical layout is limited to 40 problems per page. Your PDF will contain 40 problems.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <div className="space-y-3">
          <Label className="text-sm font-medium uppercase tracking-wide">
            Problem Order
          </Label>
          <div className="flex items-center justify-between p-4 rounded-lg border bg-card hover-elevate">
            <div className="space-y-0.5">
              <Label
                htmlFor="order-toggle"
                className="text-base font-medium cursor-pointer"
              >
                {config.orderType === "random" ? "Random" : "Sequential"}
              </Label>
              <p className="text-sm text-muted-foreground">
                {config.orderType === "random"
                  ? "Problems appear in random order"
                  : "Problems appear in sequential order"}
              </p>
            </div>
            <Switch
              id="order-toggle"
              checked={config.orderType === "random"}
              onCheckedChange={(checked) =>
                updateConfig({ orderType: checked ? "random" : "sequential" })
              }
              data-testid="switch-order-type"
            />
          </div>
        </div>

        <Collapsible open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen}>
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              className="w-full justify-between"
              data-testid="button-toggle-advanced"
            >
              <span className="text-sm font-medium uppercase tracking-wide">
                Advanced Options
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${
                  isAdvancedOpen ? "rotate-180" : ""
                }`}
              />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-4 pt-4">
            <div className="space-y-3">
              <Label className="text-sm font-medium uppercase tracking-wide">
                Operations
              </Label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: "addition", label: "Addition (+)", symbol: "+" },
                  { value: "subtraction", label: "Subtraction (−)", symbol: "−" },
                  { value: "multiplication", label: "Multiplication (×)", symbol: "×" },
                  { value: "division", label: "Division (÷)", symbol: "÷" },
                ].map((op) => (
                  <div key={op.value} className="flex items-center space-x-2">
                    <Checkbox
                      id={`op-${op.value}`}
                      checked={config.operations.includes(op.value as any)}
                      onCheckedChange={(checked) => {
                        const newOps = checked
                          ? [...config.operations, op.value as any]
                          : config.operations.filter((o) => o !== op.value);
                        if (newOps.length > 0) {
                          updateConfig({ operations: newOps as any });
                        }
                      }}
                      data-testid={`checkbox-op-${op.value}`}
                    />
                    <Label
                      htmlFor={`op-${op.value}`}
                      className="text-sm font-medium cursor-pointer"
                    >
                      {op.symbol}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Checkbox
                id="answer-key"
                checked={config.includeAnswerKey}
                onCheckedChange={(checked) =>
                  updateConfig({ includeAnswerKey: checked as boolean })
                }
                data-testid="checkbox-answer-key"
              />
              <Label
                htmlFor="answer-key"
                className="text-sm font-medium cursor-pointer"
              >
                Include answer key
              </Label>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="layout"
                className="text-sm font-medium uppercase tracking-wide"
              >
                Problem Layout
              </Label>
              <Select
                value={config.layout}
                onValueChange={(value) =>
                  updateConfig({
                    layout: value as WorksheetConfig["layout"],
                  })
                }
              >
                <SelectTrigger
                  id="layout"
                  className="w-full"
                  data-testid="select-layout"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="horizontal">
                    Horizontal (3 × 4 = ___)
                  </SelectItem>
                  <SelectItem value="vertical">
                    Vertical (stacked)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="font-size"
                className="text-sm font-medium uppercase tracking-wide"
              >
                Font Size
              </Label>
              <Select
                value={config.fontSize}
                onValueChange={(value) =>
                  updateConfig({
                    fontSize: value as WorksheetConfig["fontSize"],
                  })
                }
              >
                <SelectTrigger
                  id="font-size"
                  className="w-full"
                  data-testid="select-font-size"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Small</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="large">Large</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CollapsibleContent>
        </Collapsible>

        <div className="pt-2 space-y-3">
          <p
            className="text-sm text-muted-foreground text-center"
            data-testid="text-problem-description"
          >
            {problemDescription}
          </p>
          <Button
            onClick={handleGeneratePdf}
            disabled={generatePdfMutation.isPending}
            className="w-full h-12 text-base font-semibold"
            size="lg"
            data-testid="button-generate-pdf"
          >
            {generatePdfMutation.isPending ? (
              <>
                <div className="h-4 w-4 mr-2 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Download className="mr-2 h-5 w-5" />
                Generate & Download PDF
              </>
            )}
          </Button>
          {config.includeAnswerKey && (
            <Button
              onClick={handleGenerateAnswerKey}
              disabled={generateAnswerKeyMutation.isPending}
              variant="outline"
              className="w-full h-12"
              data-testid="button-generate-answer-key"
            >
              {generateAnswerKeyMutation.isPending ? (
                <>
                  <div className="h-4 w-4 mr-2 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <FileText className="mr-2 h-5 w-5" />
                  Download Answer Key Only
                </>
              )}
            </Button>
          )}
          <Button
            variant="outline"
            className="w-full h-12 sm:hidden"
            data-testid="button-preview"
          >
            <Eye className="mr-2 h-5 w-5" />
            Preview Worksheet
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

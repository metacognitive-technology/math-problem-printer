import { WorksheetConfig, Problem, OperationType } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useState, useMemo } from "react";
import { ZoomIn, ZoomOut, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface WorksheetPreviewProps {
  config: WorksheetConfig;
}

export function WorksheetPreview({ config }: WorksheetPreviewProps) {
  const [zoom, setZoom] = useState<"fit" | "actual">("fit");

  const problems = useMemo(() => {
    return generateProblems(config);
  }, [config]);

  const fontSizeClass = {
    small: "text-worksheet-sm",
    medium: "text-worksheet-md",
    large: "text-worksheet-lg",
  }[config.fontSize];

  const gridCols = parseInt(config.problemCount) <= 20 ? 2 : 3;

  return (
    <div className="space-y-4" data-testid="worksheet-preview">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Worksheet Preview</h2>
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setZoom(zoom === "fit" ? "actual" : "fit")}
                data-testid="button-zoom"
                aria-label={zoom === "fit" ? "Zoom to actual size" : "Fit to width"}
              >
                {zoom === "fit" ? (
                  <ZoomIn className="h-5 w-5" />
                ) : (
                  <ZoomOut className="h-5 w-5" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {zoom === "fit" ? "Zoom to actual size" : "Fit to width"}
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                data-testid="button-download-preview"
                aria-label="Download worksheet"
              >
                <Download className="h-5 w-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Download worksheet</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <Card
        className="bg-white border-2 border-dashed border-border shadow-lg overflow-hidden"
        style={{
          aspectRatio: zoom === "fit" ? "8.5 / 11" : undefined,
          maxWidth: zoom === "actual" ? "8.5in" : "100%",
        }}
      >
        <div className="p-8 sm:p-12 space-y-8 font-mono">
          <div className="space-y-6 border-b-2 border-dashed border-border pb-6">
            <h3 className="text-2xl font-bold text-center text-foreground">
              Multiplication Practice
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="font-semibold">Name:</span>
                <div className="flex-1 border-b-2 border-dotted border-muted-foreground/30 h-6" />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">Date:</span>
                <div className="flex-1 border-b-2 border-dotted border-muted-foreground/30 h-6" />
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold">Score:</span>
              <div className="w-24 border-b-2 border-dotted border-muted-foreground/30 h-6" />
              <span className="text-muted-foreground">/ {config.problemCount}</span>
            </div>
          </div>

          <div
            className={`grid gap-6 ${fontSizeClass}`}
            style={{
              gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`,
            }}
            data-testid="problems-grid"
          >
            {problems.map((problem, index) => {
              const symbol = getOperationSymbol(problem.operation);
              return (
                <div
                  key={index}
                  className="flex items-center gap-2"
                  data-testid={`problem-${index}`}
                >
                  {config.layout === "horizontal" ? (
                    <>
                      <span className="text-muted-foreground font-medium min-w-[2ch] text-right">
                        {index + 1}.
                      </span>
                      <span className="font-semibold">{problem.operand1}</span>
                      <span className="text-muted-foreground">{symbol}</span>
                      <span className="font-semibold">{problem.operand2}</span>
                      <span className="text-muted-foreground">=</span>
                      <div className="border-b-2 border-dotted border-muted-foreground/50 min-w-[3ch] h-6" />
                    </>
                  ) : (
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-muted-foreground text-xs font-medium self-start">
                        {index + 1}.
                      </span>
                      <div className="text-right space-y-0.5">
                        <div className="font-semibold">
                          {problem.operand1}
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-muted-foreground">{symbol}</span>
                          <span className="font-semibold">
                            {problem.operand2}
                          </span>
                        </div>
                        <div className="border-t-2 border-muted-foreground/70 pt-1 min-w-[4ch]">
                          <div className="h-5" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="text-center text-xs text-muted-foreground pt-8 border-t-2 border-dashed border-border">
            Page 1
          </div>
        </div>
      </Card>

      {config.includeAnswerKey && (
        <Card className="bg-muted/30 border-2 border-dashed border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Answer Key</CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className="grid gap-3 text-sm font-mono"
              style={{
                gridTemplateColumns: `repeat(${Math.min(5, gridCols + 2)}, minmax(0, 1fr))`,
              }}
            >
              {problems.map((problem, index) => (
                <div
                  key={index}
                  className="flex items-center gap-1.5"
                  data-testid={`answer-${index}`}
                >
                  <span className="text-muted-foreground font-medium">
                    {index + 1}.
                  </span>
                  <span className="font-semibold text-foreground">
                    {problem.answer}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function getOperationSymbol(op: OperationType): string {
  const symbols = {
    addition: "+",
    subtraction: "−",
    multiplication: "×",
    division: "÷",
  };
  return symbols[op];
}

function generateProblems(config: WorksheetConfig): Problem[] {
  const { minTable, maxTable, problemCount, orderType, operations } = config;
  const count = parseInt(problemCount);
  const problems: Problem[] = [];

  const tables: number[] = [];
  for (let i = minTable; i <= maxTable; i++) {
    tables.push(i);
  }

  const seededRandom = createSeededRandom(
    minTable * 1000 + maxTable * 100 + count
  );

  if (orderType === "sequential") {
    let problemsGenerated = 0;
    let operandIndex = 0;
    let opIndex = 0;

    while (problemsGenerated < count) {
      for (const table of tables) {
        if (problemsGenerated >= count) break;
        const operation = operations[opIndex % operations.length];
        const operand2 = (operandIndex % 12) + 1;
        
        const problem = createProblem(table, operand2, operation);
        if (problem) {
          problems.push(problem);
          problemsGenerated++;
        }
        
        opIndex++;
      }
      operandIndex++;
    }
  } else {
    for (let i = 0; i < count; i++) {
      const operation = operations[Math.floor(seededRandom() * operations.length)];
      const operand1 = tables[Math.floor(seededRandom() * tables.length)];
      const operand2 = Math.floor(seededRandom() * 12) + 1;
      
      const problem = createProblem(operand1, operand2, operation);
      if (problem) {
        problems.push(problem);
      }
    }
  }

  return problems;
}

function createProblem(operand1: number, operand2: number, operation: OperationType): Problem | null {
  let answer: number;
  
  switch (operation) {
    case "addition":
      answer = operand1 + operand2;
      break;
    case "subtraction":
      if (operand1 < operand2) {
        [operand1, operand2] = [operand2, operand1];
      }
      answer = operand1 - operand2;
      break;
    case "multiplication":
      answer = operand1 * operand2;
      break;
    case "division":
      answer = operand1;
      operand1 = operand1 * operand2;
      break;
    default:
      return null;
  }
  
  return {
    operand1,
    operand2,
    operation,
    answer,
  };
}

function createSeededRandom(seed: number) {
  let value = seed;
  return function () {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

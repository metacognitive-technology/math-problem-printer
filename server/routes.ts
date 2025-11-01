import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { worksheetConfigSchema, type WorksheetConfig, type Problem, type OperationType } from "@shared/schema";
import PDFDocument from "pdfkit";

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/generate-answer-key", async (req, res) => {
    try {
      const config = worksheetConfigSchema.parse(req.body);
      const problems = generateProblems(config);

      const doc = new PDFDocument({
        size: "LETTER",
        margins: {
          top: 72,
          bottom: 72,
          left: 72,
          right: 72,
        },
        bufferPages: true,
      });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="answer-key-${Date.now()}.pdf"`
      );

      doc.pipe(res);

      doc.fontSize(18).font("Helvetica-Bold").text("Answer Key", {
        align: "center",
      });

      doc.moveDown(0.5);
      doc.fontSize(12).font("Helvetica").text(`${config.problemCount} Problems: ${config.minTable}×1 to ${config.maxTable}×12`, {
        align: "center",
      });

      doc.moveDown(1.5);
      doc.fontSize(10).font("Courier");

      const answersPerRow = 5;
      let answerCurrentY = doc.y;
      let answerCurrentRow = 0;
      const answerRowHeight = 20;
      const answerMaxY = doc.page.height - 100;

      problems.forEach((problem, index) => {
        const col = index % answersPerRow;
        const x = 72 + col * 100;
        const y = answerCurrentY + answerCurrentRow * answerRowHeight;

        // Check if the entire answer (including its height) will fit on the page
        if (y + answerRowHeight > answerMaxY) {
          doc.addPage();
          answerCurrentY = 72;
          answerCurrentRow = 0;
        }

        const actualY = answerCurrentY + answerCurrentRow * answerRowHeight;
        doc.text(`${index + 1}. ${problem.answer}`, x, actualY);

        if (col === answersPerRow - 1) {
          answerCurrentRow++;
        }
      });

      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);
        doc
          .fontSize(8)
          .font("Helvetica")
          .text(`Page ${i + 1}`, 72, doc.page.height - 50, {
            align: "center",
            width: doc.page.width - 144,
          });
      }

      doc.end();
    } catch (error) {
      console.error("Error generating answer key PDF:", error);
      res.status(400).json({ error: "Failed to generate answer key PDF" });
    }
  });

  app.post("/api/generate-pdf", async (req, res) => {
    try {
      const config = worksheetConfigSchema.parse(req.body);
      const problems = generateProblems(config);

      const doc = new PDFDocument({
        size: "LETTER",
        margins: {
          top: 72,
          bottom: 72,
          left: 72,
          right: 72,
        },
        bufferPages: true,
      });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="multiplication-worksheet-${Date.now()}.pdf"`
      );

      doc.pipe(res);

      const fontSize = {
        small: 10,
        medium: 12,
        large: 14,
      }[config.fontSize];

      doc.fontSize(18).font("Helvetica-Bold").text("Multiplication Practice", {
        align: "center",
      });

      doc.moveDown(1);

      const yStart = doc.y;
      doc.fontSize(10).font("Helvetica");
      doc.text("Name: ___________________________", 72, yStart);
      doc.text("Date: ___________________________", 350, yStart);

      doc.moveDown(0.5);
      doc.text(`Score: _______ / ${config.problemCount}`, 72, doc.y);

      doc.moveDown(1.5);

      let currentY = doc.y;
      const pageWidth = doc.page.width - 144;
      const problemsPerRow = parseInt(config.problemCount) <= 20 ? 2 : 3;
      const columnWidth = pageWidth / problemsPerRow;
      const rowHeight = config.layout === "vertical" ? 60 : 35;
      const maxY = doc.page.height - 100;

      doc.fontSize(fontSize).font("Courier");

      let currentRow = 0;

      problems.forEach((problem, index) => {
        const col = index % problemsPerRow;
        const x = 72 + col * columnWidth;
        const y = currentY + currentRow * rowHeight;

        // Check if the entire problem (including its height) will fit on the page
        if (y + rowHeight > maxY) {
          doc.addPage();
          currentY = 72;
          currentRow = 0;
        }

        const actualY = currentY + currentRow * rowHeight;
        drawProblem(doc, problem, index, x, actualY, config, fontSize);

        if (col === problemsPerRow - 1) {
          currentRow++;
        }
      });

      if (config.includeAnswerKey) {
        doc.addPage();
        doc.fontSize(16).font("Helvetica-Bold").text("Answer Key", {
          align: "center",
        });

        doc.moveDown(1);
        doc.fontSize(10).font("Courier");

        const answersPerRow = 5;
        let answerCurrentY = doc.y;
        let answerCurrentRow = 0;
        const answerRowHeight = 20;
        const answerMaxY = doc.page.height - 100;

        problems.forEach((problem, index) => {
          const col = index % answersPerRow;
          const x = 72 + col * 100;
          const y = answerCurrentY + answerCurrentRow * answerRowHeight;

          // Check if the entire answer (including its height) will fit on the page
          if (y + answerRowHeight > answerMaxY) {
            doc.addPage();
            answerCurrentY = 72;
            answerCurrentRow = 0;
          }

          const actualY = answerCurrentY + answerCurrentRow * answerRowHeight;
          doc.text(`${index + 1}. ${problem.answer}`, x, actualY);

          if (col === answersPerRow - 1) {
            answerCurrentRow++;
          }
        });
      }

      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);
        doc
          .fontSize(8)
          .font("Helvetica")
          .text(`Page ${i + 1}`, 72, doc.page.height - 50, {
            align: "center",
            width: doc.page.width - 144,
          });
      }

      doc.end();
    } catch (error) {
      console.error("Error generating PDF:", error);
      res.status(400).json({ error: "Failed to generate PDF" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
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

function drawProblem(
  doc: typeof PDFDocument.prototype,
  problem: Problem,
  index: number,
  x: number,
  y: number,
  config: WorksheetConfig,
  fontSize: number
) {
  const symbol = getOperationSymbol(problem.operation);
  
  if (config.layout === "horizontal") {
    doc.text(`${index + 1}. ${problem.operand1} ${symbol} ${problem.operand2} = _______`, x, y);
  } else {
    doc.text(`${index + 1}.`, x, y);
    doc.text(`  ${problem.operand1}`, x + 15, y + 12, { align: "right", width: 40 });
    doc.text(`${symbol} ${problem.operand2}`, x + 15, y + 24, { align: "right", width: 40 });
    doc.moveTo(x + 15, y + 38).lineTo(x + 60, y + 38).stroke();
  }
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

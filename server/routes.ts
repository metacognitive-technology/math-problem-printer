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

      const problemCount = parseInt(config.problemCount);
      const answersPerRow = 5;
      const answerCurrentY = doc.y;
      const totalAnswerRows = Math.ceil(problemCount / answersPerRow);
      const answerAvailableHeight = doc.page.height - answerCurrentY - 100;
      const answerRowHeight = Math.min(20, answerAvailableHeight / totalAnswerRows);

      problems.forEach((problem, index) => {
        const row = Math.floor(index / answersPerRow);
        const col = index % answersPerRow;
        const x = 72 + col * 100;
        const y = answerCurrentY + row * answerRowHeight;
        
        doc.text(`${index + 1}. ${problem.answer}`, x, y);
      });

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
      const leftMargin = 72;
      const rightMargin = 72;
      const pageWidth = doc.page.width - leftMargin - rightMargin;
      const availableHeight = doc.page.height - currentY - 80;
      
      // Fixed 3 columns with decent margins
      const problemCount = parseInt(config.problemCount);
      const problemsPerRow = 3;
      const columnGap = 30;
      const columnWidth = (pageWidth - (problemsPerRow - 1) * columnGap) / problemsPerRow;
      
      const totalRows = Math.ceil(problemCount / problemsPerRow);
      const baseRowHeight = config.layout === "vertical" ? 65 : 30;
      const rowHeight = Math.min(baseRowHeight, availableHeight / totalRows);

      doc.fontSize(fontSize).font("Courier");

      problems.forEach((problem, index) => {
        const row = Math.floor(index / problemsPerRow);
        const col = index % problemsPerRow;
        const x = leftMargin + col * (columnWidth + columnGap);
        const y = currentY + row * rowHeight;

        drawProblem(doc, problem, index, x, y, config, fontSize, columnWidth);
      });

      if (config.includeAnswerKey) {
        doc.addPage();
        doc.fontSize(16).font("Helvetica-Bold").text("Answer Key", {
          align: "center",
        });

        doc.moveDown(1);
        doc.fontSize(10).font("Courier");

        const answersPerRow = 5;
        const answerCurrentY = doc.y;
        const totalAnswerRows = Math.ceil(problemCount / answersPerRow);
        const answerAvailableHeight = doc.page.height - answerCurrentY - 100;
        const answerRowHeight = Math.min(20, answerAvailableHeight / totalAnswerRows);

        problems.forEach((problem, index) => {
          const row = Math.floor(index / answersPerRow);
          const col = index % answersPerRow;
          const x = 72 + col * 100;
          const y = answerCurrentY + row * answerRowHeight;
          
          doc.text(`${index + 1}. ${problem.answer}`, x, y);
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
  fontSize: number,
  columnWidth: number = 120
) {
  const symbol = getOperationSymbol(problem.operation);
  
  if (config.layout === "horizontal") {
    doc.text(`${index + 1}. ${problem.operand1} ${symbol} ${problem.operand2} = _______`, x, y);
  } else {
    // Right-justify vertical problems within the column
    const problemWidth = 50;
    const rightX = x + columnWidth - problemWidth;
    
    doc.text(`${index + 1}.`, x, y);
    doc.text(`${problem.operand1}`, rightX, y + 12, { align: "right", width: problemWidth });
    doc.text(`${symbol} ${problem.operand2}`, rightX, y + 24, { align: "right", width: problemWidth });
    doc.moveTo(rightX, y + 38).lineTo(rightX + problemWidth, y + 38).stroke();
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

# Multiplication Worksheet Generator

## Overview
A web application that generates customizable multiplication problem worksheets as downloadable PDF files. Perfect for teachers and parents creating math practice sheets for students.

## Recent Changes
- **Nov 1, 2025**: Complete MVP implementation + Phase 2 enhancements
  - Created schema for worksheet configuration with Zod validation
  - Built complete frontend with configuration panel and live preview
  - Designed professional, paper-like worksheet preview
  - Implemented responsive two-column layout (desktop) and single-column (mobile)
  - Implemented PDF generation backend with PDFKit
  - **Implemented single-page output with dynamic layout scaling** - all problems fit on one page regardless of count
  - Fixed 3-column layout with 30px column gaps for clean, readable spacing
  - Dynamic row height scaling to utilize available page space efficiently
  - Right-justified vertical problems within their column for professional appearance
  - Added separate answer key PDF download endpoint and UI controls
  - Implemented mixed operations support (addition, subtraction, multiplication, division)
  - Extended Problem schema from multiplication-specific to unified operation type
  - Updated problem generation logic to handle all four operations intelligently
  - Added operation selector UI with checkboxes in advanced options
  - Completed end-to-end testing with successful single-page PDF generation for all problem counts

## Project Architecture

### Technology Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Express.js, PDFKit (for PDF generation)
- **Routing**: Wouter
- **State Management**: TanStack Query
- **Form Handling**: React Hook Form with Zod validation

### Project Structure
```
client/
  src/
    components/
      configuration-panel.tsx - Worksheet settings and controls
      worksheet-preview.tsx - Live preview of worksheet
      ui/ - Shadcn UI components
    pages/
      home.tsx - Main application page
    App.tsx - Router configuration
shared/
  schema.ts - Shared TypeScript types and Zod schemas
server/
  routes.ts - API endpoints
  storage.ts - Data storage interface (not used for this app)
```

### Key Features
1. **Interactive Configuration**
   - Times table range selection (1-12)
   - Problem count options (10, 20, 30, 50)
   - Random or sequential problem ordering
   - Multiple operation types (addition, subtraction, multiplication, division)
   - Advanced options: answer key, layout style, font size

2. **Live Preview**
   - Real-time worksheet preview
   - Professional paper-like styling with 8.5x11 aspect ratio
   - Header area for name, date, and score
   - Dashed border indicating printable area
   - Dynamic problem display with operation symbols (+ − × ÷)

3. **PDF Generation** (Backend)
   - Server-side PDF creation using PDFKit
   - Professional formatting matching preview
   - Single-page output with dynamic layout scaling
   - Adaptive column count based on problem quantity
   - Downloadable and printable worksheets
   - Separate answer key PDF download option

### Data Model
- **WorksheetConfig**: Configuration settings for worksheet generation
  - minTable, maxTable: Range of numbers (1-12)
  - problemCount: Number of problems (10, 20, 30, or 50)
  - orderType: Random or sequential ordering
  - operations: Array of enabled operations (addition, subtraction, multiplication, division)
  - includeAnswerKey: Whether to include answer key
  - layout: Horizontal or vertical problem display
  - fontSize: Small, medium, or large

- **Problem**: Unified problem structure for all operations
  - operand1: First number
  - operand2: Second number
  - operation: Type of operation (OperationType)
  - answer: Result
  
- **OperationType**: "addition" | "subtraction" | "multiplication" | "division"

### Problem Generation Logic
- **Addition**: operand1 + operand2 = answer
- **Subtraction**: Ensures larger - smaller (auto-swaps if needed)
- **Multiplication**: operand1 × operand2 = answer
- **Division**: Creates from multiplication (e.g., 3×4=12 becomes 12÷4=3 for whole number results)

### Design System
- **Typography**: Inter font family
- **Colors**: Blue primary color (#3B82F6 equivalent), neutral grays
- **Spacing**: Consistent 4px base unit (Tailwind)
- **Components**: Shadcn UI with custom styling
- **Layout**: Responsive grid with sticky configuration panel on desktop

### API Endpoints
- `POST /api/generate-pdf` - Generates complete worksheet PDF with problems (and optional answer key)
  - Request body: WorksheetConfig
  - Response: PDF file for download
  
- `POST /api/generate-answer-key` - Generates answer-key-only PDF
  - Request body: WorksheetConfig
  - Response: PDF file for download

## User Preferences
- Focus on educational utility and clarity
- Professional appearance suitable for classroom use
- Clean, distraction-free interface
- Immediate usability without learning curve

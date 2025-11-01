# Multiplication Worksheet Generator

## Overview
A web application that generates customizable multiplication problem worksheets as downloadable PDF files. Perfect for teachers and parents creating math practice sheets for students.

## Recent Changes
- **Nov 1, 2025**: Complete MVP implementation
  - Created schema for worksheet configuration with Zod validation
  - Built complete frontend with configuration panel and live preview
  - Designed professional, paper-like worksheet preview
  - Implemented responsive two-column layout (desktop) and single-column (mobile)
  - Implemented PDF generation backend with PDFKit
  - Fixed multi-page pagination for problem grids and answer keys
  - Enabled buffer pages and proper page numbering on all pages
  - Completed end-to-end testing with successful PDF generation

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
   - Advanced options: answer key, layout style, font size

2. **Live Preview**
   - Real-time worksheet preview
   - Professional paper-like styling with 8.5x11 aspect ratio
   - Header area for name, date, and score
   - Dashed border indicating printable area

3. **PDF Generation** (Backend)
   - Server-side PDF creation using PDFKit
   - Professional formatting matching preview
   - Downloadable and printable worksheets

### Data Model
- **WorksheetConfig**: Configuration settings for worksheet generation
  - minTable, maxTable: Range of times tables (1-12)
  - problemCount: Number of problems (10, 20, 30, or 50)
  - orderType: Random or sequential ordering
  - includeAnswerKey: Whether to include answer key
  - layout: Horizontal or vertical problem display
  - fontSize: Small, medium, or large

- **MultiplicationProblem**: Individual problem structure
  - multiplicand: First number
  - multiplier: Second number
  - answer: Product

### Design System
- **Typography**: Inter font family
- **Colors**: Blue primary color (#3B82F6 equivalent), neutral grays
- **Spacing**: Consistent 4px base unit (Tailwind)
- **Components**: Shadcn UI with custom styling
- **Layout**: Responsive grid with sticky configuration panel on desktop

### API Endpoints
- `POST /api/generate-pdf` - Generates and returns PDF file
  - Request body: WorksheetConfig
  - Response: PDF file URL for download

## User Preferences
- Focus on educational utility and clarity
- Professional appearance suitable for classroom use
- Clean, distraction-free interface
- Immediate usability without learning curve

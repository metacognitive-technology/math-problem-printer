# Design Guidelines: Multiplication Worksheet Generator

## Design Approach

**Selected Approach:** Design System (Material Design-inspired)
**Rationale:** Educational utility tool requiring clarity, accessibility, and intuitive controls over visual flair

**Core Principles:**
- Functional clarity over decorative elements
- Immediate usability without learning curve
- Clean, distraction-free interface for education context
- Professional appearance suitable for teachers and parents

## Typography System

**Font Family:** Inter (primary), system-ui fallback
- Page Title: 2.5rem (40px), semibold, tracking-tight
- Section Headers: 1.5rem (24px), semibold
- Control Labels: 0.875rem (14px), medium, uppercase tracking-wide
- Body Text: 1rem (16px), regular
- Worksheet Preview: monospace font for problems (Courier New, 1.125rem)
- Helper Text: 0.875rem (14px), regular, muted

## Layout System

**Spacing Units:** Consistent use of Tailwind's 4, 6, 8, 12, 16, 24 units
- Section padding: p-8 to p-12
- Component gaps: gap-6 for form groups, gap-4 for inputs
- Container max-width: max-w-6xl centered

**Grid Structure:**
- Two-column layout on desktop (lg:grid-cols-2)
- Left column: Configuration panel (sticky positioning)
- Right column: Live worksheet preview
- Single column stack on mobile with controls above preview

## Component Library

### Configuration Panel
- Grouped form sections with clear visual separation
- Range sliders for number selection (1-12 times tables)
- Radio button groups for problem count (10/20/30/50)
- Toggle switches for random vs sequential order
- Checkbox for answer key inclusion
- Large primary CTA button: "Generate & Download PDF" (w-full, prominent)
- Secondary button: "Preview" for mobile users

### Worksheet Preview Area
- White background card with subtle shadow (mimics paper)
- 8.5x11 aspect ratio representation
- Header area showing: Name line, Date line, Score line
- Problem grid layout (2-3 columns depending on count)
- Proper spacing between problems for handwritten answers
- Page number footer if multiple pages needed
- Dashed border to indicate printable area

### Input Controls
- Custom-styled range inputs with visible tick marks
- Large, touch-friendly radio buttons with labels
- Clear visual feedback for selected states
- Input validation with inline error states
- Tooltips for configuration options

### PDF Download Modal (Post-generation)
- Success confirmation with checkmark icon
- Download button with file size indicator
- "Generate Another" secondary action
- Print preview thumbnail

## Interaction Patterns

**Real-time Preview:**
- Configuration changes update preview instantly (debounced)
- Loading skeleton while generating preview
- Smooth transitions between preview states

**Download Flow:**
- Single-click PDF generation
- Progress indicator during generation
- Auto-download with success feedback
- Option to regenerate with same settings

## Page Structure

### Single-Page Application Layout

**Header (fixed, h-16):**
- App title: "Multiplication Worksheet Generator"
- Utility nav: About icon, Settings icon

**Main Content (full-height grid):**

Left Panel (Configuration):
- Times Tables Selection (range: 1-12, dual sliders for min/max)
- Problem Count (radio group: 10, 20, 30, 50)
- Problem Order (toggle: Random/Sequential)
- Advanced Options (collapsible):
  - Include answer key (checkbox)
  - Problem layout (dropdown: horizontal/vertical)
  - Font size (small/medium/large)
- Primary CTA: "Generate PDF" button
- Problem count indicator: "Generating 30 problems from 2×1 to 5×12"

Right Panel (Preview):
- Worksheet preview card
- Zoom controls (fit-to-width, actual size)
- Download icon button (top-right of preview)

**Footer (py-6):**
- Simple copyright text
- Link to GitHub/source
- Privacy statement

## Visual Specifications

**Cards & Containers:**
- Preview card: rounded-xl, shadow-lg, white background, border
- Configuration panel: rounded-lg, subtle background (gray-50), p-6
- Proper elevation hierarchy with shadow utilities

**Buttons:**
- Primary: Large (h-12), rounded-lg, full-width on mobile
- Secondary: Outline style, same height
- Icon buttons: rounded-full, p-2, hover states

**Form Elements:**
- Consistent height (h-10 for inputs)
- Rounded corners (rounded-md)
- Clear focus states with ring utilities
- Disabled states with reduced opacity

## Accessibility Requirements

- All form controls properly labeled with for/id associations
- ARIA labels for icon buttons
- Keyboard navigation through all controls
- Focus indicators on all interactive elements
- High contrast ratios (WCAG AA minimum)
- Skip-to-content link for keyboard users
- Screen reader announcements for preview updates

## Responsive Behavior

**Desktop (lg:):** Two-column layout with sticky configuration panel
**Tablet (md:):** Stacked layout with tabbed interface (Configure/Preview tabs)
**Mobile (base):** Single column, configuration accordion above preview, sticky CTA button at bottom

**Critical Breakpoint Adjustments:**
- Preview scales proportionally to maintain readability
- Touch targets minimum 44×44px on mobile
- Reduced worksheet preview size on small screens
- Collapsible advanced options on mobile

## Images

**No hero image required** - This is a utility application where immediate functionality takes precedence over visual storytelling. The worksheet preview serves as the primary visual element.
# Todo List App Design Guidelines

## Design Approach
**System-Based Approach** - Drawing from Linear's clean aesthetics, Notion's organizational clarity, and Todoist's efficient task management patterns. Focus on information density, scanability, and rapid task manipulation.

## Layout Architecture

**Primary Layout Pattern**: Sidebar + Main Content
- Left sidebar (280px desktop, collapsible on mobile): Navigation, categories, filters, statistics
- Main content area: Task list with generous breathing room
- Spacing units: Use Tailwind spacing of 2, 3, 4, 6, and 8 consistently throughout

**Task List Layout**:
- Full-width container with max-w-4xl for optimal reading
- Each task card uses px-4 py-3 with 2-unit gap between cards
- Checkbox aligned left, content fills remaining space, actions on right
- Priority indicator as 4px left border on task cards

## Typography Hierarchy

**Font Stack**: 
- Primary: Inter or similar sans-serif from Google Fonts
- Monospace: JetBrains Mono for dates/times

**Type Scale**:
- App title/header: text-2xl font-bold
- Section headers: text-lg font-semibold
- Task titles: text-base font-medium
- Task descriptions: text-sm
- Metadata (dates, tags): text-xs
- Button labels: text-sm font-medium

## Core Components

**Task Card Structure**:
- Rounded corners (rounded-lg)
- Border treatment with hover state elevation
- Three-column grid: [checkbox][content][actions]
- Content area stacks: title, description, metadata row (due date, priority, tags)
- Action icons (edit, delete) appear on hover on desktop, always visible on mobile

**Dashboard Statistics Panel**:
- Grid layout: 4 stat cards on desktop (grid-cols-4), 2 on tablet, 1 on mobile
- Each card displays: large number (text-3xl font-bold), label below (text-sm)
- Cards use p-6 spacing with border treatment

**Sidebar Navigation**:
- Vertical stack with 1-unit gaps
- Active state with subtle background fill
- Icon + text layout (icons from Heroicons)
- Collapsible sections for categories with smooth transitions

**Header Bar**:
- Sticky positioning with backdrop blur
- Left: App logo/title, hamburger menu (mobile)
- Center: Search bar (max-w-md)
- Right: Dark mode toggle, user avatar placeholder

**Task Input Form**:
- Prominent at top of task list
- Single-line for quick add with expansion for details
- Inline form fields for priority, due date, tags
- Auto-focus on page load

**Filter Controls**:
- Horizontal pill buttons for quick filters (All, Active, Completed)
- Dropdown for advanced filters (Priority, Category, Date range)
- Clear all filters button when active

**Empty States**:
- Centered vertically in main content
- Large icon (Heroicons, w-24 h-24)
- Encouraging message (text-lg)
- CTA button below

## Modal Patterns

**Task Edit Modal**:
- Centered overlay (max-w-lg)
- Form fields stacked with 4-unit vertical spacing
- Full-width textarea for description
- Action buttons right-aligned at bottom

**Category Management**:
- Slide-over panel from right (w-96)
- List of existing categories with inline edit/delete
- Add new category at top

## Interactive Elements

**Drag and Drop**:
- Grab cursor on hover
- Subtle scale transform while dragging
- Drop zones with dashed border indication
- Smooth reordering animations

**Checkboxes**:
- Large hit area (w-5 h-5 visible, w-8 h-8 clickable)
- Smooth check animation
- Strike-through text with opacity reduction on completion

**Priority Badges**:
- Small rounded pills (px-2 py-1 text-xs rounded-full)
- Left-aligned in metadata row
- High/Medium/Low indicators

## Responsive Behavior

**Desktop (lg and up)**:
- Sidebar always visible
- Multi-column statistics grid
- Hover interactions for task actions

**Tablet (md)**:
- Collapsible sidebar with overlay
- 2-column statistics grid
- Reduced spacing (scale down from 8 to 6, 6 to 4)

**Mobile (base)**:
- Hidden sidebar, accessible via hamburger
- Single column everything
- Bottom sheet for task editing
- Larger touch targets (min 44px height)

## Data Visualization

**Progress Indicators**:
- Circular progress rings for completion percentage
- Linear progress bars for category-based views
- Use stroke-width of 8 for visibility

**Calendar Integration**:
- Inline date picker for due dates
- Today highlighted with distinct treatment
- Overdue dates with warning indicator

## Icons Library
Use Heroicons throughout for consistency. Key icons needed:
- Check, Plus, Trash, Pencil, Calendar, Tag, Filter, Menu, Search, Sun/Moon, ChevronDown

## Accessibility Requirements
- All interactive elements keyboard navigable
- Focus visible states on all inputs and buttons
- ARIA labels for icon-only buttons
- Screen reader announcements for task completion
- Minimum contrast ratios maintained throughout
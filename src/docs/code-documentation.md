# Event Tracker Code Documentation (Verbose Edition)

## Project Overview

This React TypeScript application, built using Vite as the build tool, serves as an event attendance counter tool with a unified data architecture. The primary functionality revolves around managing complete Event objects that contain both live attendee counts and historical saved records, providing a single source of truth for all event data. The app is designed for simplicity and usability, targeting users who need to quickly log attendance at events like workshops, meetings, or gatherings.

### Core Features
- **Unified Event Management**: Single Event object containing live counter, event name, and saved records for complete data organization.
- **Live Counter**: Increment and decrement Event.currentCount with bounds checking (0 to 999,999,999) to prevent overflow or negative values.
- **Event Naming**: Event name stored in Event.name with real-time updates and persistence.
- **Record Saving**: Save current count as SavedRecord in Event.savedRecords array with UUIDs and ISO timestamps; automatically resets Event.currentCount after save.
- **Dual View Modes**: View Event.savedRecords in either table format (10 items per page) or card grid format (9 cards per page) with seamless switching.
- **Pagination**: Navigate through Event.savedRecords with Previous/Next controls and page indicators showing current page and total records.
- **Record Management**: Edit SavedRecord details via modal (with validation) and delete with confirmation in both view modes.
- **Persistence**: Complete Event object (including currentCount, savedRecords, name, timestamps) stored in localStorage for session-to-session retention.
- **UI/UX**: Responsive design using Tailwind CSS and DaisyUI components, supporting light/dark themes. Includes icons from Lucide React for intuitive interactions.
- **Interactivity**: Context menu on logo for copying SVG (desktop right-click or mobile long-press).
- **Layout Optimization**: Fixed layout ensures header and footer remain visible when viewing many records, with proper scrolling behavior.

### Technical Stack
- **Frontend Framework**: React 18+ with TypeScript for type safety.
- **Build Tool**: Vite for fast hot module replacement (HMR) and development server.
- **State Management**: React hooks (`useState`, `useEffect`, `useRef`) combined with a custom `useLocalStorage` hook for unified Event object management.
- **Styling**: Tailwind CSS utilities for layout and DaisyUI for pre-built components (buttons, cards, modals).
- **Type System**: Unified Event interface with nested SavedRecord structure for complete type safety.
- **Utilities**:
  - `uuid` (v4) for unique Event and SavedRecord IDs.
  - `date-fns` for human-readable timestamp formatting.
  - Lucide React for scalable icons.
- **Persistence**: Browser localStorage with JSON serialization of complete Event objects.
- **Themes**: DaisyUI's light (default) and dark modes, respecting system preferences.
- **Development Tools**: ESLint for linting, TypeScript for types, PNPM for package management.

### App Flow
1. User loads the app → `main.tsx` renders `App` in strict mode.
2. `App` initializes unified Event object from localStorage (including currentCount, savedRecords, name, timestamps).
3. User interacts with counter → Event.currentCount updates trigger re-renders and persistence.
4. Save → New SavedRecord added to Event.savedRecords, Event.currentCount reset to 0.
5. View Switching → Toggle between table (10/page) and card (9/page) views of Event.savedRecords, resets to page 1.
6. Pagination → Navigate through Event.savedRecords with Previous/Next controls, state persists across sessions.
7. Edit/Delete → Modal or confirmation handles SavedRecord changes, Event.savedRecords array updated.

The app is single-page, no routing needed. It handles edge cases like empty records, invalid inputs, and max lengths. No backend; fully client-side.

### Potential Use Cases
- Event organizers tracking attendance spikes.
- Quick polls or headcounts in meetings.
- Personal logging for recurring events.

## File Structure and Organization

The source code is organized under `src/` following React conventions:
- **Entry Point**: `main.tsx` – Bootstraps the app.
- **Main Component**: `App.tsx` – Houses all business logic and UI.
- **Components**: `components/` – Reusable UI parts (Header, Footer).
- **Hooks**: `hooks/` – Custom logic (localStorage).
- **Types**: `types/` – Shared interfaces.
- **Styles**: `index.css` (global), `App.css` (unused).
- **Assets**: `assets/` – Images/SVGs (e.g., logo).
- **Docs**: `docs/` – This documentation and others (architecture.md, PRD.md, wireframe.md).

Non-code files:
- `public/` – Static assets like Vite logo.
- Configs: `package.json` (deps/scripts), `vite.config.ts` (build), `tsconfig*.json` (TS setup), `.gitignore`, `eslint.config.js`.

This structure promotes modularity: Logic in App, UI in components, utilities in hooks/types.

## Detailed File-by-File Documentation

### src/main.tsx (Entry Point – 10 lines)
This file is the application's bootstrapper. It uses React's modern `createRoot` API to hydrate the DOM and render the root component. StrictMode is enabled for development, which helps detect issues like unexpected side effects or deprecated APIs.

#### Key Code Breakdown
```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'  // Global styles
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```
- **Imports**: 
  - `StrictMode`: Wraps the app to enable double-rendering in dev (catches impure functions).
  - `createRoot`: Creates a root for fiber architecture (replaces legacy `ReactDOM.render`).
  - `./index.css`: Applies Tailwind/DaisyUI globally.
  - `App`: The main component.
- **Rendering**: Targets `#root` div in `index.html`. The `!` non-null assertion ensures TypeScript knows the element exists.
- **Design Decision**: Minimal entry point keeps concerns separated. StrictMode aids debugging without production impact.

#### Interactions and Edge Cases
- **Mounting**: App attaches to DOM on load. If `#root` is missing, it throws a runtime error.
- **HMR**: Vite's hot reloading updates without full refresh.
- **Edge Cases**: No hydration mismatches since it's a SPA; works in modern browsers supporting ES modules.

This file has no state or logic – purely orchestration.

### src/App.tsx (Core Logic and UI – 273 lines)
The heart of the application. This functional component manages all state, handles user interactions, and renders the primary UI. It uses multiple hooks for state and refs for controlled inputs in the modal. The code is structured with constants, handlers, effects, and JSX sections for readability.

#### Key Imports
```tsx
import { Minus, Plus, Save, RotateCcw, Edit3, Trash2 } from 'lucide-react'  // Icons
import { useState, useEffect, useRef } from 'react';  // Core hooks
import { useLocalStorage } from './hooks/useLocalStorage';  // Custom persistence
import type { Event, SavedRecord } from './types/types';  // Unified Event interface
import { v4 as uuidv4 } from 'uuid';  // Unique IDs
import { format } from 'date-fns';  // Date formatting
import Header from './components/Header';
import Footer from './components/Footer';
```

#### State and Refs
- `event`: Event object from localStorage – Complete event data including currentCount, savedRecords, name, and timestamps.
- `isEditModalOpen`: Boolean – Controls modal visibility.
- `editingRecord`: SavedRecord | null – Currently editing saved record.
- `currentPage`: Number from useState (default 1) – Current pagination page.
- `viewMode`: 'table' | 'cards' from useState (default 'table') – Current display mode.
- `nameInputRef` / `countInputRef`: Refs for modal inputs (uncontrolled for simplicity).

Constants:
- `MAX_COUNT = 999999999`: Upper bound to avoid JS number limits.
- `ITEMS_PER_PAGE_TABLE = 10`: Number of records shown per page in table view.
- `ITEMS_PER_PAGE_CARDS = 9`: Number of cards shown per page in card view.
- Derived: `countIncrement` (can +1?), `countDecrement` (can -1?), `countSave` (can save? – count >0 or no records).

#### Pagination Logic
- `itemsPerPage`: Dynamic based on viewMode (10 for table, 9 for cards).
- `totalPages`: Calculated as `Math.ceil(event.savedRecords.length / itemsPerPage)`.
- `startIndex` / `endIndex`: Slice indices for current page records.
- `currentRecords`: Sliced array from event.savedRecords for current page.
- `goToNextPage()` / `goToPrevPage()`: Navigation handlers with bounds checking.
- `useEffect`: Resets currentPage when event.savedRecords change or exceed total pages.

#### Core Functions
1. **Counter Handlers**:
   ```tsx
   const increment = () => {
     if (countIncrement) {
       setLiveCount(prev => Math.min(prev + 1, MAX_COUNT));
     }
   };
   const decrement = () => {
     if (countDecrement) {
       setLiveCount(prev => Math.max(prev - 1, 0));
     }
   };
   const resetLiveCounter = () => {
     setLiveCount(0);
   };
   ```
   - **Logic**: Functional updates prevent stale closures. Bounds ensure valid range.
   - **Edge Cases**: At max, increment disabled; at 0, decrement disabled. Reset only if >0.
   - **Why?**: Prevents invalid states; UI buttons reflect via disabled prop.

2. **Saving Records**:
   ```tsx
   const saveRecord = () => {
     if (!countSave) return;
     const id = uuidv4();
     const timestamp = new Date().toISOString();
     const newRecord: SavedRecord = { id, count: event.currentCount, timestamp };
     setEvent(prev => ({
       ...prev,
       savedRecords: [...prev.savedRecords, newRecord],
       currentCount: 0,
       updatedAt: new Date().toISOString()
     }));
   };
   ```
   - **Logic**: Generates UUID and ISO timestamp. Appends to Event.savedRecords immutably. Resets Event.currentCount and updates timestamp.
   - **Validation**: Only if Event.currentCount >0 or no saved records (allows empty saves initially).
   - **Edge Cases**: Event name preserved in Event.name. UUID ensures uniqueness.
   - **Why UUID/Date-fns?**: UUID collision-proof; ISO for sorting, date-fns for display.

3. **Edit Modal Management**:
   - `openEditModal(record)`: Sets editing SavedRecord state and opens modal.
   - `closeEditModal()`: Resets state/refs.
   - `saveEditedRecord()`: Validates inputs (count 0-MAX valid number), updates SavedRecord in Event.savedRecords immutably.
     ```tsx
     // Validation example
     if (newCountStr === '') { alert('Count is required.'); return; }
     const newCount = parseInt(newCountStr, 10);
     if (isNaN(newCount) || newCount < 0 || newCount > MAX_COUNT) {
       alert(`Count must be a valid number between 0 and ${MAX_COUNT.toLocaleString()}.`);
       return;
     }
     ```
   - **Logic**: Uses refs for input values (avoids controlled state complexity in modal). Updates Event.savedRecords array immutably.
   - **Edge Cases**: Invalid count alerts; trims whitespace. Event name preserved in Event.name.
   - **Accessibility**: Modal uses DaisyUI's `modal-open` class; could add ARIA but basic for now.

4. **Deletion**:
   ```tsx
   const deleteRecord = (id: string) => {
     if (confirm(`Are you sure you want to delete this record? ID: ${id.slice(0, 8)}...`)) {
       setEvent(prev => ({
         ...prev,
         savedRecords: prev.savedRecords.filter(r => r.id !== id),
         updatedAt: new Date().toISOString()
       }));
     }
   };
   ```
   - **Logic**: Browser confirm with truncated ID for safety. Immutable filter on Event.savedRecords.
   - **Edge Cases**: No undo; confirms to prevent accidents. Updates Event.updatedAt timestamp.

#### useEffect
```tsx
useEffect(() => {
  if (isEditModalOpen && editingRecord) {
    if (countInputRef.current) countInputRef.current.value = editingRecord.count.toString();
  }
}, [isEditModalOpen, editingRecord]);
```
- **Purpose**: Populates modal count input when opening edit modal. Runs on deps change.
- **Why Ref?**: Direct DOM manipulation avoids re-render loops in uncontrolled inputs.
- **Note**: Event name is now managed at the Event level, not individual SavedRecord level.

#### UI Structure (JSX)
- **Layout**: Flex container with Header, centered card (counter), records section with view switcher, Footer.
- **Counter Card**: Stat display (`event.currentCount.toLocaleString()` for commas), +/- buttons (circles, disabled states), event name input (controlled, maxLength=100), save/reset buttons.
  - Classes: DaisyUI (`btn btn-soft btn-circle btn-xl`, `stat`, `input-bordered`); Tailwind (`flex`, `w-full`, `mx-auto`).
- **View Switcher**: Toggle buttons for "Table View" and "Card View" with active state styling.
- **Records Display**:
  - **Table View**: Responsive table with columns for Event Name, Count, Date, Actions. Zebra striping, horizontal scroll on mobile. Displays Event.savedRecords.
  - **Card View**: Responsive grid (`grid-cols-1 sm:2 lg:3`). Each card displays SavedRecord from Event.savedRecords with event name reference.
  - Empty state: Helpful message shown when Event.savedRecords is empty.
- **Pagination Controls**: Previous/Next buttons with disabled states, page indicator ("Page X of Y"), total count from Event.savedRecords.length.
- **Modal**: DaisyUI modal with form controls, labels, validation alerts for editing SavedRecord count.

#### Design Decisions
- **Unified Architecture**: Single Event object contains all event data (currentCount, savedRecords, name, timestamps) for better organization.
- **Immutability**: All updates use spread/filter/map to preserve React's reconciliation and maintain Event object structure.
- **Persistence**: Complete Event object auto-saved via hook; includes all nested data and metadata.
- **Responsiveness**: Tailwind breakpoints (sm/md/lg) for mobile/desktop across all view modes.
- **Error Handling**: Alerts for validation; console in hooks (no crashes).
- **Type Safety**: Comprehensive Event interface with nested SavedRecord structure for complete type coverage.
- **Performance**: Efficient Event object updates; no virtualization needed for savedRecords (assumes <100s).

#### Interactions
- State changes → Re-render UI + localStorage sync.
- HMR: Vite updates App on changes (seen in terminal logs).
- Global: No context/providers; all local to App.

### src/components/Header.tsx (Logo Navbar – 93 lines)
A top navbar component featuring the app logo ("Recounty") with advanced interaction: Context menu for copying the raw SVG asset. Supports both mouse (right-click) and touch (long-press 500ms) for cross-device usability. Uses portals implicitly via fixed positioning.

Updated to follow frontend development rules:
- Uses semantic `<header>` element instead of `<div>`
- Uses semantic `<nav>` element for navigation
- Uses `cn()` utility for className logic
- Proper TypeScript interface with optional className prop
- Improved accessibility with proper ARIA labels

#### Key Imports
```tsx
import { useState, useRef, useEffect } from 'react';
import type { MouseEvent, TouchEvent } from 'react';  // Event typing
import EventLogo from '../assets/eventracker.svg';  // As URL for <img>
import EventLogoSvg from '../assets/eventracker.svg?raw';  // Raw string for clipboard
```

#### State and Refs
- `showMenu`: Boolean – Menu visibility.
- `menuPosition`: {x: number, y: number} – Absolute position for menu.
- `isLongPress`: Boolean – Tracks touch hold.
- `timerRef`: Ref<number | null> – Timeout ID for long-press.

#### Core Functions
1. **Context Menu (Desktop)**:
   ```tsx
   const handleContextMenu = (e: MouseEvent<HTMLImageElement>) => {
     e.preventDefault();  // Block native menu
     setMenuPosition({ x: e.clientX, y: e.clientY });
     setShowMenu(true);
   };
   ```
   - Prevents default browser menu; positions at cursor.

2. **Touch Handling (Mobile)**:
   ```tsx
   const handleTouchStart = (e: TouchEvent<HTMLImageElement>) => {
     setIsLongPress(true);
     if (timerRef.current) clearTimeout(timerRef.current);
     timerRef.current = setTimeout(() => {
       if (isLongPress) {
         const touch = e.touches[0];
         setMenuPosition({ x: touch.clientX, y: touch.clientY });
         setShowMenu(true);
       }
     }, 500);  // 0.5s threshold
   };
   const handleTouchEnd = () => {
     if (timerRef.current) clearTimeout(timerRef.current);
     setIsLongPress(false);
   };
   const handleTouchMove = handleTouchEnd;  // Cancel on drag
   ```
   - **Logic**: Starts timer on touchstart; shows menu if held 500ms without move/end.
   - **Edge Cases**: Short tap ignored; move ends press. Clears timer to avoid leaks.
   - **Why 500ms?**: Standard for long-press; balances usability.

3. **Copy SVG**:
   ```tsx
   const handleCopySvg = () => {
     navigator.clipboard.writeText(EventLogoSvg).then(() => {
       setShowMenu(false);
     });
   };
   ```
   - Async clipboard API; hides menu on success. No error handling (assumes modern browser).

4. **useEffect for Outside Clicks**:
   ```tsx
   useEffect(() => {
     if (showMenu) {
       const handleClickOutside = () => setShowMenu(false);
       document.addEventListener('click', handleClickOutside);
       return () => document.removeEventListener('click', handleClickOutside);
     }
   }, [showMenu]);
   ```
   - Global listener closes menu on external clicks. Cleanup prevents memory leaks.

#### UI Structure
- **Navbar**: DaisyUI (`navbar bg-base-100 shadow-sm container mx-auto`).
  - Ghost button (`btn btn-ghost text-xl`) with image (size-10) and text.
  - Event handlers on `<img>`.
- **Menu**: Fixed dropdown (`fixed menu bg-base-100 border rounded-box shadow-lg p-2 z-50`), positioned via inline style.
  - Single button: "Copy SVG" with hover.

#### Design Decisions
- **Cross-Platform**: Unified menu for mouse/touch.
- **Vite Asset Handling**: `?raw` query for string import.
- **Accessibility**: Could add role="button" to img, but basic img alt is present.
- **Edge Cases**: Menu off-screen? Fixed positioning may clip; no bounds check.

#### Interactions
- Triggers from logo → Positions menu → Copy closes. Global click closes.
- No state persistence; local to component.

### src/components/Footer.tsx (Copyright Notice with Social Links – 25 lines)
A footer component displaying dynamic copyright year and social media links (X/Twitter and GitHub). Features clean SVG icons with hover effects and proper accessibility attributes.

Updated to follow frontend development rules:
- Uses semantic `<footer>` and `<nav>` elements
- Uses `cn()` utility for className logic
- Proper TypeScript interface with optional className prop
- Improved hover effects with consistent transition classes

#### Key Code
```tsx
function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="footer sm:footer-horizontal footer-center bg-base-300 text-base-content p-4">
            <aside>
                <p>Copyright © {currentYear} - made by rafaoli</p>
                <div className="flex gap-4 mt-2 justify-center">
                    <a href="https://x.com/RafaOlivares77" target="_blank" rel="noopener noreferrer"
                       className="text-base-content hover:text-primary transition-colors duration-200"
                       aria-label="Follow on X (Twitter)">
                        <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="w-6 h-6">
                            <title>X</title>
                            <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/>
                        </svg>
                    </a>
                    <a href="https://github.com/rafaoli" target="_blank" rel="noopener noreferrer"
                       className="text-base-content hover:text-primary transition-colors duration-200"
                       aria-label="View GitHub profile">
                        <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="w-6 h-6">
                            <title>GitHub</title>
                            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                        </svg>
                    </a>
                </div>
            </aside>
        </footer>
    )
}
export default Footer
```
- **Logic**: `new Date().getFullYear()` auto-updates copyright year.
- **Social Links**: X (Twitter) and GitHub profile links with proper SVG icons.
- **Styling**: Responsive layout, hover effects with color transitions, consistent 24x24px icons.
- **Accessibility**: ARIA labels, semantic anchor tags, proper titles for screen readers.

#### Interactions and Edge Cases
- **Hover Effects**: Icons change to primary color on hover with smooth transitions.
- **External Links**: Open in new tabs with `rel="noopener noreferrer"` for security.
- **Responsive**: Social icons stack vertically on mobile, horizontal on larger screens.
- **Timezones**: Copyright year works universally.
- **Why Dynamic?**: Avoids hardcoding; updates annually without code changes.
- **SVG Icons**: Clean, scalable vector graphics that match the app's design system.

#### Design Decisions
- **Simple Icons**: Used clean SVG implementations instead of external icon libraries.
- **Consistent Sizing**: All icons are 24x24px (w-6 h-6 in Tailwind).
- **Color Theming**: Uses DaisyUI's color system (text-base-content → hover:text-primary).
- **Security**: External links use security best practices.

### src/hooks/useLocalStorage.ts (Persistence Hook – 23 lines)
A reusable, generic hook that syncs React state with localStorage. Provides a drop-in replacement for `useState` with automatic persistence. Handles JSON parsing/stringification and errors.

#### Key Code
```tsx
import { useState, useEffect } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) as T : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
```
- **Initialization**: Lazy initializer runs once; tries parse, falls back to initial.
- **Persistence**: useEffect on deps; stringify on every set.
- **Typing**: Generic `<T>`; setter matches `useState`.
- **Error Handling**: Try-catch logs errors (e.g., quota exceeded, parse fails); no throws to avoid crashes.

#### Design Decisions
- **Why Custom?**: Built-in localStorage lacks React integration; this auto-syncs.
- **Immutability**: Setter accepts value or updater function.
- **Browser Compat**: Assumes `window.localStorage`; fails gracefully in non-browser (e.g., SSR – but SPA only).

#### Usage in App
- `useLocalStorage<Event>('event', {...})` - Complete Event object with all data
- **Interactions**: Event object updates trigger complete state save; reads full Event on mount/refresh.

#### Edge Cases
- Invalid JSON: Falls to initial.
- Storage full: Logs error, state unchanged.
- Key changes: Effect re-runs (unlikely).

### src/types/types.ts (Data Models – 18 lines)
Defines TypeScript interfaces for the unified Event architecture. Provides complete type safety for the single source of truth data model.

#### Key Code
```tsx
export interface SavedRecord {
  id: string;  // UUID
  count: number;  // ≥0 integer
  timestamp: string;  // ISO string
}

export interface Event {
  id: string;  // UUID
  name: string;  // Event name
  currentCount: number;  // Live counter
  savedRecords: SavedRecord[];  // Array of saved records
  createdAt: string;  // ISO timestamp
  updatedAt: string;  // ISO timestamp
}
```
- **SavedRecord**: Individual attendance record with count and timestamp.
- **Event**: Unified object containing all event data (live counter, saved records, metadata).

#### Interactions
- Imported in App for complete Event object typing.
- Ensures type safety for Event.currentCount, Event.savedRecords, and Event.name.
- **Benefits**: Complete type coverage, IDE autocompletion, compile-time checks for nested structures.

### src/index.css (Global Styles – 4 lines)
Entry for Tailwind and DaisyUI configuration. Applied to the entire app via main.tsx import.

#### Key Code
```css
@import "tailwindcss";
@plugin "daisyui" {
  themes: light --default, dark --prefersdark;
}
```
- **Tailwind**: Imports base/utilities/components.
- **DaisyUI**: Plugin enables themes; light default, dark if system prefers.

#### Interactions
- Enables classes like `btn-primary`, `modal-open`.
- **Media Query**: `@prefersdark` auto-switches themes.
- **Customization**: No overrides; uses defaults.

### src/App.css (Unused Styles – 0 lines)
Empty file. The app relies entirely on Tailwind utilities in JSX (e.g., `className="flex flex-col"`). No component-specific CSS modules needed.

#### Why Empty?
- Tailwind's utility-first approach reduces CSS files.
- If scoped styles were added (e.g., animations), they'd go here.

## Overall Data Flow and Architecture

### State Management
- **Sources**: localStorage → Hook initializer → useState with unified Event object.
- **Updates**: User action → Event object update → Re-render + useEffect save.
- **Event Object**: Single Event grows with new SavedRecords; maintains complete structure.
- **View Mode**: Toggle between 'table' and 'cards' with automatic page reset.
- **Pagination**: Dynamic items per page (10 for table, 9 for cards) from Event.savedRecords, bounds checking, auto-adjustment.

### Component Hierarchy
- App (root)
  - Header
  - Main Content (counter + grid)
  - Footer
  - Modal (conditional)

### Event Handling
- Clicks: Button onClick handlers for counter, save, edit, delete, view switching, and pagination.
- Inputs: onChange for title; refs for modal.
- Global: Document listeners in Header.
- View Switching: Toggles between table and card modes, resets pagination to page 1.
- Pagination: Previous/Next navigation with bounds checking and disabled states.

### Persistence and Sync
- Single key: 'event' containing complete Event object with all data.
- JSON: Event object with nested SavedRecord arrays handled seamlessly.
- Complete Event state (currentCount, savedRecords, name, timestamps) persists across browser sessions.

### Responsiveness and Themes
- Tailwind: Mobile-first (e.g., `h-screen`, grid cols).
- DaisyUI: Semantic classes (e.g., `btn-success` for save).
- Dark Mode: Auto via CSS prefers-color-scheme.

## Error Handling and Validation
- **Inputs**: Alerts for invalid count/name; prevents saves.
- **Storage**: Console errors; fallbacks.
- **No Network**: Client-only, no fetch errors.
- **Browser**: Assumes modern (clipboard, localStorage); degrades gracefully.

## Testing and Debugging Notes
- **Unit Tests**: Could test hook with jsdom (mock localStorage).
- **E2E**: Cypress for interactions (counter, modal).
- **Console**: Errors logged; no production alerts ideally (use toast lib).
- **StrictMode**: Double-invokes effects in dev for purity checks.

## Potential Improvements and Extensions
- **Features**:
  - Multi-event support using `Event` interface (tabs/groups).
  - Search/filter functionality within current view mode.
  - Export records (CSV/JSON download) with current view formatting.
  - Sort records by date, count, or name in both table and card views.
  - Undo for deletes with toast notifications.
  - Bulk operations (select multiple records for batch edit/delete).
  - Offline PWA (service worker) for mobile app-like experience.
- **UX**:
  - Toast notifications instead of browser alerts/confirms.
  - Keyboard shortcuts (e.g., +/- keys for counter, Tab to switch views).
  - Accessibility: Screen reader labels, focus management in modal, table navigation.
  - View preferences: Remember user's last selected view mode.
  - Loading states for pagination with many records.
  - Infinite scroll option as alternative to pagination.
- **Code**:
  - Extract counter logic to custom hook.
  - Extract pagination logic to reusable hook.
  - Use Zod for validation schemas.
  - Add PropTypes if TS removed.
  - Performance: Virtual scrolling for very large record sets, React.memo for view components.
  - Custom hooks for view mode management.
- **Security**: Client-only; no sensitive data. Sanitize names if extended.
- **Layout**: Responsive table columns, customizable items per page, grid density options.

This verbose documentation provides an in-depth analysis of the codebase, suitable for onboarding or maintenance. It reflects the state as of the last code review. For updates, regenerate after changes.

**Recent Updates (Latest Changes):**
- ✅ Implemented unified Event interface replacing separate EventRecord/Event structure
- ✅ Refactored state management to use single Event object with nested SavedRecord array
- ✅ Updated all CRUD operations to work with Event.currentCount and Event.savedRecords
- ✅ Enhanced type safety with comprehensive Event interface including timestamps
- ✅ Simplified persistence to single Event object storage
- Added dual view modes: Table view (10 items/page) and Card view (9 cards/page)
- Implemented pagination with Previous/Next controls and page indicators
- Added view switcher toggle functionality with state persistence
- Fixed layout issues to ensure header/footer visibility with many records
- Enhanced responsive design for both table and card layouts
- Added social media icons (X/Twitter and GitHub) to footer with hover effects
- Improved footer accessibility with proper ARIA labels and semantic markup

**Component Updates (Frontend Rules Compliance):**
- ✅ Updated all components to follow frontend development rules from `.kilocode/rules/frontend_development.md`
- ✅ Replaced generic `<div>` elements with semantic HTML (`<header>`, `<nav>`, `<main>`, `<footer>`, `<section>`, `<article>`, `<aside>`)
- ✅ Added proper TypeScript interfaces with optional className props to all components
- ✅ Integrated `cn()` utility for all className logic, replacing hardcoded values and string concatenation
- ✅ Improved accessibility with proper ARIA labels and semantic markup
- ✅ Enhanced component reusability with consistent prop patterns
- ✅ Updated component structure to follow the mandatory component header template pattern

Last Updated: September 22, 2025
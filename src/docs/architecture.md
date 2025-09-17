Architecture - Final Version


The application follows a client-side, single-page application (SPA) architecture, leveraging React for declarative UI, Vite for efficient tooling, and browser local storage for data persistence.


	graph TD
	    User[User's Browser] --> ReactApp[React Application (Vite)]
	    ReactApp -- Renders UI Elements --> DOM[Browser DOM]
	
	    subgraph "Core Application Logic (App.tsx)"
	        A[State Management: useState Hooks]
	        B[Live Count State (liveCount)]
	        C[Records List State (eventRecords: EventRecord[])]
	        D[Modal State (isEditModalOpen, editingRecord)]
	        E[Action Handlers: increment, decrement, resetLiveCounter]
	        F[Action Handlers: saveRecord, openEditModal, saveEditedRecord, deleteRecord]
	    end
	
	    ReactApp --> A
	    A -- Manages --> B
	    A -- Manages --> C
	    A -- Manages --> D
	    ReactApp -- Triggers --> E
	    ReactApp -- Triggers --> F
	
	    subgraph "Data Persistence"
	        G[useLocalStorage Custom Hook]
	        H[Browser Local Storage (Key: 'eventLiveCounter')]
	        I[Browser Local Storage (Key: 'eventRecords')]
	    end
	
	    B -- Read/Write --> G
	    C -- Read/Write --> G
	    G -- Interacts with --> H
	    G -- Interacts with --> I
	
	    subgraph "User Interface Components"
	        J[Main Layout/Container]
	        K[Live Counter Display]
	        L[Control Buttons (+, -, Reset)]
	        M[Save Button]
	        N[Saved Records List (Renders EventRecordCard's)]
	        O[EventRecordCard (Displays Record, Edit/Delete Buttons)]
	        P[Edit Record Modal (Form for editing count)]
	    end
	
	    ReactApp -- Composes/Renders --> J
	    J -- Contains --> K, L, M, N
	    N -- Composes --> O
	    O -- Triggers --> P
	
	    subgraph "Styling & Utilities"
	        Q[Tailwind CSS]
	        R[DaisyUI Component Library]
	        S[uuid Library (for unique IDs)]
	        T[TypeScript Type Definitions]
	    end
	
	    J,K,L,M,O,P -- Styled by --> Q, R
	    S -- Used by --> F
	    T -- Ensures Type Safety --> A, F, G, O, P

Key Architectural Components:

1. 


React Application (App.tsx):


	- The root component that encapsulates all application logic and UI orchestration.

	- Uses useState hooks (powered by useLocalStorage) to manage the liveCount and the array of eventRecords.

	- Defines and passes down all event handlers (increment, decrement, save, edit, delete) to child components.

	- Manages the state for the EditRecordModal (visibility, current record being edited).


2. 
useLocalStorage Custom Hook:


	- A utility hook responsible for abstracting the interaction with window.localStorage.

	- It automatically loads initial state from local storage on component mount and saves any state changes back to local storage, ensuring data persistence.

	- Handles JSON serialization/deserialization for complex objects (like EventRecord[]).


3. 
EventRecord Interface:


	- A TypeScript interface (src/types.ts) defining the structure of a single attendance record: id (string), count (number), timestamp (string - ISO 8601).


4. 
UI Components (within App.tsx or as sub-components):


	- Live Counter Section: Displays liveCount and houses the +, -, Reset Live Counter, and Save Current Count buttons.

	- Saved Records List: Iterates through the eventRecords array, rendering an EventRecordCard for each entry.

	- EventRecordCard: Displays details of a single record, along with "Edit" and "Delete" actions.

	- Edit Record Modal: A DaisyUI modal that appears when "Edit" is clicked, providing an input field to update a record's count.


5. 
Styling Layer:


	- Tailwind CSS: A utility-first framework for precise and flexible styling directly in JSX.

	- DaisyUI: A plugin for Tailwind CSS providing semantic, ready-to-use components (buttons, cards, modals) that accelerate UI development and ensure consistency.


6. 
Utilities:


	- uuid library: Used for generating globally unique IDs for each new EventRecord, essential for reliable data management.

	- TypeScript: Provides static type checking throughout the application, improving code quality, maintainability, and developer experience.
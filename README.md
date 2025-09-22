# 🎯 Event Tracker

A modern, responsive web application for tracking event attendance and managing event records. Built with React, TypeScript, and Vite, featuring dual view modes (table and cards) with pagination, real-time counter functionality, and persistent storage.

![Event Tracker](src/assets/eventracker.png)

## ✨ Features

### Core Functionality
- **Live Counter**: Real-time increment/decrement with bounds checking (0 to 999,999,999)
- **Event Naming**: Optional event naming for better record organization
- **Record Persistence**: Automatic saving with UUIDs, ISO timestamps, and localStorage
- **Dual View Modes**: Switch between table view (10 items/page) and card view (9 cards/page)
- **Smart Pagination**: Navigate through records with Previous/Next controls
- **Record Management**: Edit records via modal with validation, delete with confirmation

### User Experience
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Theme Support**: Light and dark mode with system preference detection
- **Accessibility**: ARIA labels, semantic HTML, and keyboard navigation support
- **Layout Optimization**: Header and footer remain visible with proper scrolling
- **Social Links**: Direct links to X (Twitter) and GitHub in footer

### Technical Features
- **Type Safety**: Full TypeScript implementation with strict type checking
- **Modern Stack**: React 18+, Vite, Tailwind CSS, DaisyUI components
- **State Management**: Custom hooks with localStorage persistence
- **Icon System**: Lucide React icons with clean SVG implementations
- **Performance**: Optimized rendering with proper React patterns

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm, yarn, or pnpm

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/rafaoli/event-tracker.git
   cd event-tracker
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   # or
   npm install
   # or
   yarn install
   ```

3. **Start development server**
   ```bash
    pnpm dev
   # or
   npm run dev
   # or
   yarn dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
# or
pnpm build
# or
yarn build
```

The built files will be in the `dist/` directory.

## 📋 Usage

1. **Set Event Name** (optional): Enter an event name in the text field
2. **Count Attendees**: Use + and - buttons to adjust the live counter
3. **Save Record**: Click "Save count" to store the current count
4. **View Records**: Switch between table and card views using the toggle buttons
5. **Navigate Pages**: Use Previous/Next buttons to browse through records
6. **Manage Records**: Edit or delete records using the action buttons

## 🛠 Technology Stack

- **Frontend Framework**: React 18+ with TypeScript
- **Build Tool**: Vite with HMR (Hot Module Replacement)
- **Styling**: Tailwind CSS + DaisyUI component library
- **Icons**: Lucide React + Custom SVG implementations
- **State Management**: Custom `useLocalStorage` hook
- **Date Handling**: date-fns for formatting
- **ID Generation**: UUID v4 for unique record IDs
- **Development**: ESLint with TypeScript rules

## 📁 Project Structure

```
event-tracker/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Header.tsx      # Logo navbar with context menu
│   │   └── Footer.tsx      # Copyright with social links
│   ├── hooks/              # Custom React hooks
│   │   └── useLocalStorage.ts
│   ├── types/              # TypeScript type definitions
│   │   └── types.ts
│   ├── docs/               # Documentation files
│   │   ├── architecture.md
│   │   ├── code-documentation.md
│   │   ├── PRD.md
│   │   └── wireframe.md
│   ├── assets/             # Images and SVG files
│   ├── App.tsx             # Main application component
│   ├── main.tsx            # Application entry point
│   └── index.css           # Global styles
├── public/                 # Static assets
├── index.html              # HTML template
├── package.json            # Dependencies and scripts
├── vite.config.ts          # Vite configuration
├── tsconfig*.json          # TypeScript configuration
└── README.md               # This file
```

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Make your changes** and ensure tests pass
4. **Commit your changes**: `git commit -m 'Add amazing feature'`
5. **Push to the branch**: `git push origin feature/amazing-feature`
6. **Open a Pull Request**

### Development Guidelines
- Follow TypeScript strict mode
- Use conventional commit messages
- Add tests for new features
- Update documentation as needed
- Ensure responsive design works on all screen sizes

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2025 rafaoli

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 🙋‍♂️ Support & Contact

- **Author**: rafaoli
- **X (Twitter)**: [@RafaOlivares77](https://x.com/RafaOlivares77)
- **GitHub**: [rafaoli](https://github.com/rafaoli)
- **Project**: [Event Tracker](https://github.com/rafaoli/event-tracker)

## 📚 Documentation

- [Code Documentation](src/docs/code-documentation.md) - Detailed technical documentation
- [Architecture](src/docs/architecture.md) - System architecture overview
- [PRD](src/docs/PRD.md) - Product requirements document
- [Wireframes](src/docs/wireframe.md) - UI/UX wireframes

## 🎯 Use Cases

- Event organizers tracking attendance
- Workshop and meeting headcounts
- Quick polls and surveys
- Personal event logging
- Any scenario requiring real-time counting with historical records

## 🔄 Changelog

### Recent Updates
- ✅ Added dual view modes (Table/Cards) with pagination
- ✅ Implemented responsive design improvements
- ✅ Added social media links in footer
- ✅ Enhanced accessibility features
- ✅ Fixed layout issues for better mobile experience

---

**Made with ❤️ by rafaoli**

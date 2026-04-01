# Minesweeper 🎮

A modern, responsive Minesweeper game with adaptive board sizing and comprehensive testing.

## Features ✨

- **Three Difficulty Levels**: Easy (9×9), Medium (16×16), Hard (16×30)
- **Adaptive Sizing**: Board automatically adjusts to fit any screen size
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Modern UI**: Clean, gradient design with smooth animations
- **Full Game Logic**: Flagging, cascade reveal, win/lose detection
- **Timer & Mine Counter**: Track your progress
- **Comprehensive Testing**: Unit tests and E2E tests with Playwright

## 🚀 Quick Start

### Prerequisites
- Node.js (for testing)
- Python (for local development server)

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd minesweeper
```

2. Install dependencies
```bash
npm install
```

3. Run the game
```bash
npm run serve
```

4. Open http://localhost:8000 in your browser

## 🎮 How to Play

1. **Choose Difficulty**: Select Easy, Medium, or Hard
2. **Left Click**: Reveal a cell
3. **Right Click**: Place/remove a flag
4. **Win**: Reveal all non-mine cells
5. **Lose**: Click on a mine

## 🧪 Testing

### Unit Tests
Test the core game logic and algorithms:
```bash
npm test              # Run all unit tests
npm run test:watch    # Watch mode
npm run test:coverage # Coverage report
```

### E2E Tests
Test the full user interface and interactions:
```bash
npm run test:e2e           # Run Playwright tests
npm run test:e2e:ui        # Playwright with UI
npm run test:e2e:headed    # Run in headed mode
```

### All Tests
```bash
npm run test && npm run test:e2e
```

## 📁 Project Structure

```
minesweeper/
├── index.html              # Main HTML file
├── script.js               # Game logic and UI
├── style.css               # Styling and responsive design
├── game-logic.js           # Extracted game logic for testing
├── package.json            # Dependencies and scripts
├── playwright.config.js    # Playwright configuration
├── .gitignore              # Git ignore file
├── README.md               # This file
└── tests/
    ├── unit.test.js        # Unit tests for game logic
    └── e2e/
        ├── game.spec.js           # Core UI tests
        ├── adaptive-sizing.spec.js # Responsive design tests
        └── game-logic.spec.js     # E2E game logic tests
```

## 🎯 Key Features Explained

### Adaptive Sizing
The game automatically adjusts cell sizes based on:
- Screen dimensions
- Board size (difficulty level)
- Minimum/maximum cell size constraints

This ensures the game is playable on any device, especially solving the hard mode overflow issue.

### Responsive Design
- Container adapts to content width
- Cell sizes scale proportionally
- Font sizes adjust with cell dimensions
- Maintains square aspect ratio for cells

### Testing Coverage
- **Unit Tests**: 98.68% statement coverage on game logic
- **E2E Tests**: Full UI interaction testing
- **Cross-browser**: Chrome, Firefox, Safari testing
- **Responsive**: Multiple viewport sizes tested

## 🛠️ Development

### Local Development
```bash
# Start development server
npm run serve

# Run tests in watch mode
npm run test:watch

# Run E2E tests with UI
npm run test:e2e:ui
```

### Game Logic Architecture
The game is split into two main parts:
- `script.js`: DOM manipulation and UI logic
- `game-logic.js`: Pure game logic (extracted for testing)

### Styling Approach
- CSS Grid for board layout
- CSS variables for dynamic cell sizing
- Flexbox for component layout
- Modern gradient backgrounds

## 🎨 Design Features

- **Modern UI**: Clean, card-based design with shadows
- **Smooth Animations**: Hover effects and transitions
- **Color-coded Numbers**: Classic Minesweeper number colors
- **Visual Feedback**: Button states and cell interactions
- **Responsive Breakpoints**: Adapts to all screen sizes

## 📱 Browser Support

- Chrome/Chromium 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Run the test suite
6. Submit a pull request

## 📄 License

MIT License - feel free to use this project for learning or your own games!

## 🎯 Future Enhancements

- [ ] High score tracking
- [ ] Custom difficulty levels
- [ ] Sound effects
- [ ] Dark mode theme
- [ ] Mobile touch gestures
- [ ] Leaderboard system

## 🐛 Bug Reports

If you find any issues, please:
1. Check existing issues
2. Create a new issue with details
3. Include steps to reproduce
4. Mention browser and OS

---

**Enjoy playing Minesweeper!** 🎮💣

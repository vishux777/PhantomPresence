# PhantomPresence - Chrome Extension

## Overview

PhantomPresence is a Chrome browser extension designed to maintain user presence in online classes through automated messaging functionality. The extension provides three core features: automated periodic messaging, scheduled message delivery, and instant test messaging. It's specifically optimized for online learning platforms like Codetantra, with fallback support for generic chat interfaces.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Extension Architecture
The extension follows Chrome Extension Manifest V3 architecture with a service worker-based background script, content script injection, and popup-based user interface. The extension uses Chrome's scripting API for cross-tab communication and storage API for persistence.

### Core Components

**Background Service Worker (background.js)**
- Manages auto-messaging intervals using `setInterval` with randomized timing
- Handles scheduled message delivery using `setTimeout`
- Coordinates message injection across browser tabs
- Maintains state for active messaging sessions

**Content Script (content.js)**
- Implements robust chat input detection using multiple selector strategies
- Provides fallback mechanisms for different chat interface layouts
- Handles message injection with simulated user interaction events
- Includes visibility checking to ensure reliable element targeting

**Popup Interface (popup.html/js/css)**
- Tab-based navigation for Auto, Schedule, and Test features
- Real-time toggle controls for enabling/disabling functionality
- Customizable message lists with add/remove capabilities
- Time-based scheduling interface with visual feedback

### Message Injection Strategy
The system uses a multi-layered approach to find chat inputs:
1. Platform-specific selectors (Codetantra optimization)
2. Generic chat interface patterns
3. Heuristic-based element detection
4. Fallback to largest visible text input

### State Management
- Local storage for user preferences and message lists
- Runtime message passing between components
- Persistent interval and timeout management
- Cross-tab synchronization of extension state

### User Interface Design
Modern dark theme with gradient accents and smooth animations. The interface uses CSS custom properties for consistent theming and includes hover effects and transitions for enhanced user experience.

## External Dependencies

### Browser APIs
- **Chrome Extensions API**: Core extension functionality and manifest v3 compliance
- **Chrome Scripting API**: Cross-tab script injection and DOM manipulation
- **Chrome Storage API**: Local data persistence for settings and messages
- **Chrome Runtime API**: Inter-component communication and messaging

### Target Platforms
- **Codetantra**: Primary optimization target with specific selector strategies
- **Generic Chat Platforms**: Fallback support for common chat interface patterns
- **Web-based Learning Management Systems**: Broad compatibility with textarea and input-based chat systems

### No External Services
The extension operates entirely client-side without external API dependencies, ensuring privacy and reliability without network dependencies.
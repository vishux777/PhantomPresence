# PhantomPresence 👻

A Chrome browser extension designed to maintain user presence in online classes through automated messaging functionality. Perfect for online learning platforms with a focus on reliability and ease of use.

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-blue?style=flat-square&logo=google-chrome)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-green?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)

## ✨ Features

### 🤖 Automated Messaging
- **Periodic Messages**: Send automated messages at randomized intervals to maintain active presence
- **Smart Timing**: Configurable intervals with built-in randomization to appear natural
- **Cross-Tab Support**: Works seamlessly across multiple browser tabs

### ⏰ Scheduled Messaging
- **Time-Based Delivery**: Schedule messages for specific times during your online sessions
- **Multiple Schedules**: Set up multiple scheduled messages for different classes or sessions
- **Visual Feedback**: Real-time status updates and confirmation of scheduled messages

### 🧪 Instant Testing
- **Test Mode**: Instantly verify the extension works on your current platform
- **Compatibility Check**: Ensure your chat interface is supported before starting automated sessions
- **Debug Support**: Built-in diagnostics for troubleshooting

## 🎯 Supported Platforms

### Primary Optimization
- **Codetantra**: Fully optimized with platform-specific selectors and enhanced reliability

### Broad Compatibility
- Generic chat interfaces with textarea/input elements
- Web-based Learning Management Systems (LMS)
- Most online education platforms with standard chat implementations

## 🏗️ Architecture

Built on Chrome Extension Manifest V3 with modern web technologies:

### Core Components
- **Service Worker** (`background.js`): Manages intervals, schedules, and cross-tab communication
- **Content Script** (`content.js`): Handles DOM interaction and message injection
- **Popup Interface** (`popup.html/js/css`): User-friendly control panel with dark theme

### Smart Detection System
```
Platform-Specific Selectors
        ↓
Generic Chat Patterns
        ↓
Heuristic Element Detection
        ↓
Fallback to Largest Input
```

## 🚀 Installation

### From Source
1. **Clone the repository**
   ```bash
   git clone https://github.com/vishux777/PhantomPresence.git
   cd PhantomPresence
   ```

2. **Load in Chrome**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked" and select the project directory

3. **Start using**
   - Click the PhantomPresence icon in your browser toolbar
   - Configure your messaging preferences
   - Navigate to your online class platform and activate!

## 🎮 Usage

### Quick Start
1. **Open your online class platform** (e.g., Codetantra)
2. **Click the PhantomPresence extension icon**
3. **Choose your mode**:
   - **Auto Tab**: Set up periodic automated messages
   - **Schedule Tab**: Plan messages for specific times
   - **Test Tab**: Verify functionality instantly

### Auto Messaging
- Toggle "Enable Auto Messages" to start/stop
- Add custom messages to the message pool
- Adjust interval timing as needed
- Messages are sent randomly from your custom list

### Scheduled Messages
- Set specific times for message delivery
- Add multiple schedules for different sessions
- Messages automatically clear after delivery

### Testing
- Use "Send Test Message" to verify platform compatibility
- Check console logs for debugging information
- Ensure chat input is detected properly

## ⚙️ Configuration

### Message Customization
```javascript
// Add your custom messages
const messages = [
    "Present!",
    "Here",
    "Good morning!",
    "Thank you professor"
];
```

### Timing Configuration
- **Default Interval**: 5-15 minutes (randomized)
- **Minimum Interval**: 2 minutes
- **Maximum Interval**: 30 minutes

## 🔧 Technical Details

### APIs Used
- **Chrome Extensions API**: Core functionality and Manifest V3 compliance
- **Chrome Scripting API**: Cross-tab script injection and DOM manipulation
- **Chrome Storage API**: Local persistence for settings and messages
- **Chrome Runtime API**: Inter-component communication

### Privacy & Security
- **100% Client-Side**: No external API dependencies
- **Local Storage Only**: All data stays on your device
- **No Network Requests**: Operates entirely offline
- **Secure Injection**: Uses Chrome's official scripting APIs

### Browser Compatibility
- **Chrome**: Full support (primary target)
- **Edge**: Compatible with Chromium-based Edge
- **Brave**: Full compatibility
- **Other Chromium browsers**: Should work with minor adjustments

## 🎨 UI/UX Features

### Modern Dark Theme
- Gradient accents and smooth animations
- CSS custom properties for consistent theming
- Responsive design with hover effects
- Tab-based navigation for easy access

### User Experience
- **Intuitive Controls**: Toggle switches and clear buttons
- **Real-Time Feedback**: Status indicators and success messages
- **Persistent Settings**: Remembers your preferences across sessions
- **Error Handling**: Graceful degradation with helpful error messages

## 🛠️ Development

### Project Structure
```
PhantomPresence/
├── manifest.json          # Extension configuration
├── background.js          # Service worker
├── content.js            # Content script
├── popup.html            # Extension popup UI
├── popup.js              # Popup logic
├── popup.css             # Popup styling
└── icons/               # Extension icons
```

### Building & Testing
1. Make your changes to the source files
2. Reload the extension in `chrome://extensions/`
3. Test on your target platforms
4. Check browser console for any errors

### Contributing
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## ⚠️ Disclaimer

This extension is designed for legitimate educational purposes. Please ensure you comply with your institution's policies regarding automated tools and online class participation. Use responsibly and ethically.

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Support

- **Issues**: [GitHub Issues](https://github.com/vishux777/PhantomPresence/issues)
- **Email**: [Create an issue for support requests]

## 🙏 Acknowledgments

- Built with Chrome Extensions Manifest V3
- Inspired by the need for reliable online class participation
- Thanks to the open-source community for guidance and tools

---

**Made with ❤️ for online learners everywhere**

*Star ⭐ this repository if it helped you maintain presence in your online classes!*

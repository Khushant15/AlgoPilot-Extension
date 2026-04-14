# 🚀 AlgoPilot — Your AI Coding Wingman

AlgoPilot is a high-performance Chrome extension designed to help you crush coding challenges with lightning speed. Powered by **Groq Llama**, it provides intelligent hints, step-by-step logic, or complete solutions for any coding platform.

## ✨ Features

- **Blazing Fast AI**: Powered by **Groq Llama** for ultra-fast responses
- **Universal Support**: Works on any coding problem website (LeetCode, HackerRank, Codewars, CodeSignal, and more)
- **Flexible Help Levels**:
  - 💡 **Hints**: Strategic guidance without spoiling the solution
  - 📝 **Step-by-Step**: Detailed walkthrough with pseudocode
  - ✅ **Full Solution**: Complete code with explanations
- **Smart Problem Detection**: Automatically extracts problem details from the page
- **Clean Interface**: Modern, intuitive popup UI
- **Privacy-Focused**: Your API key stays local, no data collection

## 🚀 Installation

### Step 1: Get Groq API Key

1. Go to [console.groq.com](https://console.groq.com/)
2. Sign up or log in
3. Create an API key (starts with `gsk_`)
4. **Note**: Free tier available, extremely fast

### Step 2: Install the Extension

1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right corner)
4. Click "Load unpacked"
5. Select the `algopilot` folder
6. The extension icon should appear in your toolbar

### Step 3: Configure API Key

1. Open `config.js` in the project folder
2. Replace the `GROQ_API_KEY` value with your actual API key
3. Save the file
4. If the extension was already loaded, go to `chrome://extensions/` and click the refresh icon on the extension card

## 📖 How to Use

### Basic Usage

1. **Navigate to a coding problem** on any website (e.g., LeetCode problem page)
2. **Click the extension icon** in your Chrome toolbar
3. **Choose your help level**:
   - Hints: Get strategic guidance
   - Step-by-Step: Get detailed walkthrough
   - Full Solution: Get complete code
4. **Click "Get Help"** and wait for the AI to analyze the problem
5. **Read the solution** and optionally copy it to your clipboard

### Supported Websites

The extension is designed to work on **any** coding problem website, with optimized support for:

- ✅ LeetCode
- ✅ HackerRank  
- ✅ Codewars
- ✅ CodeSignal
- ✅ Codeforces
- ✅ Any other site with coding problems (generic extraction)

### Tips for Best Results

- Make sure you're on the actual problem page (not the problems list)
- The extension extracts the problem title, description, examples, and constraints
- For unknown sites, it attempts generic extraction of the main content
- If detection fails, you can still use the extension by manually describing the problem

## 🛠️ Technical Details

### Architecture

- **Content Script** (`content.js`): Extracts problem data from web pages
- **Background Service Worker** (`background.js`): Handles API calls to Groq
- **Popup UI** (`popup.html/css/js`): User interface for interaction
- **Configuration** (`config.js`): Stores your API key

### File Structure

```
algopilot/
├── manifest.json          # Extension configuration
├── content.js            # Problem extraction logic
├── background.js         # Groq API communication
├── config.js             # API key configuration
├── popup.html            # UI structure
├── popup.css             # Styling
├── popup.js              # UI logic
├── icons/                # Extension icons
└── README.md            # This file
```

### API Usage & Models

**Groq:**
- Model: `llama-3.3-70b-versatile`
- Max tokens: 4000
- Free tier: 30 requests/minute (subject to Groq limits)

## 🔒 Privacy & Security

- **Your API key is stored locally** in `config.js` (never sent anywhere except Groq)
- **No data collection**: The extension doesn't track or store your problems/solutions
- **Direct API calls**: Communications go directly from your browser to the AI provider
- **Open source**: You can review all the code


## 💡 Customization

### Adding a New AI Provider

Edit `background.js` to add a new provider:

```javascript
const API_CONFIGS = {
  yourProvider: {
    url: 'https://api.yourprovider.com/endpoint',
    defaultModel: 'your-model-name'
  }
};

// Add function to call your API
async function callYourProviderAPI(apiKey, systemPrompt, userPrompt) {
  // Implementation here
}
```

Then update `popup.html` and `popup.js` to add the UI option.

### Modifying Help Levels

Edit the `buildSystemPrompt()` function in `background.js` to customize how the AI responds.

### Adding New Site Support

Edit the `content.js` file to add site-specific extraction logic:

```javascript
if (url.includes('yoursite.com')) {
  problemData = extractYourSite();
}
```

## 🐛 Troubleshooting

### "Unable to extract problem"
- Make sure you're on a specific problem page, not a list of problems
- Try refreshing the page and clicking the extension again
- The site might use dynamic loading - wait for the page to fully load

### "API key not found"
- Open `config.js` in the project folder and enter your API key
- Verify the key format matches your provider (sk-ant-, gsk_, or AIza)

### "API error: 401"
- Your API key is invalid or expired
- Get a new key from your provider's console

### Slow responses
- **Groq** is usually the fastest (sub-second responses)
- **Claude** can take 5-10 seconds for complex problems
- **Gemini** is usually 2-5 seconds

### Rate limit errors
- **Groq free**: 30 requests/minute limit
- **Gemini free**: 1500 requests/day limit
- Consider upgrading or switching providers

## 📝 License

MIT License - feel free to modify and distribute!

## 🤝 Contributing

Contributions welcome! Feel free to:
- Add support for more coding sites
- Improve problem extraction accuracy
- Add new AI providers
- Enhance the UI/UX
- Fix bugs

## ⚠️ Disclaimer

This extension is for educational purposes. Use it responsibly:
- Don't violate coding platform terms of service
- Use it for learning, not cheating in interviews or contests
- Understand the solutions, don't just copy-paste

## 🙏 Credits

- Llama 3 via Groq (Ultra-fast inference)
- Chrome Extension Manifest V3 framework

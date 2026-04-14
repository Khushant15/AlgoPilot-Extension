// popup.js - Handles popup UI interactions

let currentProblem = null;

// DOM Elements
const mainView = document.getElementById('mainView');
const getHelpBtn = document.getElementById('getHelpBtn');
const problemInfo = document.getElementById('problemInfo');
const problemTitle = document.getElementById('problemTitle');
const siteName = document.getElementById('siteName');
const loadingState = document.getElementById('loadingState');
const solutionContainer = document.getElementById('solutionContainer');
const solutionContent = document.getElementById('solutionContent');
const errorContainer = document.getElementById('errorContainer');
const errorMessage = document.getElementById('errorMessage');
const copyBtn = document.getElementById('copyBtn');

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  await extractProblem();
  setupEventListeners();
});

function setupEventListeners() {
  getHelpBtn.addEventListener('click', handleGetHelp);
  copyBtn.addEventListener('click', copySolution);
}

async function extractProblem() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    chrome.tabs.sendMessage(tab.id, { action: 'extractProblem' }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('Error extracting problem:', chrome.runtime.lastError);
        showError('Unable to extract problem. Make sure you\'re on a coding problem page.');
        return;
      }

      if (response && response.title) {
        currentProblem = response;
        displayProblemInfo(response);
      } else {
        showError('No problem detected on this page. Try navigating to a specific problem.');
      }
    });
  } catch (error) {
    console.error('Error:', error);
    showError('Error extracting problem information.');
  }
}

function displayProblemInfo(problem) {
  problemTitle.textContent = problem.title || 'Unknown Problem';
  siteName.textContent = `${problem.detectedSite || 'Unknown Site'} (${problem.language || 'Python'})`;
  problemInfo.classList.remove('hidden');
}

async function handleGetHelp() {
  if (!currentProblem) {
    showError('No problem detected. Please refresh and try again.');
    return;
  }

  const selectedLevel = document.querySelector('input[name="helpLevel"]:checked').value;

  hideError();
  solutionContainer.classList.add('hidden');
  loadingState.classList.remove('hidden');
  getHelpBtn.disabled = true;

  chrome.runtime.sendMessage({
    action: 'getSolution',
    data: {
      problem: currentProblem,
      helpLevel: selectedLevel
    }
  }, (response) => {
    loadingState.classList.add('hidden');
    getHelpBtn.disabled = false;

    if (response.error) {
      showError(response.error);
    } else if (response.success) {
      displaySolution(response.solution);
    }
  });
}

let rawSolution = '';

function displaySolution(solution) {
  rawSolution = solution;
  solutionContent.innerHTML = ''; // Clear existing content
  const structuredContent = parseMarkdown(solution);
  solutionContent.appendChild(structuredContent);
  solutionContainer.classList.remove('hidden');
  
  setTimeout(() => {
    solutionContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, 100);
}

function parseMarkdown(text) {
  const container = document.createElement('div');
  container.className = 'markdown-body';

  // Split content by code blocks
  const parts = text.split(/(```[\s\S]*?```)/g);

  parts.forEach(part => {
    if (part.startsWith('```')) {
      // Code block
      const match = part.match(/```(\w*)\n?([\s\S]*?)```/);
      
      if (match) {
        const lang = match[1] || '';
        const code = (match[2] || '').trim();
        
        if (code) {
          container.appendChild(createCodeBlock(code, lang));
        }
      }
    } else {
      // Normal text with basic formatting
      if (part.trim()) {
        const textNode = document.createElement('div');
        textNode.className = 'text-segment';
        
        // Basic markdown formatting replacements
        let formattedText = part
          .replace(/### (.*)/g, '<h3>$1</h3>')
          .replace(/## (.*)/g, '<h2>$1</h2>')
          .replace(/# (.*)/g, '<h1>$1</h1>')
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          .replace(/\*(.*?)\*/g, '<em>$1</em>')
          .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
          .replace(/\n/g, '<br>');
          
        textNode.innerHTML = formattedText;
        container.appendChild(textNode);
      }
    }
  });

  return container;
}

function createCodeBlock(code, lang) {
  const wrapper = document.createElement('div');
  wrapper.className = 'code-block-wrapper';

  const header = document.createElement('div');
  header.className = 'code-header';
  
  const langLabel = document.createElement('span');
  langLabel.className = 'code-lang';
  langLabel.textContent = lang || 'code';
  
  const copyBtn = document.createElement('button');
  copyBtn.className = 'code-copy-btn';
  copyBtn.innerHTML = '📋 Copy Code';
  copyBtn.onclick = () => {
    navigator.clipboard.writeText(code).then(() => {
      copyBtn.innerHTML = '✅ Copied!';
      setTimeout(() => copyBtn.innerHTML = '📋 Copy Code', 2000);
    });
  };

  header.appendChild(langLabel);
  header.appendChild(copyBtn);

  const pre = document.createElement('pre');
  const codeEl = document.createElement('code');
  codeEl.textContent = code;
  pre.appendChild(codeEl);

  wrapper.appendChild(header);
  wrapper.appendChild(pre);

  return wrapper;
}

function showError(message) {
  errorMessage.textContent = message;
  errorContainer.classList.remove('hidden');
}

function hideError() {
  errorContainer.classList.add('hidden');
}

function copySolution() {
  navigator.clipboard.writeText(rawSolution).then(() => {
    const originalText = copyBtn.textContent;
    copyBtn.textContent = '✓ Copied!';
    
    setTimeout(() => {
      copyBtn.textContent = originalText;
    }, 2000);
  }).catch(err => {
    console.error('Failed to copy:', err);
  });
}

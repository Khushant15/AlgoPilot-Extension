// content.js - Extracts problem information from coding websites

(function() {
  'use strict';

  // Listen for messages from popup
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'extractProblem') {
      const problemData = extractProblemFromPage();
      sendResponse(problemData);
    }
    return true;
  });

  function extractProblemFromPage() {
    const url = window.location.href;
    let problemData = {
      url: url,
      title: '',
      description: '',
      examples: [],
      constraints: '',
      detectedSite: detectSite(url),
      language: detectLanguage()
    };

    // Try site-specific extractors first
    if (url.includes('leetcode.com')) {
      problemData = extractLeetCode();
    } else if (url.includes('hackerrank.com')) {
      problemData = extractHackerRank();
    } else if (url.includes('codewars.com')) {
      problemData = extractCodewars();
    } else if (url.includes('codesignal.com')) {
      problemData = extractCodeSignal();
    } else {
      // Generic extraction for unknown sites
      problemData = extractGeneric();
    }

    problemData.url = url;
    return problemData;
  }

  function detectSite(url) {
    if (url.includes('leetcode.com')) return 'LeetCode';
    if (url.includes('hackerrank.com')) return 'HackerRank';
    if (url.includes('codewars.com')) return 'Codewars';
    if (url.includes('codesignal.com')) return 'CodeSignal';
    if (url.includes('codeforces.com')) return 'Codeforces';
    return 'Unknown';
  }
  
  function detectLanguage() {
    // LeetCode language detection
    const leetCodeLang = document.querySelector('#language-select')?.textContent || 
                        document.querySelector('[id*="language"]')?.textContent ||
                        document.querySelector('.ant-select-selection-selected-value')?.title;
    
    if (leetCodeLang) return leetCodeLang.trim();

    // HackerRank language detection
    const hackerRankLang = document.querySelector('.language-selector .select-value')?.textContent ||
                          document.querySelector('.language-dropdown button')?.textContent;
    
    if (hackerRankLang) return hackerRankLang.trim();

    // CodeSignal language detection
    const codeSignalLang = document.querySelector('.language-selector-value')?.textContent;
    
    if (codeSignalLang) return codeSignalLang.trim();

    // Default or generic search
    const genericLang = document.body.innerText.match(/(C\+\+|Python3?|Java|JavaScript|TypeScript|Go|Ruby|Rust|PHP|Kotlin|Swift)/i);
    
    return genericLang ? genericLang[0] : 'Python'; // Default to Python if not found
  }

  function extractLeetCode() {
    const title = document.querySelector('[data-cy="question-title"]')?.textContent.trim() || 
                  document.querySelector('.css-v3d350')?.textContent.trim() ||
                  document.querySelector('div[class*="title"]')?.textContent.trim() || '';
    
    const descriptionElement = document.querySelector('[data-track-load="description_content"]') ||
                               document.querySelector('.content__u3I1')  ||
                               document.querySelector('div[class*="content"]');
    
    const description = descriptionElement?.innerText || '';

    return {
      title: title,
      description: description,
      examples: extractExamples(description),
      constraints: extractConstraints(description),
      detectedSite: 'LeetCode',
      starterCode: document.querySelector('.monaco-editor')?.innerText?.slice(0, 1000) || ''
    };
  }

  function extractHackerRank() {
    const title = document.querySelector('.challenge-title')?.textContent.trim() ||
                  document.querySelector('h1')?.textContent.trim() || '';
    
    const description = document.querySelector('.challenge-body-html')?.innerText ||
                       document.querySelector('.problem-statement')?.innerText || '';

    return {
      title: title,
      description: description,
      examples: extractExamples(description),
      constraints: extractConstraints(description),
      detectedSite: 'HackerRank'
    };
  }

  function extractCodewars() {
    const title = document.querySelector('h4')?.textContent.trim() || '';
    const description = document.querySelector('.markdown')?.innerText || '';

    return {
      title: title,
      description: description,
      examples: extractExamples(description),
      constraints: extractConstraints(description),
      detectedSite: 'Codewars'
    };
  }

  function extractCodeSignal() {
    const title = document.querySelector('[class*="task-title"]')?.textContent.trim() ||
                  document.querySelector('h1')?.textContent.trim() || '';
    
    const description = document.querySelector('[class*="task-description"]')?.innerText ||
                       document.querySelector('[class*="markdown"]')?.innerText || '';

    return {
      title: title,
      description: description,
      examples: extractExamples(description),
      constraints: extractConstraints(description),
      detectedSite: 'CodeSignal'
    };
  }

  function extractGeneric() {
    // Generic extraction strategy for unknown sites
    const title = document.querySelector('h1')?.textContent.trim() ||
                  document.querySelector('h2')?.textContent.trim() ||
                  document.title || '';
    
    // Try to find the main content area
    const contentSelectors = [
      'main',
      '[role="main"]',
      '.problem-description',
      '.question-content',
      '.problem-statement',
      'article',
      '.content'
    ];

    let description = '';
    for (const selector of contentSelectors) {
      const element = document.querySelector(selector);
      if (element && element.innerText.length > 100) {
        description = element.innerText;
        break;
      }
    }

    // If still empty, get all visible text
    if (!description) {
      description = document.body.innerText.slice(0, 5000);
    }

    return {
      title: title,
      description: description,
      examples: extractExamples(description),
      constraints: extractConstraints(description),
      detectedSite: 'Unknown'
    };
  }

  function extractExamples(text) {
    const examples = [];
    const exampleRegex = /Example\s*\d*:?\s*(.*?)(?=Example\s*\d|Constraints:|Note:|$)/gis;
    const matches = text.matchAll(exampleRegex);
    
    for (const match of matches) {
      examples.push(match[1].trim());
    }
    
    return examples;
  }

  function extractConstraints(text) {
    const constraintsMatch = text.match(/Constraints?:?\s*(.*?)(?=\n\n|Example|Note:|$)/is);
    return constraintsMatch ? constraintsMatch[1].trim() : '';
  }

})();

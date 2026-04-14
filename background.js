// background.js - Handles API calls to Groq
importScripts('config.js');

const API_CONFIGS = {
  groq: {
    url: 'https://api.groq.com/openai/v1/chat/completions',
    defaultModel: 'llama-3.3-70b-versatile'
  }
};

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getSolution') {
    handleGetSolution(request.data)
      .then(sendResponse)
      .catch(error => {
        console.error('Error getting solution:', error);
        sendResponse({ error: error.message });
      });
    return true; // Keep channel open for async response
  }
});

async function handleGetSolution(data) {
  const { problem, helpLevel } = data;
  
  const apiKey = CONFIG.GROQ_API_KEY;

  if (!apiKey || apiKey.includes('your_')) {
    return { error: `Groq API key not properly configured in config.js` };
  }

  const systemPrompt = buildSystemPrompt(helpLevel, problem.language, problem.detectedSite);
  const userPrompt = buildUserPrompt(problem);

  try {
    return await callGroqAPI(apiKey, systemPrompt, userPrompt);
  } catch (error) {
    return { 
      error: `Failed to get solution from Groq: ${error.message}` 
    };
  }
}

async function callGroqAPI(apiKey, systemPrompt, userPrompt) {
  const response = await fetch(API_CONFIGS.groq.url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: API_CONFIGS.groq.defaultModel,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 4000
    })
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || `API error: ${response.status}`);
  }

  const result = await response.json();
  return { 
    success: true, 
    solution: result.choices[0].message.content
  };
}

function buildSystemPrompt(helpLevel, language, site) {
  const langPrompt = language ? `Strictly use ${language} for any code snippets.` : "Use the language the user is currently solving the problem in, or Python/JavaScript if unknown.";
  const sitePrompt = site === 'LeetCode' ? "Since this is LeetCode, ensure your code is wrapped in the standard 'class Solution:' block or the appropriate structure for the detected language." : "";
  
  const prompts = {
    'hints': `You are a coding mentor who provides helpful hints and guidance without giving away the full solution. 
- Give strategic hints about the approach
- Ask guiding questions
- Suggest relevant algorithms or data structures. ${langPrompt}
- Help the student think through the problem
- Do NOT provide complete code solutions`,

    'stepByStep': `You are a coding tutor who provides step-by-step explanations.
- Break down the solution into clear steps
- Explain the reasoning for each step
- Provide pseudocode or algorithmic descriptions. ${langPrompt}
- Include time and space complexity analysis
- You may provide code snippets for tricky parts, but encourage the user to implement it themselves`,

    'fullSolution': `You are an expert coding instructor who provides complete, well-explained solutions.
- Provide a fully working solution. ${langPrompt}
- **CRITICAL FOR LEETCODE:** If the site is LeetCode, you MUST wrap your solution in a 'class Solution:' block and use the standard method signature (e.g., 'def isPalindrome(self, x: int) -> bool:' for Python).
- Your code must be ready-to-paste. Do not include extraneous test cases or print statements in the main code block unless requested.
- Explain the approach and algorithm used, and include time and space complexity analysis.`
  };

  return prompts[helpLevel] || prompts['hints'];
}

function buildUserPrompt(problem) {
  let prompt = `Please help me with this coding problem:\n\n`;
  
  if (problem.title) {
    prompt += `**Title:** ${problem.title}\n\n`;
  }
  
  if (problem.description) {
    prompt += `**Problem Description:**\n${problem.description}\n\n`;
  }
  
  if (problem.examples && problem.examples.length > 0) {
    prompt += `**Examples:**\n${problem.examples.join('\n\n')}\n\n`;
  }
  
  if (problem.constraints) {
    prompt += `**Constraints:**\n${problem.constraints}\n\n`;
  }

  if (problem.starterCode) {
    prompt += `**Starter Code/Signature:**\n\`\`\`\n${problem.starterCode}\n\`\`\`\n\n`;
  }

  prompt += `Source: ${problem.detectedSite || 'Unknown'} (${problem.url})`;
  
  return prompt;
}

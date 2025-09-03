let autoInterval;
let scheduledTimeouts = [];
let currentMessages = ["Yes Sir", "Ok Sir", "Clear Sir", "Understood"];

// Listen for popup messages
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  console.log("Background received:", msg);
  
  switch (msg.action) {
    case "sendTest":
      injectMessage(msg.message || "Yes Sir");
      break;
      
    case "startAuto":
      startAutoMessaging(msg.interval, msg.messages);
      break;
      
    case "stopAuto":
      stopAutoMessaging();
      break;
      
    case "updateInterval":
      if (autoInterval) {
        stopAutoMessaging();
        startAutoMessaging(msg.interval, currentMessages);
      }
      break;
      
    case "updateMessages":
      currentMessages = msg.messages || currentMessages;
      break;
      
    case "scheduleMessage":
      scheduleMessage(msg.message, msg.time);
      break;
      
    case "stopScheduler":
      clearScheduledMessages();
      break;
  }
});

function startAutoMessaging(interval, messages) {
  stopAutoMessaging(); // Clear any existing interval
  
  if (messages && messages.length > 0) {
    currentMessages = messages;
  }
  
  const [min, max] = interval.split("-").map(Number);
  
  const sendRandomMessage = () => {
    const randomMsg = currentMessages[Math.floor(Math.random() * currentMessages.length)];
    injectMessage(randomMsg);
    
    // Schedule next message with random interval
    const nextInterval = (Math.floor(Math.random() * (max - min + 1)) + min) * 60 * 1000;
    autoInterval = setTimeout(sendRandomMessage, nextInterval);
  };
  
  // Send first message after initial random delay
  const initialDelay = (Math.floor(Math.random() * (max - min + 1)) + min) * 60 * 1000;
  autoInterval = setTimeout(sendRandomMessage, initialDelay);
  
  console.log(`Auto messaging started with ${min}-${max} minute intervals`);
}

function stopAutoMessaging() {
  if (autoInterval) {
    clearTimeout(autoInterval);
    autoInterval = null;
    console.log("Auto messaging stopped");
  }
}

function scheduleMessage(message, time) {
  const now = new Date();
  const [hours, minutes] = time.split(":").map(Number);
  const target = new Date();
  target.setHours(hours, minutes, 0, 0);
  
  // If time has passed today, schedule for tomorrow
  if (target <= now) {
    target.setDate(target.getDate() + 1);
  }
  
  const delay = target.getTime() - now.getTime();
  
  if (delay > 0) {
    const timeoutId = setTimeout(() => {
      injectMessage(message);
      // Remove from scheduled timeouts array
      scheduledTimeouts = scheduledTimeouts.filter(id => id !== timeoutId);
    }, delay);
    
    scheduledTimeouts.push(timeoutId);
    console.log(`Message "${message}" scheduled for ${time} (${delay}ms from now)`);
  }
}

function clearScheduledMessages() {
  scheduledTimeouts.forEach(timeoutId => clearTimeout(timeoutId));
  scheduledTimeouts = [];
  console.log("All scheduled messages cleared");
}

// Enhanced message injection function
async function injectMessage(message) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab) {
      console.error("No active tab found");
      return;
    }

    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: injectIntoPage,
      args: [message]
    });
    
    console.log(`Message "${message}" injection attempted`);
  } catch (error) {
    console.error("Failed to inject message:", error);
  }
}

// Universal function that runs in the page context
function injectIntoPage(message) {
  console.log('PhantomPresence: Starting message injection for:', message);
  
  // Comprehensive selectors for maximum compatibility
  const universalSelectors = [
    // Codetantra and LMS specific
    "textarea[placeholder*='Type']",
    "textarea[placeholder*='type']", 
    "textarea[placeholder*='message']",
    "textarea[placeholder*='Message']",
    "textarea[placeholder*='chat']",
    "textarea[placeholder*='Chat']",
    "textarea[placeholder*='comment']",
    "textarea[placeholder*='Comment']",
    "input[placeholder*='Type']",
    "input[placeholder*='type']",
    "input[placeholder*='message']",
    "input[placeholder*='Message']",
    "input[placeholder*='chat']",
    "input[placeholder*='Chat']",
    
    // Popular chat platforms
    "div[data-testid*='message-composer']",
    "div[contenteditable='true'][role='textbox']",
    "div[contenteditable='true'][data-testid*='composer']",
    "textarea[data-testid*='message']",
    "div[aria-label*='message' i][contenteditable='true']",
    "div[aria-label*='type' i][contenteditable='true']",
    "div[aria-label*='chat' i][contenteditable='true']",
    
    // WhatsApp Web
    "div[data-testid='conversation-compose-box-input']",
    "div[title='Type a message'][contenteditable='true']",
    "div[data-tab='10'][contenteditable='true']",
    
    // Telegram Web
    "div[contenteditable='true'][data-placeholder*='message']",
    "div.composer_rich_textarea",
    
    // Discord
    "div[role='textbox'][data-slate-editor='true']",
    "div[aria-label*='Message' i][contenteditable='true']",
    
    // Facebook Messenger
    "div[contenteditable='true'][data-text='true']",
    "div[aria-label*='Type a message' i]",
    
    // Slack
    "div[data-qa='message_input']",
    "div[contenteditable='true'][role='textbox'][aria-label*='message' i]",
    
    // Generic chat interfaces
    "textarea#chatInput",
    "input.chatBox",
    "input.chat-input",
    "textarea.chat-input",
    ".chat-input textarea",
    ".chat-input input[type='text']",
    ".message-input textarea",
    ".message-input input[type='text']",
    "div[class*='chat'] textarea",
    "div[class*='Chat'] textarea",
    "div[class*='message'] textarea",
    "div[class*='Message'] textarea",
    "div[id*='chat'] textarea",
    "div[id*='message'] textarea",
    "div[role='textbox']",
    "div[contenteditable='true']",
    
    // Generic fallbacks
    "textarea",
    "input[type='text']",
    "input:not([type])"
  ];

  // Find the best chat input
  let chatInput = findBestChatInput(universalSelectors);
  
  if (!chatInput) {
    console.warn("PhantomPresence: No suitable chat input found");
    return false;
  }

  console.log('PhantomPresence: Found chat input:', chatInput);

  // Find send button
  const sendButton = findUniversalSendButton(chatInput);
  console.log('PhantomPresence: Found send button:', sendButton);
  
  try {
    // Inject the message
    const success = performMessageInjection(chatInput, message, sendButton);
    
    if (success) {
      console.log('PhantomPresence: Message injection completed successfully');
    } else {
      console.warn('PhantomPresence: Message injection failed');
    }
    
    return success;
  } catch (error) {
    console.error("PhantomPresence: Error during injection:", error);
    return false;
  }
}

function findBestChatInput(selectors) {
  let candidates = [];
  
  // Try each selector and collect visible candidates
  for (const selector of selectors) {
    try {
      const elements = document.querySelectorAll(selector);
      for (const element of elements) {
        if (isElementVisible(element) && isLikelyInputField(element)) {
          candidates.push({
            element: element,
            score: calculateInputScore(element, selector)
          });
        }
      }
    } catch (e) {
      // Ignore selector errors
    }
  }
  
  if (candidates.length === 0) {
    return null;
  }
  
  // Sort by score and return the best candidate
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0].element;
}

function calculateInputScore(element, selector) {
  let score = 0;
  
  // Base score from selector priority
  if (selector.includes('placeholder')) score += 100;
  if (selector.includes('chat') || selector.includes('Chat')) score += 80;
  if (selector.includes('message') || selector.includes('Message')) score += 80;
  if (selector.includes('Type') || selector.includes('type')) score += 70;
  if (element.tagName.toLowerCase() === 'textarea') score += 50;
  if (element.isContentEditable) score += 40;
  
  // Size-based scoring (larger inputs are more likely to be chat inputs)
  const area = element.offsetWidth * element.offsetHeight;
  score += Math.min(area / 1000, 50); // Up to 50 points for size
  
  // Position-based scoring (inputs near bottom are more likely to be chat inputs)
  const rect = element.getBoundingClientRect();
  const windowHeight = window.innerHeight;
  const relativePosition = rect.top / windowHeight;
  if (relativePosition > 0.7) score += 30; // Bottom half of screen
  
  // Check for relevant attributes
  const placeholder = element.placeholder?.toLowerCase() || '';
  const className = element.className?.toLowerCase() || '';
  const id = element.id?.toLowerCase() || '';
  const ariaLabel = element.getAttribute('aria-label')?.toLowerCase() || '';
  
  const relevantKeywords = ['chat', 'message', 'type', 'write', 'compose', 'input'];
  relevantKeywords.forEach(keyword => {
    if (placeholder.includes(keyword)) score += 20;
    if (className.includes(keyword)) score += 15;
    if (id.includes(keyword)) score += 15;
    if (ariaLabel.includes(keyword)) score += 10;
  });
  
  return score;
}

function findUniversalSendButton(inputElement) {
  const sendSelectors = [
    // Generic send buttons
    "button[type='submit']",
    "button[aria-label*='Send' i]",
    "button[aria-label*='send' i]",
    "button[title*='Send' i]",
    "button[title*='send' i]",
    "button.send",
    "button#send",
    "button#sendButton",
    ".send-btn",
    ".send-button",
    
    // Icon-based send buttons
    "button[data-testid*='send']",
    "button svg[data-testid*='send']",
    "button:has(svg[data-testid*='send'])",
    
    // Platform-specific
    "div[data-testid='send']",
    "span[data-testid='send']",
    "button[data-tab='11']", // WhatsApp
    "button.composer_send_button", // Telegram
    
    // Generic buttons near input
    "button",
    "[role='button']",
    "input[type='submit']"
  ];
  
  // First, search in input's container
  let container = findInputContainer(inputElement);
  if (container) {
    for (const selector of sendSelectors) {
      const button = container.querySelector(selector);
      if (button && isElementVisible(button) && isSendButton(button)) {
        return button;
      }
    }
  }
  
  // Global search as fallback
  for (const selector of sendSelectors) {
    const buttons = document.querySelectorAll(selector);
    for (const button of buttons) {
      if (isElementVisible(button) && isSendButton(button)) {
        return button;
      }
    }
  }
  
  return null;
}

function findInputContainer(inputElement) {
  let element = inputElement;
  let maxDepth = 5; // Don't go too far up
  
  while (element && maxDepth > 0) {
    element = element.parentElement;
    if (!element) break;
    
    // Check if this container likely contains both input and send button
    const hasForm = element.tagName.toLowerCase() === 'form';
    const hasChat = element.className?.toLowerCase().includes('chat') || 
                   element.id?.toLowerCase().includes('chat');
    const hasMessage = element.className?.toLowerCase().includes('message') || 
                      element.id?.toLowerCase().includes('message');
    const hasButtons = element.querySelectorAll('button, [role="button"]').length > 0;
    
    if ((hasForm || hasChat || hasMessage) && hasButtons) {
      return element;
    }
    
    maxDepth--;
  }
  
  return inputElement.parentElement?.parentElement || document;
}

function isSendButton(button) {
  const text = button.textContent?.toLowerCase().trim() || '';
  const title = button.title?.toLowerCase() || '';
  const ariaLabel = button.getAttribute('aria-label')?.toLowerCase() || '';
  const className = button.className?.toLowerCase() || '';
  
  const sendKeywords = ['send', 'submit', 'post', '→', '➤', '⟶', '▶', '►'];
  
  return sendKeywords.some(keyword =>
    text.includes(keyword) ||
    title.includes(keyword) ||
    ariaLabel.includes(keyword) ||
    className.includes(keyword)
  ) || text === '' && button.offsetWidth < 60 && button.offsetHeight < 60; // Icon buttons
}

function performMessageInjection(inputElement, message, sendButton) {
  try {
    // Focus the input
    inputElement.focus();
    inputElement.click();
    
    // Clear existing content and set new message
    if (inputElement.isContentEditable) {
      // For contenteditable elements
      inputElement.innerHTML = '';
      inputElement.textContent = message;
      
      // Move cursor to end
      const range = document.createRange();
      range.selectNodeContents(inputElement);
      range.collapse(false);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      
      // Trigger events
      inputElement.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText' }));
      inputElement.dispatchEvent(new Event('change', { bubbles: true }));
    } else {
      // For regular inputs/textareas
      inputElement.value = message;
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      inputElement.dispatchEvent(new Event('change', { bubbles: true }));
    }
    
    // Wait a moment then send
    setTimeout(() => {
      if (sendButton && isElementVisible(sendButton)) {
        // Click send button
        sendButton.focus();
        sendButton.click();
        sendButton.dispatchEvent(new MouseEvent('click', { 
          bubbles: true, 
          cancelable: true, 
          view: window 
        }));
        console.log('PhantomPresence: Message sent via button');
      } else {
        // Fallback: Enter key
        const enterEvents = [
          new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }),
          new KeyboardEvent('keypress', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }),
          new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true })
        ];
        
        enterEvents.forEach(event => inputElement.dispatchEvent(event));
        console.log('PhantomPresence: Message sent via Enter key');
      }
    }, 200);
    
    return true;
  } catch (error) {
    console.error('PhantomPresence: Injection error:', error);
    return false;
  }
}

function isElementVisible(element) {
  if (!element) return false;
  
  const style = window.getComputedStyle(element);
  return style.display !== 'none' && 
         style.visibility !== 'hidden' && 
         style.opacity !== '0' &&
         element.offsetParent !== null &&
         element.offsetWidth > 0 &&
         element.offsetHeight > 0;
}

function isLikelyInputField(element) {
  const tagName = element.tagName.toLowerCase();
  const type = element.type?.toLowerCase();
  
  return (tagName === 'textarea') || 
         (tagName === 'input' && (type === 'text' || !type)) ||
         (element.isContentEditable);
}
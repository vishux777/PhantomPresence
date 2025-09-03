// Enhanced content script for PhantomPresence - Universal message injection
(function() {
  'use strict';
  
  console.log('PhantomPresence: Content script loaded and ready');
  
  // Global state
  let lastInjectionTime = 0;
  let injectionCount = 0;
  
  // Utility function to check if element is visible and interactive
  function isVisible(element) {
    if (!element) return false;
    
    const style = window.getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    
    return style &&
           style.display !== 'none' &&
           style.visibility !== 'hidden' &&
           style.opacity !== '0' &&
           element.offsetParent !== null &&
           rect.width > 0 &&
           rect.height > 0 &&
           rect.top < window.innerHeight &&
           rect.bottom > 0;
  }
  
  // Comprehensive chat input detection
  function findUniversalChatInput() {
    console.log('PhantomPresence: Searching for chat input...');
    
    // Mega-selector list for maximum compatibility
    const selectorGroups = [
      // High priority: Specific platform selectors
      {
        name: 'Platform Specific',
        selectors: [
          // Codetantra/LMS
          "textarea[placeholder*='Type' i]",
          "textarea[placeholder*='message' i]",
          "textarea[placeholder*='chat' i]",
          "input[placeholder*='Type' i]",
          "input[placeholder*='message' i]",
          "input[placeholder*='chat' i]",
          
          // WhatsApp Web
          "div[data-testid='conversation-compose-box-input']",
          "div[title*='Type a message' i][contenteditable='true']",
          "div[data-tab='10'][contenteditable='true']",
          
          // Telegram
          "div[contenteditable='true'][data-placeholder*='message' i]",
          "div.composer_rich_textarea",
          "div.im_message_field_wrap textarea",
          
          // Discord
          "div[role='textbox'][data-slate-editor='true']",
          "div[aria-label*='Message' i][contenteditable='true']",
          "div[class*='textArea'][role='textbox']",
          
          // Facebook Messenger
          "div[contenteditable='true'][data-text='true']",
          "div[aria-label*='Type a message' i]",
          "div[data-testid='message-composer-input']",
          
          // Slack
          "div[data-qa='message_input']",
          "div[contenteditable='true'][role='textbox'][aria-label*='message' i]",
          "div[data-qa='composer_input_container'] div[contenteditable='true']",
          
          // Microsoft Teams
          "div[contenteditable='true'][role='textbox'][data-tid='ckeditor']",
          "div[data-tid='ckeditor-composer']",
          
          // Google Chat
          "div[contenteditable='true'][aria-label*='message' i]",
          "textarea[aria-label*='message' i]"
        ]
      },
      
      // Medium priority: Generic patterns
      {
        name: 'Generic Chat',
        selectors: [
          "div[data-testid*='message' i][contenteditable='true']",
          "div[data-testid*='composer' i][contenteditable='true']",
          "div[data-testid*='input' i][contenteditable='true']",
          "textarea[data-testid*='message' i]",
          "input[data-testid*='message' i]",
          "div[aria-label*='message' i][contenteditable='true']",
          "div[aria-label*='type' i][contenteditable='true']",
          "div[aria-label*='chat' i][contenteditable='true']",
          "div[aria-label*='write' i][contenteditable='true']",
          "div[aria-label*='compose' i][contenteditable='true']"
        ]
      },
      
      // Lower priority: Common patterns
      {
        name: 'Common Patterns',
        selectors: [
          "textarea#chatInput",
          "input#chatInput",
          "textarea.chat-input",
          "input.chat-input",
          "textarea.chatBox",
          "input.chatBox",
          ".chat-input textarea",
          ".chat-input input[type='text']",
          ".message-input textarea",
          ".message-input input[type='text']",
          ".compose-input textarea",
          ".compose-input input[type='text']",
          "div[class*='chat' i] textarea",
          "div[class*='Chat'] textarea",
          "div[class*='message' i] textarea",
          "div[class*='Message'] textarea",
          "div[id*='chat' i] textarea",
          "div[id*='message' i] textarea",
          "form[class*='chat' i] textarea",
          "form[class*='message' i] textarea"
        ]
      },
      
      // Fallback: Generic elements
      {
        name: 'Generic Fallbacks',
        selectors: [
          "div[role='textbox'][contenteditable='true']",
          "div[contenteditable='true']",
          "textarea[placeholder]",
          "input[type='text'][placeholder]",
          "textarea",
          "input[type='text']",
          "input:not([type])"
        ]
      }
    ];
    
    let bestCandidate = null;
    let bestScore = 0;
    
    // Try each selector group in priority order
    for (const group of selectorGroups) {
      console.log(`PhantomPresence: Trying ${group.name} selectors...`);
      
      for (const selector of group.selectors) {
        try {
          const elements = document.querySelectorAll(selector);
          
          for (const element of elements) {
            if (isVisible(element) && isLikelyInputField(element)) {
              const score = calculateInputScore(element, selector, group.name);
              
              if (score > bestScore) {
                bestScore = score;
                bestCandidate = element;
                console.log(`PhantomPresence: Found better candidate with score ${score}:`, element);
              }
            }
          }
        } catch (e) {
          // Ignore selector errors
        }
      }
      
      // If we found a good candidate in a high-priority group, use it
      if (bestCandidate && bestScore > 50 && group.name !== 'Generic Fallbacks') {
        break;
      }
    }
    
    return bestCandidate;
  }
  
  function isLikelyInputField(element) {
    const tagName = element.tagName.toLowerCase();
    const type = element.type?.toLowerCase();
    const placeholder = element.placeholder?.toLowerCase() || '';
    const className = element.className?.toLowerCase() || '';
    const id = element.id?.toLowerCase() || '';
    const ariaLabel = element.getAttribute('aria-label')?.toLowerCase() || '';
    
    // Must be a text input element
    const isTextInput = (tagName === 'textarea') ||
                       (tagName === 'input' && (type === 'text' || !type)) ||
                       (element.isContentEditable);
    
    if (!isTextInput) return false;
    
    // Check for relevant keywords
    const relevantKeywords = ['chat', 'message', 'msg', 'text', 'input', 'comment', 'type', 'write', 'compose'];
    const hasRelevantKeyword = relevantKeywords.some(keyword =>
      placeholder.includes(keyword) ||
      className.includes(keyword) ||
      id.includes(keyword) ||
      ariaLabel.includes(keyword)
    );
    
    // Element should be reasonably sized (not tiny hidden inputs)
    const minSize = element.offsetWidth > 50 && element.offsetHeight > 20;
    
    return hasRelevantKeyword || minSize;
  }
  
  function calculateInputScore(element, selector, groupName) {
    let score = 0;
    
    // Base score from group priority
    switch (groupName) {
      case 'Platform Specific': score += 100; break;
      case 'Generic Chat': score += 75; break;
      case 'Common Patterns': score += 50; break;
      case 'Generic Fallbacks': score += 25; break;
    }
    
    // Selector-based scoring
    if (selector.includes('placeholder')) score += 30;
    if (selector.includes('data-testid')) score += 25;
    if (selector.includes('aria-label')) score += 20;
    if (selector.includes('chat') || selector.includes('Chat')) score += 20;
    if (selector.includes('message') || selector.includes('Message')) score += 20;
    if (selector.includes('Type') || selector.includes('type')) score += 15;
    
    // Element type scoring
    if (element.tagName.toLowerCase() === 'textarea') score += 20;
    if (element.isContentEditable) score += 15;
    
    // Size-based scoring
    const area = element.offsetWidth * element.offsetHeight;
    score += Math.min(area / 2000, 25); // Up to 25 points for size
    
    // Position scoring (lower on page = more likely to be chat input)
    const rect = element.getBoundingClientRect();
    const relativePosition = rect.bottom / window.innerHeight;
    if (relativePosition > 0.5) score += 15; // Lower half of screen
    if (relativePosition > 0.8) score += 10; // Bottom portion
    
    // Attribute scoring
    const placeholder = element.placeholder?.toLowerCase() || '';
    const className = element.className?.toLowerCase() || '';
    const id = element.id?.toLowerCase() || '';
    const ariaLabel = element.getAttribute('aria-label')?.toLowerCase() || '';
    
    const keywords = ['chat', 'message', 'type', 'write', 'compose', 'input', 'text'];
    keywords.forEach(keyword => {
      if (placeholder.includes(keyword)) score += 10;
      if (className.includes(keyword)) score += 8;
      if (id.includes(keyword)) score += 8;
      if (ariaLabel.includes(keyword)) score += 6;
    });
    
    return score;
  }
  
  // Enhanced send button detection
  function findUniversalSendButton(inputElement) {
    console.log('PhantomPresence: Searching for send button...');
    
    const sendButtonSelectors = [
      // Platform-specific send buttons
      "button[data-testid*='send' i]",
      "div[data-testid*='send' i]",
      "span[data-testid*='send' i]",
      "button[data-tab='11']", // WhatsApp
      "button.composer_send_button", // Telegram
      "div[aria-label*='Send' i][role='button']",
      "span[aria-label*='Send' i][role='button']",
      
      // Generic send buttons
      "button[type='submit']",
      "button[aria-label*='Send' i]",
      "button[title*='Send' i]",
      "input[type='submit']",
      "button.send",
      "button#send",
      "button#sendButton",
      ".send-btn",
      ".send-button",
      "button[class*='send' i]",
      "[role='button'][aria-label*='send' i]",
      
      // Icon-based buttons (look for common send icons)
      "button svg",
      "button:has(svg)",
      "div[role='button'] svg",
      "span[role='button'] svg"
    ];
    
    // First search in input's container
    let searchContainer = findInputContainer(inputElement);
    
    for (const selector of sendButtonSelectors) {
      try {
        const buttons = searchContainer ? 
          searchContainer.querySelectorAll(selector) : 
          document.querySelectorAll(selector);
          
        for (const button of buttons) {
          if (isVisible(button) && isSendButton(button)) {
            console.log('PhantomPresence: Found send button:', button);
            return button;
          }
        }
      } catch (e) {
        // Ignore selector errors
      }
    }
    
    return null;
  }
  
  function findInputContainer(inputElement) {
    let element = inputElement;
    let depth = 0;
    const maxDepth = 8;
    
    while (element && depth < maxDepth) {
      element = element.parentElement;
      if (!element) break;
      
      const hasButtons = element.querySelectorAll('button, [role="button"], input[type="submit"]').length > 0;
      const isContainer = element.tagName.toLowerCase() === 'form' ||
                         element.className?.toLowerCase().includes('chat') ||
                         element.className?.toLowerCase().includes('message') ||
                         element.className?.toLowerCase().includes('compose') ||
                         element.id?.toLowerCase().includes('chat') ||
                         element.id?.toLowerCase().includes('message');
      
      if (hasButtons && (isContainer || depth > 2)) {
        return element;
      }
      
      depth++;
    }
    
    return document;
  }
  
  function isSendButton(button) {
    const text = button.textContent?.toLowerCase().trim() || '';
    const title = button.title?.toLowerCase() || '';
    const ariaLabel = button.getAttribute('aria-label')?.toLowerCase() || '';
    const className = button.className?.toLowerCase() || '';
    const id = button.id?.toLowerCase() || '';
    
    // Check for send-related text
    const sendKeywords = ['send', 'submit', 'post', 'go', '→', '➤', '⟶', '▶', '►', '⏎'];
    const hasSendText = sendKeywords.some(keyword =>
      text.includes(keyword) ||
      title.includes(keyword) ||
      ariaLabel.includes(keyword) ||
      className.includes(keyword) ||
      id.includes(keyword)
    );
    
    // Check for send-related SVG/icons
    const svg = button.querySelector('svg');
    if (svg) {
      const svgText = svg.outerHTML.toLowerCase();
      const iconKeywords = ['send', 'arrow', 'chevron', 'triangle'];
      const hasSendIcon = iconKeywords.some(keyword => svgText.includes(keyword));
      if (hasSendIcon) return true;
    }
    
    // Small buttons without text are likely icon buttons
    const isIconButton = text === '' && 
                        button.offsetWidth < 80 && 
                        button.offsetHeight < 80 &&
                        button.offsetWidth > 20 &&
                        button.offsetHeight > 20;
    
    return hasSendText || isIconButton;
  }
  
  // Enhanced typing simulation with multiple approaches
  async function simulateTyping(element, text) {
    console.log('PhantomPresence: Starting typing simulation...');
    
    try {
      // Focus the element
      element.focus();
      element.click();
      
      // Wait for focus to settle
      await sleep(100);
      
      // Clear existing content
      if (element.isContentEditable) {
        // For contenteditable elements
        element.innerHTML = '';
        element.textContent = '';
        
        // Set the text content
        element.textContent = text;
        
        // Move cursor to end
        try {
          const range = document.createRange();
          range.selectNodeContents(element);
          range.collapse(false);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
        } catch (e) {
          console.warn('PhantomPresence: Could not set cursor position');
        }
        
        // Trigger input events
        element.dispatchEvent(new InputEvent('input', { 
          bubbles: true, 
          inputType: 'insertText',
          data: text 
        }));
        element.dispatchEvent(new Event('change', { bubbles: true }));
        
      } else {
        // For regular inputs/textareas
        element.value = text;
        
        // Trigger events
        element.dispatchEvent(new Event('input', { bubbles: true }));
        element.dispatchEvent(new Event('change', { bubbles: true }));
        element.dispatchEvent(new Event('keyup', { bubbles: true }));
      }
      
      console.log('PhantomPresence: Text inserted successfully');
      return true;
      
    } catch (error) {
      console.error('PhantomPresence: Typing simulation failed:', error);
      return false;
    }
  }
  
  // Enhanced send simulation with multiple methods
  async function simulateSend(inputElement, sendButton) {
    console.log('PhantomPresence: Attempting to send message...');
    
    try {
      if (sendButton && isVisible(sendButton)) {
        // Method 1: Click the send button
        console.log('PhantomPresence: Using send button');
        
        sendButton.focus();
        await sleep(50);
        
        // Try multiple click events
        sendButton.click();
        sendButton.dispatchEvent(new MouseEvent('click', { 
          bubbles: true, 
          cancelable: true, 
          view: window 
        }));
        sendButton.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        sendButton.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
        
        console.log('PhantomPresence: Send button clicked');
        return true;
      }
      
      // Method 2: Enter key simulation
      console.log('PhantomPresence: Using Enter key fallback');
      
      inputElement.focus();
      await sleep(50);
      
      const enterEvents = [
        new KeyboardEvent('keydown', { 
          key: 'Enter', 
          code: 'Enter', 
          keyCode: 13, 
          which: 13, 
          bubbles: true,
          cancelable: true
        }),
        new KeyboardEvent('keypress', { 
          key: 'Enter', 
          code: 'Enter', 
          keyCode: 13, 
          which: 13, 
          bubbles: true,
          cancelable: true
        }),
        new KeyboardEvent('keyup', { 
          key: 'Enter', 
          code: 'Enter', 
          keyCode: 13, 
          which: 13, 
          bubbles: true,
          cancelable: true
        })
      ];
      
      for (const event of enterEvents) {
        inputElement.dispatchEvent(event);
        await sleep(10);
      }
      
      console.log('PhantomPresence: Enter key events dispatched');
      return true;
      
    } catch (error) {
      console.error('PhantomPresence: Send simulation failed:', error);
      return false;
    }
  }
  
  // Main message delivery function
  async function deliverMessage(message) {
    console.log('PhantomPresence: Starting message delivery for:', message);
    
    // Rate limiting
    const now = Date.now();
    if (now - lastInjectionTime < 1000) {
      console.warn('PhantomPresence: Rate limited, too soon since last injection');
      return { status: 'failed', reason: 'rate-limited' };
    }
    
    try {
      // Find input element
      const inputElement = findUniversalChatInput();
      if (!inputElement) {
        console.warn('PhantomPresence: No suitable chat input found');
        return { status: 'failed', reason: 'no-input-found' };
      }
      
      console.log('PhantomPresence: Using input element:', inputElement);
      
      // Find send button
      const sendButton = findUniversalSendButton(inputElement);
      console.log('PhantomPresence: Send mechanism:', sendButton ? 'button' : 'keyboard');
      
      // Type the message
      const typingSuccess = await simulateTyping(inputElement, message);
      if (!typingSuccess) {
        return { status: 'failed', reason: 'typing-failed' };
      }
      
      // Wait before sending
      await sleep(300 + Math.random() * 200);
      
      // Send the message
      const sendSuccess = await simulateSend(inputElement, sendButton);
      if (!sendSuccess) {
        return { status: 'failed', reason: 'send-failed' };
      }
      
      // Update tracking
      lastInjectionTime = now;
      injectionCount++;
      
      console.log(`PhantomPresence: Message delivered successfully (${injectionCount} total)`);
      return { status: 'success', message: message };
      
    } catch (error) {
      console.error('PhantomPresence: Delivery failed with error:', error);
      return { status: 'failed', reason: 'exception', error: error.message };
    }
  }
  
  // Utility function for delays
  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
  
  // Listen for runtime messages
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request && request.type === 'PHANTOM_SEND') {
      console.log('PhantomPresence: Received injection request:', request);
      
      deliverMessage(request.text).then(result => {
        console.log('PhantomPresence: Delivery completed:', result);
        sendResponse(result);
      }).catch(error => {
        console.error('PhantomPresence: Delivery error:', error);
        sendResponse({ status: 'failed', reason: 'exception', error: error.message });
      });
      
      return true; // Keep message channel open for async response
    }
  });
  
  // Expose debugging interface
  if (typeof window !== 'undefined') {
    window.__PhantomPresence = {
      findUniversalChatInput,
      findUniversalSendButton,
      deliverMessage,
      isVisible,
      stats: () => ({ lastInjectionTime, injectionCount })
    };
    
    console.log('PhantomPresence: Debug interface available at window.__PhantomPresence');
  }
  
})();
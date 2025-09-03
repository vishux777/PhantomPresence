// Global state
let autoMessages = ["Yes Sir", "Ok Sir", "Clear Sir", "Understood"];
let isAutoActive = false;
let isSchedulerActive = false;

// DOM elements
const autoToggle = document.getElementById("autoToggle");
const schedulerToggle = document.getElementById("schedulerToggle");
const intervalSelect = document.getElementById("intervalSelect");
const messageList = document.getElementById("messageList");
const newMessageInput = document.getElementById("newMessage");
const addMessageBtn = document.getElementById("addMessage");
const scheduleMessage = document.getElementById("scheduleMessage");
const scheduleTime = document.getElementById("scheduleTime");
const scheduleBtn = document.getElementById("scheduleBtn");
const scheduleList = document.getElementById("scheduleList");
const testNowBtn = document.getElementById("testNow");
const testCustomBtn = document.getElementById("testCustom");
const customTestMessage = document.getElementById("customTestMessage");

// Initialize popup
document.addEventListener("DOMContentLoaded", async () => {
  loadStoredData();
  updateMessageList();
  setupEventListeners();
  
  // Load saved states
  const result = await chrome.storage.local.get(['autoActive', 'schedulerActive', 'autoMessages']);
  if (result.autoActive) {
    autoToggle.checked = true;
    isAutoActive = true;
  }
  if (result.schedulerActive) {
    schedulerToggle.checked = true;
    isSchedulerActive = true;
  }
  if (result.autoMessages) {
    autoMessages = result.autoMessages;
    updateMessageList();
  }
});

// Tab switching
document.querySelectorAll(".tab-btn").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(tab.dataset.tab).classList.add("active");
  });
});

function setupEventListeners() {
  // Auto toggle with mutual exclusivity
  autoToggle.addEventListener("change", async (e) => {
    if (e.target.checked) {
      // Turn off scheduler if auto is being enabled
      if (isSchedulerActive) {
        schedulerToggle.checked = false;
        isSchedulerActive = false;
        chrome.runtime.sendMessage({ action: "stopScheduler" });
      }
      
      isAutoActive = true;
      const interval = intervalSelect.value;
      chrome.runtime.sendMessage({ 
        action: "startAuto", 
        interval: interval,
        messages: autoMessages
      });
      showFeedback(autoToggle.closest('.toggle-wrap'), 'success');
    } else {
      isAutoActive = false;
      chrome.runtime.sendMessage({ action: "stopAuto" });
    }
    
    // Save state
    await chrome.storage.local.set({ 
      autoActive: isAutoActive, 
      schedulerActive: isSchedulerActive 
    });
  });

  // Scheduler toggle with mutual exclusivity
  schedulerToggle.addEventListener("change", async (e) => {
    if (e.target.checked) {
      // Turn off auto if scheduler is being enabled
      if (isAutoActive) {
        autoToggle.checked = false;
        isAutoActive = false;
        chrome.runtime.sendMessage({ action: "stopAuto" });
      }
      
      isSchedulerActive = true;
      showFeedback(schedulerToggle.closest('.toggle-wrap'), 'success');
    } else {
      isSchedulerActive = false;
      chrome.runtime.sendMessage({ action: "stopScheduler" });
    }
    
    // Save state
    await chrome.storage.local.set({ 
      autoActive: isAutoActive, 
      schedulerActive: isSchedulerActive 
    });
  });

  // Add message
  addMessageBtn.addEventListener("click", addMessage);
  newMessageInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") addMessage();
  });

  // Schedule message
  scheduleBtn.addEventListener("click", scheduleMessage_);
  
  // Test buttons
  testNowBtn.addEventListener("click", () => {
    chrome.runtime.sendMessage({ action: "sendTest", message: "Yes Sir" });
    showFeedback(testNowBtn, 'success');
  });

  testCustomBtn.addEventListener("click", () => {
    const message = customTestMessage.value.trim();
    if (message) {
      chrome.runtime.sendMessage({ action: "sendTest", message: message });
      showFeedback(testCustomBtn, 'success');
      customTestMessage.value = "";
    } else {
      showFeedback(customTestMessage, 'error');
    }
  });

  // Update auto messages when interval changes
  intervalSelect.addEventListener("change", () => {
    if (isAutoActive) {
      chrome.runtime.sendMessage({ 
        action: "updateInterval", 
        interval: intervalSelect.value 
      });
    }
  });
}

function addMessage() {
  const message = newMessageInput.value.trim();
  if (message && !autoMessages.includes(message)) {
    autoMessages.push(message);
    updateMessageList();
    saveAutoMessages();
    newMessageInput.value = "";
    showFeedback(addMessageBtn, 'success');
    
    // Update background if auto is active
    if (isAutoActive) {
      chrome.runtime.sendMessage({ 
        action: "updateMessages", 
        messages: autoMessages 
      });
    }
  } else if (autoMessages.includes(message)) {
    showFeedback(newMessageInput, 'error');
  }
}

function removeMessage(message) {
  autoMessages = autoMessages.filter(msg => msg !== message);
  updateMessageList();
  saveAutoMessages();
  
  // Update background if auto is active
  if (isAutoActive) {
    chrome.runtime.sendMessage({ 
      action: "updateMessages", 
      messages: autoMessages 
    });
  }
}

function updateMessageList() {
  messageList.innerHTML = "";
  autoMessages.forEach(message => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span>${message}</span>
      <button class="icon-btn remove-msg" data-msg="${message}">×</button>
    `;
    
    const removeBtn = li.querySelector(".remove-msg");
    removeBtn.addEventListener("click", () => removeMessage(message));
    
    messageList.appendChild(li);
  });
}

function scheduleMessage_() {
  const message = scheduleMessage.value.trim();
  const time = scheduleTime.value;
  
  if (message && time) {
    const li = document.createElement("li");
    li.innerHTML = `
      <span>${time} → ${message}</span>
      <button class="icon-btn remove-msg">×</button>
    `;
    
    const removeBtn = li.querySelector(".remove-msg");
    removeBtn.addEventListener("click", () => li.remove());
    
    scheduleList.appendChild(li);
    
    chrome.runtime.sendMessage({ 
      action: "scheduleMessage", 
      message: message, 
      time: time 
    });
    
    scheduleMessage.value = "";
    scheduleTime.value = "";
    showFeedback(scheduleBtn, 'success');
  } else {
    showFeedback(scheduleBtn, 'error');
  }
}

async function loadStoredData() {
  const result = await chrome.storage.local.get(['autoMessages']);
  if (result.autoMessages) {
    autoMessages = result.autoMessages;
  }
}

async function saveAutoMessages() {
  await chrome.storage.local.set({ autoMessages: autoMessages });
}

function showFeedback(element, type) {
  element.classList.add(type);
  setTimeout(() => {
    element.classList.remove(type);
  }, 1000);
}

// Listen for messages from background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "feedback") {
    console.log("Feedback:", message.status, message.message);
  }
});

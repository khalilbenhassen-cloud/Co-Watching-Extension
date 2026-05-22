// Check if we are in a Watch Party room
const urlParams = new URLSearchParams(window.location.search);
const roomId = urlParams.get('wp_room');

if (roomId) {
  initWatchParty(roomId);
}

function initWatchParty(roomId) {
  console.log("Watch Party Initialized for room:", roomId);

  // Inject UI
  const uiHTML = `
    <div id="wp-chat-container">
      <div id="wp-messages"></div>
      <div id="wp-emoji-picker"></div>
      <div id="wp-input-container">
        <button id="wp-emoji-btn">😀</button>
        <input type="text" id="wp-input" placeholder="Type a message..." autocomplete="off" />
      </div>
    </div>
    <div id="wp-reactions-container">
      <div class="wp-reaction-bullet" data-emoji="🤣">🤣</div>
      <div class="wp-reaction-bullet" data-emoji="😍">😍</div>
      <div class="wp-reaction-bullet" data-emoji="😴">😴</div>
      <div class="wp-reaction-bullet" data-emoji="🙃">🙃</div>
      <div class="wp-reaction-bullet" data-emoji="🔥">🔥</div>
    </div>
    <div id="wp-bullet">
      💬
      <div id="wp-badge">0</div>
    </div>
  `;
  const wrapper = document.createElement('div');
  wrapper.innerHTML = uiHTML;
  document.body.appendChild(wrapper);

  // DOM Elements
  const chatContainer = document.getElementById('wp-chat-container');
  const messagesDiv = document.getElementById('wp-messages');
  const inputEl = document.getElementById('wp-input');
  const bulletEl = document.getElementById('wp-bullet');
  const badgeEl = document.getElementById('wp-badge');
  const emojiBtn = document.getElementById('wp-emoji-btn');
  const emojiPicker = document.getElementById('wp-emoji-picker');
  const reactionsContainer = document.getElementById('wp-reactions-container');

  // Populate Emojis
  const emojis = ['😂', '❤️', '🤣', '👍', '😭', '🙏', '😘', '🥰', '😍', '😊', '🔥', '✨', '💀', '💯', '🥺', '😎', '🎉', '😡', '😱', '👀'];
  emojis.forEach(emoji => {
    const span = document.createElement('span');
    span.innerText = emoji;
    span.addEventListener('click', () => {
      inputEl.value += emoji;
      inputEl.focus(); // Keep focus on input
    });
    emojiPicker.appendChild(span);
  });

  // State
  let isChatVisible = false;
  let unreadCount = 0;
  let hideTimer = null;
  const HIDE_DELAY = 3500; // Changed to 3.5 seconds

  // Generate a random sender ID for this user
  const mySenderId = Math.random().toString(36).substring(2, 8);

  // Socket.io Connection
  // Assuming server is running locally on 3000 for development
  const socket = io("http://localhost:3000");

  socket.on('connect', () => {
    socket.emit('join-room', roomId);
    appendSystemMessage("Connected to room!");
  });

  socket.on('user-joined', (data) => {
    appendSystemMessage("A friend joined the party.");
  });

  // UI Logic
  function showChat() {
    isChatVisible = true;
    chatContainer.classList.add('visible');
    reactionsContainer.style.opacity = '0';
    reactionsContainer.style.pointerEvents = 'none';
    resetHideTimer();
  }

  function hideChat() {
    if (document.activeElement === inputEl) return; // Don't hide if typing
    isChatVisible = false;
    chatContainer.classList.remove('visible');
    reactionsContainer.style.opacity = '1';
    reactionsContainer.style.pointerEvents = 'auto';
  }

  function resetHideTimer() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hideChat, HIDE_DELAY);
  }

  function updateBadge() {
    if (unreadCount > 0) {
      badgeEl.innerText = unreadCount;
      badgeEl.style.opacity = 1;
    } else {
      badgeEl.style.opacity = 0;
    }
  }

  // Event Listeners for Chat
  bulletEl.addEventListener('click', () => {
    if (isChatVisible) {
      hideChat();
    } else {
      showChat();
      unreadCount = 0;
      updateBadge();
    }
  });

  emojiBtn.addEventListener('click', () => {
    emojiPicker.classList.toggle('visible');
    clearTimeout(hideTimer); // Keep chat open while picking emoji
  });

  inputEl.addEventListener('focus', () => {
    unreadCount = 0;
    updateBadge();
    clearTimeout(hideTimer); // Keep open while typing
  });

  inputEl.addEventListener('blur', () => {
    resetHideTimer(); // Start timer when done typing
  });

  inputEl.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && inputEl.value.trim() !== '') {
      const msg = inputEl.value.trim();
      inputEl.value = '';
      
      // Append my message
      appendMessage("You", msg, true);
      
      // Send to server
      socket.emit('chat-message', { roomId, message: msg, senderId: mySenderId });
      inputEl.blur(); // Remove focus to allow auto-hide
      resetHideTimer();
    }
  });

  // Handle incoming messages
  socket.on('chat-message', (data) => {
    appendMessage("Friend", data.message, false);
    
    showChat(); // Auto-open on new message
    
    // Only increment badge if they aren't actively typing
    if (document.activeElement !== inputEl) {
      unreadCount++;
      updateBadge();
    }
  });

  // Handle Cinematic Reactions
  const reactionBullets = document.querySelectorAll('.wp-reaction-bullet');
  reactionBullets.forEach(bullet => {
    bullet.addEventListener('click', () => {
      const emoji = bullet.getAttribute('data-emoji');
      playCinematicReaction(emoji); // Play for self
      socket.emit('reaction', { roomId, emoji }); // Send to friend
    });
  });

  socket.on('reaction', (data) => {
    playCinematicReaction(data.emoji); // Play for friend when received
  });

  function playCinematicReaction(emoji) {
    const el = document.createElement('div');
    el.className = 'wp-cinematic-reaction';
    el.innerText = emoji;
    document.body.appendChild(el);
    
    // Remove the element after the 1.2-second animation finishes
    setTimeout(() => {
      el.remove();
    }, 1200);
  }

  function appendMessage(sender, text, isSelf) {
    const msgEl = document.createElement('div');
    msgEl.className = `wp-message ${isSelf ? 'self' : ''}`;
    msgEl.innerHTML = `
      <div class="wp-sender">${sender}</div>
      <div class="wp-text">${text}</div>
    `;
    messagesDiv.appendChild(msgEl);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  }

  function appendSystemMessage(text) {
    const msgEl = document.createElement('div');
    msgEl.className = `wp-message`;
    msgEl.style.alignItems = 'center';
    msgEl.innerHTML = `<div class="wp-text" style="font-size: 12px; color: #aaa;">${text}</div>`;
    messagesDiv.appendChild(msgEl);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  }

  // --- Video Synchronization Logic ---
  let isRemoteAction = false;
  
  // Find the video element. Note: On Netflix, the video element is sometimes dynamically added/removed.
  // We use a simple interval to find it.
  let videoEl = null;
  const findVideo = setInterval(() => {
    videoEl = document.querySelector('video');
    if (videoEl) {
      clearInterval(findVideo);
      attachVideoListeners(videoEl);
    }
  }, 1000);

  function attachVideoListeners(video) {
    video.addEventListener('play', () => {
      if (!isRemoteAction) {
        socket.emit('video-event', { roomId, eventType: 'play', timestamp: video.currentTime });
      }
      isRemoteAction = false;
    });

    video.addEventListener('pause', () => {
      if (!isRemoteAction) {
        socket.emit('video-event', { roomId, eventType: 'pause', timestamp: video.currentTime });
      }
      isRemoteAction = false;
    });
    
    video.addEventListener('seeked', () => {
      if (!isRemoteAction) {
        socket.emit('video-event', { roomId, eventType: 'seek', timestamp: video.currentTime });
      }
      isRemoteAction = false;
    });
  }

  socket.on('video-event', (data) => {
    if (!videoEl) return;
    
    isRemoteAction = true; // Prevent infinite loop of sending events back
    
    if (data.eventType === 'play') {
      videoEl.currentTime = data.timestamp; // Sync time before playing
      videoEl.play().catch(e => console.log("Auto-play blocked", e));
    } else if (data.eventType === 'pause') {
      videoEl.pause();
    } else if (data.eventType === 'seek') {
      videoEl.currentTime = data.timestamp;
    }
  });

  // Track mouse movement to auto-show chat if desired, 
  // but per user specs, we only auto-open on message or bullet click.
  // The timer logic ensures it closes automatically.
}

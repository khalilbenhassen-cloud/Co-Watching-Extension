document.addEventListener('DOMContentLoaded', () => {
  const btnCreate = document.getElementById('btnCreate');
  const linkContainer = document.getElementById('linkContainer');
  const roomLinkInput = document.getElementById('roomLink');
  const btnCopy = document.getElementById('btnCopy');
  const msgSuccess = document.getElementById('msgSuccess');

  btnCreate.addEventListener('click', async () => {
    // Generate a simple random room ID
    const roomId = Math.random().toString(36).substring(2, 8);
    
    // Get the current active tab
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const currentTab = tabs[0];
      const url = new URL(currentTab.url);
      
      // Append the room ID to the current URL
      url.searchParams.set('wp_room', roomId);
      const newUrl = url.toString();
      
      // Update UI
      btnCreate.style.display = 'none';
      linkContainer.style.display = 'flex';
      roomLinkInput.value = newUrl;
      
      // Navigate the current tab to the new URL so the host joins their own room
      chrome.tabs.update(currentTab.id, { url: newUrl });
    });
  });

  btnCopy.addEventListener('click', () => {
    roomLinkInput.select();
    document.execCommand('copy');
    msgSuccess.style.display = 'block';
    setTimeout(() => {
      msgSuccess.style.display = 'none';
    }, 2000);
  });
});

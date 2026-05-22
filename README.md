# Co-Watching Extension
A real-time watch party Chrome Extension that allows users to synchronize video playback and chat with friends in real-time.

## Components
1. **Extension:** A Chrome Extension that injects a customized watch party UI into Netflix, YouTube, etc.
2. **Server:** A Node.js and Socket.io backend that manages real-time chat and video synchronization events.

## Installation
* Backend: Install Node.js, run `npm install` in the `server` directory, and start with `node index.js`.
* Extension: Load the `extension` directory as an unpacked extension in Chrome Developer Mode.

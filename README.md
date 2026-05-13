# Parshith Kumar S - Portfolio

## Running the Project Locally

The portfolio uses modern JavaScript modules (`<script type="module">`) and imports libraries like Three.js and GSAP from external CDNs. Because of browser security restrictions (CORS), **these modules will not load if you simply double-click the `index.html` file to open it via the `file://` protocol**.

If the JavaScript fails to load, the initial entrance animations won't trigger, leaving the Hero section elements invisible (as they start with `opacity: 0` before GSAP animates them).

To fix this and ensure the site renders correctly, you must serve the files through a local HTTP server.

### Option 1: Using VS Code Live Server (Recommended)
1. Open this project folder in Visual Studio Code.
2. Go to the Extensions view (`Ctrl+Shift+X`) and install **"Live Server"** by Ritwick Dey.
3. Once installed, open `index.html`.
4. Right-click anywhere in the code and select **"Open with Live Server"**, or click the **"Go Live"** button in the bottom right corner of the VS Code window.
5. Your default browser will open to `http://127.0.0.1:5500`, and the site (with all animations and 3D effects) will load properly.

### Option 2: Using Node.js (http-server)
If you have Node.js installed, you can use the built-in package runner to start a server:
1. Open your terminal or command prompt in this directory.
2. Run the following command:
   ```bash
   npx http-server . -c-1
   ```
3. Open your browser and navigate to `http://localhost:8080`.

### Option 3: Using Python
If you have Python installed, you can quickly spin up a server:
1. Open your terminal or command prompt in this directory.
2. Run the following command (Python 3):
   ```bash
   python -m http.server
   ```
3. Open your browser and navigate to `http://localhost:8000`.

## Why this happens
Modern browsers block ES6 module loading (`import` syntax) over `file://` URIs to protect your local file system from malicious scripts. A local server creates an `http://` context, which browsers trust to load external and internal modules correctly.

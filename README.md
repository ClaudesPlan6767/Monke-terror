# MONKE: THE COMPOUND

A small browser-based WebXR horror/exploration prototype built with Three.js.

## Run it on GitHub Pages
1. Create a new **public** GitHub repository.
2. Extract this ZIP and upload `index.html`, `style.css`, `game.js`, and this README to the repository root.
3. In GitHub, open **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
5. Wait for the Pages URL to appear. Open that HTTPS URL in Meta Quest Browser.
6. Press **ENTER GAME**, then press **Enter VR** and allow VR access.

## Controls
- **Quest / WebXR:** Hold a controller grip and move that hand. Moving your hand down/back pushes your player in the opposite direction. Use both hands to move faster.
- **Desktop test:** WASD or arrow keys to move; click the game first and move the mouse to look around.
- Walk up to the large door in the spawn room; it raises to let you into the compound.

## Current prototype features
- A spawn room with a large powered door.
- A large enclosed compound with industrial buildings, crates, lights, and lanes.
- Five roaming monsters that begin chasing when you get close.
- Touching a monster sends you back to the entrance.

## Notes
- WebXR requires HTTPS; GitHub Pages provides HTTPS.
- This is a starter prototype, not a finished Gilla clone. The hand-push locomotion is a simple Gorilla-Tag-inspired approximation and may need tuning for different controller/browser versions.
- Three.js is loaded from jsDelivr, so the first load requires an internet connection.

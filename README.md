# Grape Luck

[**Play Grape Luck**](https://zhiyang-tech.github.io/grape-luck/) · [How to play](#how-to-play) · [Run locally](#run-locally) · [Deployment](#deployment)

Grape Luck brings the New Year’s tradition of eating 12 grapes under a table to your browser. Use your webcam to pick up virtual grapes, bring them to your lips, and see how quickly you can finish all 12. The game supplies the table.

## How to play

1. Select **Start camera** and allow camera access. Keep your face and one hand in view.
2. Point your index finger at a grape on the right side of the screen. When it glows, pinch your thumb and index finger together.
3. Move your index finger toward the pink ring around your lips. You can relax the pinch as you move.
4. Open your fingers before picking up the next grape. Your final time appears after the twelfth bite.

The timer starts when the game is ready. Opening **How to play** pauses the round. Use the speaker button to mute the sound effects.

**Tracking tip.** The camera view is mirrored. If the cursor disappears, move your hand back into the frame and make sure your fingertips are well lit.

## Camera and privacy

The game requires a camera and an HTTPS or localhost connection. It requests video only. MediaPipe processes frames in your browser to track your hand and lips and replace your surroundings with a virtual background. The game does not record or upload camera footage. Finishing a round or selecting **Exit** stops the camera.

## Run locally

Install Node.js 24 and npm, then run the following commands.

```sh
git clone https://github.com/zhiyang-tech/grape-luck.git
cd grape-luck
npm ci
npm run dev
```

Open the local URL printed by Vite. No backend or API keys are required.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create the production site in `dist/` |
| `npm run preview` | Serve the latest production build locally |

## Browser tests

Install Google Chrome and keep the development server running at `http://localhost:5173/`. Run the checks in a second terminal.

```sh
node check.mjs
```

The Playwright test starts MediaPipe with a simulated camera, then uses scripted gestures to play a full round on mobile and desktop layouts. It checks grape placement, the timer, audio cues, and the win screen.

To check fingertip alignment with real hand detection, download [MediaPipe’s pointing hand sample](https://storage.googleapis.com/mediapipe-assets/pointing_up.jpg) and pass its file path to the optional test.

```sh
node photo-check.mjs path/to/pointing_up.jpg
```

Neither test requires a live webcam. Check gesture responsiveness on a physical device before releasing changes to tracking.

## Deployment

The [GitHub Pages workflow](.github/workflows/pages.yml) builds the site on every push to `main` and publishes `dist/`. For a fork, select **GitHub Actions** under **Settings → Pages → Build and deployment**, then run **Deploy Grape Luck** from the **Actions** tab.

For another static host, run `npm run build` and publish the contents of `dist/` over HTTPS. Vite uses relative asset paths so the game can run under a repository subdirectory.

## Project structure

| File | Responsibility |
| --- | --- |
| [main.js](main.js) | Camera lifecycle, gesture detection, game state, timer, and audio |
| [person.js](person.js) | Background removal and hand visibility |
| [sky.js](sky.js) | Night sky on the start and win screens |
| [index.html](index.html) and [style.css](style.css) | Game screens, controls, and responsive layout |
| [vite.config.js](vite.config.js) | Asset paths and automatic copying of the MediaPipe runtime into `public/wasm/` |

## Assets and credits

- **Tracking** — Google MediaPipe [hand](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task), [face](https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task), and [selfie segmentation](https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/1/selfie_segmenter.tflite) models, served from `public/`.
- **Typography** — Fraunces and Nunito, bundled through Fontsource.
- **Audio** — [Huss Huss Huss](https://www.myinstants.com/en/instant/huss-huss-huss-534/), uploaded by Wolfram on Myinstants.

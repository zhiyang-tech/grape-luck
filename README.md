# Grape Luck

Use Node.js 24. Run `npm ci` and `npm run dev`, then open the localhost URL printed by Vite. Camera access requires HTTPS or localhost.

## GitHub Pages

1. In the GitHub repository, open **Settings → Pages → Build and deployment** and select **GitHub Actions** as the source.
2. Push the project to `main`, including the workflow, lockfile and public assets. If you already pushed, run **Actions → Deploy Grape Luck → Run workflow**.
3. Open the HTTPS link shown by the deployment and allow camera access.

The workflow builds and publishes `dist`. Vite copies the MediaPipe runtime from the installed package automatically. The game runs in the browser without a backend.

With your face centered, point your index fingertip at a grape until it glows. Pinch once, then move your index finger near the pink ring. You can relax your pinch while carrying a grape. Open your fingers before the next grape. The camera feed is mirrored. Camera access is required.

## Browser check

With Google Chrome installed and the dev server running at http://localhost:5173, run `node check.mjs`. It checks the camera-only interface, starts MediaPipe with a synthetic camera, checks Exit and runs the game logic with scripted hand and face positions. Real tracking quality depends on lighting and the device.

## Local assets

For an optional alignment check, download [MediaPipe's pointing hand sample](https://storage.googleapis.com/mediapipe-assets/pointing_up.jpg) and run `node photo-check.mjs path/to/pointing_up.jpg` with the dev server running. This uses real hand detection on the sample and compares the cursor to the known fingertip position at two offsets on both layouts.

The [selfie segmentation model](https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/1/selfie_segmenter.tflite) replaces the room behind the player. The tracking models come from Google MediaPipe ([face](https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task), [hand](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task)). Fonts are bundled via Fontsource. The [Huss Huss Huss sound effect](https://www.myinstants.com/en/instant/huss-huss-huss-534/) was uploaded to Myinstants by Wolfram.

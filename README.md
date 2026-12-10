# Muscle Based Communication

A static launch site for the EMG-Pro wearable sensor and charging cradle. It includes photo-based product cutouts, an interactive WebGL product viewer, a simulated signal demo, and a pre-order suitability check. The listed price is **Coming soon**. Ordering and payments are pending launch details.

## Run locally

Run the following command from this directory, then open [the local preview](http://127.0.0.1:8080).

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

The `dist` directory contains the complete website and can be published to a static host without a build step. OpenAI Sites uses the project configuration in `.openai/hosting.json`.

The 3D viewer supports dragging, touch, and keyboard rotation. The charging cradle scene demonstrates the magnetic docking motion. Both scenes use the product cutouts when WebGL is unavailable. The suitability check runs in the browser and does not collect its answers.

The two WebP cutouts were created with built-in ImageGen from the supplied product photos, using transparent backgrounds, consistent studio lighting, and the visible teal housing, face markings, and charger contacts as references. The 3D models are visual approximations created from those photos.

Three.js, Inter, and Space Grotesk are served locally with their licenses in `dist/assets`.

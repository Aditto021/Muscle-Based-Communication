# MYOKOTHA

A static launch site for the MYOKOTHA wearable sensor and charging cradle at [www.myokotha.com](https://www.myokotha.com/). It includes photo-based product cutouts, an interactive WebGL product viewer, a simulated signal demo, and a pre-order suitability check. The listed price is **Coming soon**. Ordering and payments are pending launch details.

## Clone and run locally

With Git and Python 3 installed, clone the repository and start the local server.

```sh
git clone https://github.com/Aditto021/Muscle-Based-Communication.git
cd Muscle-Based-Communication
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [the local preview](http://127.0.0.1:8080). Use `python3` if that is how your system names Python 3.

The `dist` directory contains the complete website and can be published to a static host without a build step. OpenAI Sites uses the project configuration in `.openai/hosting.json`.

The 3D viewer supports dragging, touch, and keyboard rotation. The charging cradle scene demonstrates the magnetic docking motion. Both scenes use the product cutouts when WebGL is unavailable. The suitability check runs in the browser and does not collect its answers.

The two WebP cutouts were created with built-in ImageGen from the supplied product photos, using transparent backgrounds, consistent studio lighting, and the visible teal housing, face markings, and charger contacts as references. The 3D models are visual approximations created from those photos.

Three.js, Inter, and Space Grotesk are served locally with their licenses in `dist/assets`.

## Work on a change

In an existing clone, update `main` and create a branch for your changes.

```sh
git switch main
git pull --ff-only origin main
git switch -c my-change
```

Edit `dist/index.html` for page content, `dist/styles.css` for layout and styling, and `dist/main.js` or `dist/model.js` for interactions and 3D behavior. Check your changes in the local preview, then commit them. Sign in to GitHub when pushing your branch with `git push -u origin my-change`, and open a pull request into `main` for review.

## Deploy to Vercel

Import the GitHub repository into a Vercel project and select `main` as the production branch. The repository’s `vercel.json` tells Vercel to serve `dist` as a static site. It needs no install command, build command, or environment variables.

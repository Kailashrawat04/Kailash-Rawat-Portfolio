# Kailash Rawat | 3D portfolio

<img src="assets/astronaut.webp" width="205" align="right" alt="A blue and white astronaut waving against space">

My portfolio brings together five projects, my technical skills and a one-page résumé. Drag the 3D astronaut to turn it or tap it to wave. Explore the laptop previews to see [VenueVerse](https://github.com/Kailashrawat04/venueverse), [Finance Copilot](https://github.com/Kailashrawat04/Finance-Copilot), [aim-simulator](https://github.com/Kailashrawat04/aim-trainer-step1), [Tasky](https://github.com/Kailashrawat04/tasky) and [Agent Platform](https://github.com/Kailashrawat04/agent-platform).

The site uses HTML, CSS and JavaScript modules. WebGL 2 renders the astronaut, with a software fallback for browsers that need it. The 3D model, textures, fonts and PDF are in this repository.

<br clear="right">

## Run locally

From the folder containing `index.html`, start a local web server.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

On Windows, use `py` if that is your Python command. On macOS or Linux, try `python3`. Open [http://127.0.0.1:8000](http://127.0.0.1:8000). The full source version loads modules and a mesh over HTTP.

## Project layout

| File or folder | What it controls |
| --- | --- |
| `index.html` | Navigation, profile, project names, education, skills, contact and résumé |
| `style.css` | Typography, responsive layout, laptop and project previews |
| `main.mjs` | Navigation, project details, links and contact interactions |
| `flight.mjs` | Animation, motion preferences, pointer and keyboard controls |
| `renderer.mjs`, `math.mjs` | Mesh loading, transforms and rendering |
| `resume.js` | In-page résumé and PDF download |
| `assets/`, `fonts/` | Artwork, mesh, textures, fonts and their licenses |
| `art/` | Optional source tools for the model, résumé and portable HTML version |

## Updating the portfolio

Edit the biography, availability, contact information and project names in `index.html`. Keep the project buttons in the same order as the project array and preview function in `main.mjs`. The laptop screens and sample financial data are illustrations.

To refresh the skills, education, résumé preview and download, replace `Kailash_Rawat_CV.pdf` with a web-safe PDF in the same layout. Run `python art/resume.py` with Poppler's `pdftotext` on your PATH. Check the generated sections and both résumé buttons before committing.

To make a portable version with all assets embedded, run `python art/standalone.py`. It writes `standalone/index.html`, which works on its own. Keep the modular source as the editable version.

## GitHub Pages

If you decide to make the portfolio public, review the email address, profile links and downloadable PDF first. A public repository makes the files readable even before Pages is enabled.

This repository serves directly from the root. In **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/(root)**, and save. GitHub Free requires a public repository for Pages. Use the URL shown in Pages once the deployment finishes.

- [GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Uploading files to a GitHub repository](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)

## Optional model editing

The ready-to-use model ships in `assets/`. To rebuild it after changing `art/model.mjs` or `art/lights.mjs`, run these commands from the repository root with Node.js, Blender and ImageMagick installed.

```sh
node art/model.mjs
node art/lights.mjs
blender -b --factory-startup --python-exit-code 1 --python art/bake.py
node art/poster.mjs
magick -size 1024x768 -depth 8 rgba:art/atlas.raw -quality 98 assets/material.webp
magick -depth 8 -size 1600x1600 rgba:art/poster.raw -resize 1100x1100 -quality 94 assets/astronaut.webp
```

The Inter and DM Mono licenses are included in `fonts/`.

py -m http.server 8000 --bind 127.0.0.1 
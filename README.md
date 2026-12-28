# 3D models

### [Open the website with 3D views](https://nlk-jan.github.io/3d-models/)

3D models and service documentation for real parts and devices, so they can be repaired instead of replaced.

## Models

| | Model | What it helps with | Status |
|---|---|---|---|
| <img src="models/wine-tank-sampling-valve/images/cutaway.png" width="180" alt="Cutaway of the sampling valve"> | [Wine tank sampling valve](models/wine-tank-sampling-valve/)<br>[3D view](https://nlk-jan.github.io/3d-models/models/wine-tank-sampling-valve/index.html) | Replacing the O-ring and PTFE tip in a G3/8 stainless valve | Draft: ring size calculated, water test pending |

## How the repository is organised

```
models/
  model-name/
    README.md      what it is, spare parts, status and service log
    model.json     title, status and 3D view settings for the website
    docs/          service guide, dimensions and calculations
    images/        pictures and drawings
    cad/           STEP or STL files, ready to open or export
      source/      editable model
_template/         copy this to start a new model
docs/              the website, built from models/. Don't edit it by hand
tools/             the script that builds the website, and its 3D viewer
```

## Adding a model

1. Copy `_template` to `models/model-name`, using lowercase words joined by hyphens.
2. Fill in its `README.md`. Mark every size as **measured** or **estimated**.
3. Add the CAD files, drawings and pictures.
4. Add a row to the Models table above, and fill in `model.json`.
5. Rebuild the website: `pip install markdown`, then `python3 tools/build_site.py`.

For a 3D view on the website, also add `cad/model.glb`, and list its parts under `viewer` in `model.json`. The valve's file is an example.

**Status:** *Draft* means not yet proven on the real part. *Tested* means it was made or fitted and worked. *Retired* means it has been replaced by something better.

## Before you use these files

The models are made from measurements of single used parts and come without any guarantee. Check the dimensions against your own part, and have someone qualified check a design before it's made or used.

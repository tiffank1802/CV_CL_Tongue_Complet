# PhD Application — TU Delft

Application materials for the **PhD position: Particle-based modelling of scrap handling
for green steel production** (TU Delft · National Growth Fund project
*Groeien met Groen Staal*).

## Contents

| File / Folder                         | Description |
|---------------------------------------|-------------|
| `Kevin_Tongue_PhD_Application_TU_Delft.pptx` | The final 11-slide PowerPoint deck (16:9, English). |
| `build_pptx.py`                       | Python script that regenerates the .pptx from the slide content. |
| `react-app/`                          | A Vite + React version of the same deck (with animations and live preview). |
| `react-app/src/slides/data.jsx`       | Edit this to tweak slide copy. |
| `react-app/src/components/slides/`    | One component per slide. |

## Regenerating the .pptx

```bash
pip install python-pptx
python3 build_pptx.py
```

## Running the React version

```bash
cd react-app
npm install
npm run dev      # open http://localhost:5173
npm run build    # production build → react-app/dist/
```

Use ← / → keys, the bottom navigation dots, or Home / End to move through the slides.

# CAD files

- `valve-assembly.step`: the whole valve, closed
- `body.step`, `plunger.step`, `tip.step`, `oring.step`, `tube.step`: single parts
- `model.glb`: the 3D view on the website, not for making parts
- `source/`: the editable model, in the Partdown text format used by Claude's 3D Builds

**Check before making anything:** `tip.step` shows a guessed pressed-in part (5 mm diameter, 4 mm long). The body has a tapered bore mouth that the original valve doesn't have, and some lengths are estimates. See [dimensions](../docs/dimensions.md).

The plunger's thread in the body is a plain 11.8 mm hole, to be tapped G1/4. The O-ring is drawn squeezed, as it sits in the valve, so order it by size and not from its file.

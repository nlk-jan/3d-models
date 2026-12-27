# Dimensions and calculations

All sizes are in millimetres. **Measured** means taken with a caliper on the real valve. **Estimated** means scaled from photos, so measure it before making a part.

![Dimension drawing](../images/dimensions.svg)

## Plunger, from the knob to the tip

| Feature | Size | Source |
|---|---|---|
| Overall length | 39.5 | Measured (the sections below add up to 39.3) |
| Knob | Ø30 × 7.3 | Measured |
| Smooth shank | Ø13.9 × 9 | Measured |
| O-ring groove, floor diameter | Ø10.0 | Measured |
| O-ring groove, length | 3.0 flat floor, 3.5 to the thread | Measured |
| Thread | G1/4 (19 threads per inch), about Ø13 × 12.5 | Type and diameter estimated, length calculated |
| Plain nose | 4.0 long, about Ø10 | Length measured, diameter estimated |
| PTFE tip, visible part | 3.0 long, about Ø10 | Length measured after smoothing, diameter estimated |
| PTFE tip, pressed-in part | **unknown** (the model shows Ø5 × 4 as a guess) | Measure when the tip is removed |

## Body

| Feature | Size | Source |
|---|---|---|
| Overall length | 47.5 | Measured |
| Hex | 24 across flats × 25 long | Measured |
| Round collar | Ø23.8, 8.7 long | Diameter measured, length estimated |
| Tank thread | G3/8 (measured Ø16.5), 11.8 long | Diameter measured, length estimated |
| Sealing flange | Ø23 × 2.0 | Estimated |
| Smooth bore | Ø14.2 × 12 deep | Measured |
| Conical seat, depth from the knob-side rim | 28.5 to 30.5 | Measured |
| Inlet hole | Ø7.2 | Measured |
| Tank end to the closed PTFE tip | 18 | Measured |
| Tank end to the centre of the outlet tube | 24.2 | Estimated |
| Outlet tube | Ø10 outside, 1 wall, 28 long outside the body | Estimated |

The model also has a taper at the mouth of the bore, opening to Ø15.5. **It isn't on the original valve.** It's a suggested change to stop the edge cutting the O-ring.

Material is assumed to be 304 stainless. It hasn't been confirmed.

## Why the O-ring is 10 × 2.5

- Gap to fill: (14.2 − 10.0) / 2 = **2.1 mm**
- Squeeze with a 2.5 mm ring: (2.5 − 2.1) / 2.5 = **16%**, or 10% on the loose side if the plunger sits hard against one wall
- Groove filled: 4.91 mm² of rubber in 2.1 × 3.0 = 6.3 mm², so **78%**

| Ring thickness | Squeeze | Verdict |
|---|---|---|
| 2.0 | none | Leaks |
| 2.4 | 12.5% | Works, a bit light |
| **2.5** | **16%** | **Use this** |
| 2.65 | 21% | Too full for the 3 mm groove floor (88%) |

When the valve is closed, the ring sits about 6.5 to 9.5 mm below the rim. That's inside the 12 mm smooth bore and clear of the thread.

## Strength estimate

A computer stress test of the body, not a physical test:

- Load: 1 bar (about 10 m of wine) plus 400 N of closing force, which is a guess for hard hand-tightening
- Result: estimated safety factor of about 9.6, with a peak stress of about 16 MPa at the corner where the cone meets the plunger's hole
- Not covered: the outlet tube's weld, the plunger, the PTFE tip, thread strength, knocks and leaks

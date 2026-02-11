# Coral Provenance UI Prototype (3 Stages)

## Stage 1: Define the Environment (`index.html`)

- Genetic data map coverage across Florida, Puerto Rico, USVI, Panama, and Belize
- Genet points colored by genetic differentiation index
- User inputs:
  - restoration site (map click or lat/lon)
  - species
  - climate context (current/future)
  - degradation level slider
  - desired outcome tradeoff slider (survival <-> diversity)
  - risk tolerance slider

## Stage 2: Reinforcement Simulations (`overview.html`)

- Intermediate "simulation running" state
- Outputs:
  - recommended restoration strategies (genets, source locations, fragment counts, AGF crossing requirement)
  - risk-aware explanations
  - warning badges for outbreeding/inbreeding/climate mismatch
  - uncertainty summary
  - donor mix pie chart and ranked list

## Stage 3: Data Updates (`feedback.html`)

- Add new genets + metadata (lat/lon, tolerance traits, growth, differentiation)
- Report outcomes of previous decisions on existing genets
- Timeline of outcomes
- Updates feed Stage 1 data so future Stage 2 runs use expanded evidence

## Shared logic

- `shared.js` manages data storage, scenario state, simulation scoring, and helper functions.
- Data is persisted in browser localStorage for this prototype.

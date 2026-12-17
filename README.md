# When will it really finish?

**Live:** https://ziyuli23.github.io/schedule-risk/

The plan says one date. The odds say something else.

Give each task a best / likely / worst duration, list your risks, and run the project 10,000 times in the browser. You get:

- **P50 and P80 dates and costs**, and the odds of hitting the plan date
- A **histogram** and an **S-curve** ("chance of finishing by…") with a date picker
- **Criticality** (how often each task is on the critical path) and **sensitivity** (how much its duration moves the finish date)
- A **risk register** of discrete events that add days if they fire
- **Correlation** between tasks (Gaussian copula), so a bad quarter hits everything at once, as it does in real life
- **PERT or triangular** distributions, and a **seed** so any result can be reproduced exactly

The sample is a synthetic nine-task ERP rollout. With seed 42 its plan date has about a 1-in-7 chance, and the biggest driver is vendor selection, not the longest task.

## Method

Each run: draw every duration from its distribution, fire each risk with its probability, do a CPM forward pass, record the end. Formulas are on the page and in [`src/risk.js`](src/risk.js).

## Tests

```
node --test tests/
```

The tests cover RNG reproducibility, the normal CDF, triangular and PERT inverses (PERT mean = (a+4m+b)/6), the CPM critical path, loop detection, the weekend calendar, and the claim that risks and correlation widen the spread.

## Limits

Finish-to-start links only; no resource leveling; Mon–Fri calendar without holidays; cost is duration × burn rate. Monte Carlo can't fix bad estimates.

---
By [Zoe Li](https://ziyuli23.github.io/) · MIT License

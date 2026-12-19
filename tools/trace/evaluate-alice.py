"""Replay the synthetic holdout against the shipped model. No training or writes."""

import json
from pathlib import Path
import torch
from torch import nn

torch.manual_seed(417)
torch.set_num_threads(2)
# First ten continuous inputs represent danger, proximity and recent performance.
# Include calm scenes, one actionable signal and occasionally competing events.
x = torch.rand(36000, 16)
x[:, 10:] = 0
event = torch.randint(0, 10, (len(x),))
for i in range(6):
    x[:, 10 + i] = (event == i) | (torch.rand(len(x)) < 0.018)
(
    wound,
    empty,
    threat,
    closing,
    alone,
    supply,
    accuracy,
    streak,
    stress,
    victory,
    spit,
    dry,
    reload,
    shove,
    wait,
    aim,
) = x.T
scores = torch.stack(
    [
        torch.zeros_like(wound) + 0.38,
        wound * 1.6 - 0.56 - 0.65 * threat + 0.45 * supply - 0.52 * alone,
        empty * 1.45 - 0.56 - 0.35 * threat + 0.48 * supply - 0.5 * alone,
        1.48 * threat + 0.54 * closing - 0.67,
        accuracy * 0.68
        + streak * 0.65
        + 0.38 * victory
        - 0.93 * threat
        - 0.61 * stress
        - 0.44,
        stress * 1.17 + 0.4 * victory - 0.92 * threat - 0.49,
        2.45 * spit + 0.1 * threat - 0.34 - 0.52 * alone,
        1.67 * dry + 0.25 * threat - 0.29 - 0.41 * alone,
        1.44 * reload + 0.19 * threat - 0.27 - 0.3 * alone,
        1.51 * shove + 0.13 * closing - 0.34 - 0.4 * alone,
        1.12 * wait + 0.46 * alone - 0.29 - 0.74 * threat,
        1.89 * aim - 0.3 - 0.6 * threat - 0.36 * alone,
    ],
    1,
)
labels = scores.argmax(1)

model = json.loads(
    (Path(__file__).resolve().parents[2] / "trace/survivor/intent.json").read_text()
)
a, b, c, d = [torch.tensor(t, dtype=torch.float64) for t in model["layers"]]
features = x[30000:].double()
decision = (torch.relu(features @ a.T + b) @ c.T + d).argmax(1)
target = labels[30000:]
counts = torch.bincount(target, minlength=12)
correct = torch.bincount(target[decision == target], minlength=12)
print(
    "versions",
    torch.__version__,
    "weights and biases",
    sum(t.numel() for t in [a, b, c, d]),
)
print("class correct count agreement_pct")
for i in range(len(counts)):
    print(
        i,
        int(correct[i]),
        int(counts[i]),
        round(100 * float(correct[i]) / int(counts[i]), 2),
    )
print("total", int(correct.sum()), len(target), "majority", int(counts.max()))
print("median score gap of the top two rules, matches and errors")
m = scores[30000:].topk(2).values
margin = m[:, 0] - m[:, 1]
for group in [target == decision, target != decision]:
    print(round(float(margin[group].median()), 5))
print("most common mismatch (target, predicted, count)")
pairs = torch.bincount(
    12 * target[target != decision] + decision[target != decision], minlength=144
)
v = int(pairs.argmax())
print(v // 12, v % 12, int(pairs[v]))

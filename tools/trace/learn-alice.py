"""Train a small offline policy from authored synthetic situations."""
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
    x[:, 10+i] = (event == i) | (torch.rand(len(x)) < .018)
wound, empty, threat, closing, alone, supply, accuracy, streak, stress, victory, spit, dry, reload, shove, wait, aim = x.T
scores = torch.stack([
    torch.zeros_like(wound)+.38,
    wound*1.6-.56-.65*threat+.45*supply-.52*alone,
    empty*1.45-.56-.35*threat+.48*supply-.5*alone,
    1.48*threat+.54*closing-.67,
    accuracy*.68+streak*.65+.38*victory-.93*threat-.61*stress-.44,
    stress*1.17+.4*victory-.92*threat-.49,
    2.45*spit+.1*threat-.34-.52*alone,
    1.67*dry+.25*threat-.29-.41*alone,
    1.44*reload+.19*threat-.27-.3*alone,
    1.51*shove+.13*closing-.34-.4*alone,
    1.12*wait+.46*alone-.29-.74*threat,
    1.89*aim-.3-.6*threat-.36*alone,
], 1)
labels = scores.argmax(1)
net = nn.Sequential(nn.Linear(16, 48), nn.ReLU(), nn.Linear(48, 12))
opt = torch.optim.Adam(net.parameters(),lr=.009)
for _ in range(72):
    for i in range(0,30000,500):
        loss = nn.functional.cross_entropy(net(x[i:i+500]),labels[i:i+500])
        opt.zero_grad()
        loss.backward()
        opt.step()
with torch.no_grad():
    truth = labels[30000:]
    correct = net(x[30000:]).argmax(1)==truth
    acc = correct.float().mean().item()
    print('agreement on 6000 held-out synthetic situations',acc)
    print('per class', [round(correct[truth==k].float().mean().item(),3) for k in range(12)])
    assert acc > .95
out = Path(__file__).resolve().parents[2]/'trace/survivor/intent.json'
out.write_text(json.dumps(dict(layers=[p.detach().numpy().round(5).tolist() for p in net.parameters()],validation=acc),separators=(',',':')))

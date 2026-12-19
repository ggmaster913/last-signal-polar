"""Generate Russian takes from a verified local Silero package. Output only to dist/speech."""

from pathlib import Path
import sys, subprocess as sp, json, wave, hashlib
import torch

tools = Path(__file__).resolve().parent
repo = tools.parents[1]
root = repo / "dist/speech"
for f in ["wav", "result"]:
    (root / f).mkdir(parents=True, exist_ok=True)
if len(sys.argv) < 2:
    raise SystemExit(
        "python3 tools/trace/speech.py /path/to/v5_6_ru.pt [max-hot alice-... ...]"
    )
model_file = Path(sys.argv[1])
digest = "04cc9b1d08ce38bcaa9d02c488d80d3e6806d17f7eaa7c95982f36a3cbf50b2e"
if hashlib.sha256(model_file.read_bytes()).hexdigest() != digest:
    raise SystemExit("Silero package does not match the reviewed v5_6_ru model")
wanted = set(sys.argv[2:])
lines = json.loads(
    sp.check_output(
        [
            "node",
            "--input-type=module",
            "-e",
            'import {lines} from "./trace/survivor/lines.js"; console.log(JSON.stringify(lines));',
        ],
        cwd=repo,
    )
)
unknown = wanted - {role + "-" + key for role in lines for key in lines[role]}
if unknown:
    raise SystemExit("Unknown lines: " + str(unknown))
takes = json.loads((tools / "takes.json").read_text())
torch.set_num_threads(3)
torch.manual_seed(4352)
model = torch.package.PackageImporter(str(model_file)).load_pickle(
    "tts_models", "model"
)
voices = dict(max="aidar", alice="xenia", pilot="eugene", alarm="kseniya")
for role, speaker in voices.items():
    for key, caption in lines[role].items():
        name = role + "-" + key
        if wanted and name not in wanted:
            continue
        choice = takes.get(name, {})
        text = caption.replace("…", ",").replace("!,", "!").replace("?,", "?")
        if role == "max":
            text = text.replace(",?", "?").replace(",.", ".").replace("?!", "?")
        if choice.get("caption") == caption:
            text = choice["take"]
        data = (
            model.apply_tts(text=text, speaker=speaker, sample_rate=48000)
            .flatten()
            .numpy()
        )
        with wave.open(str(root / "wav" / (name + ".wav")), "wb") as f:
            f.setparams((1, 2, 48000, 0, "NONE", ""))
            f.writeframes((data.clip(-1, 1) * 32760).astype("<i2").tobytes())

faster = {
    "drawers": 1.055,
    "help": 1.065,
    "alone": 1.07,
    "blind": 1.04,
    "pull": 1.055,
    "cart": 1.07,
    "pursuit": 1.12,
    "figure": 1.09,
    "lamps": 1.1,
    "noise": 1.08,
    "lastRounds": 1.07,
    "rush": 1.08,
    "pincer": 1.05,
    "final": 1.12,
    "swarm": 1.05,
    "crowd": 1.04,
    "stagger": 1.11,
    "scream": 1.11,
    "trapped": 1.11,
    "hurry": 1.16,
    "med": 1.08,
    "slow": 1.055,
    "breathe": 1.12,
    "foot": 1.06,
    "rage": 1.07,
    "found": 1.04,
    "follow": 1.06,
    "drop": 1.08,
    "incoming": 1.055,
    "alert": 1.07,
    "seal": 1.04,
}
urgent = "rush pincer lastRounds pursuit help final swarm figure noise dodge light behind right flank duckout empty retreat barrel wall breakaway hurry scream trapped hold drop run".split()
for role, script in lines.items():
    for k, text in script.items():
        n = role + "-" + k
        dst = root / "result" / (n + ".mp3")
        src = root / "wav" / (n + ".wav")
        if not src.exists() or (wanted and n not in wanted):
            continue
        with wave.open(str(src)) as f:
            rate = f.getframerate()
            dur = f.getnframes() / rate
        target = (
            -18.7
            if k in urgent
            else (-20.6 if k in ["blind", "wake", "alone", "hot", "noise"] else -19.45)
        )
        speed = faster.get(k, 1.105 if role == "alice" and k in urgent else 1)
        pitch = (
            0.967
            if role == "max"
            else 1.019
            if role == "alice" and k in urgent
            else 0.976
            if role == "pilot"
            else 1
        )
        fx = ["highpass=f=73", "afade=in:d=0.005", f"afade=out:st={dur - 0.04}:d=0.04"]
        if role == "max":
            fx += ["equalizer=f=152:t=q:w=1.2:g=1.65", "equalizer=f=3300:t=q:w=1:g=1.0"]
        if role == "alice" and k in ["rage", "found", "turned", "air", "city"]:
            pitch = 0.954
        if role == "pilot" and k in ["incoming", "hold", "drop", "run"]:
            fx += [
                "highpass=f=270",
                "lowpass=f=3700",
                "equalizer=f=2000:t=q:w=1.3:g=2.2",
                "acompressor=threshold=0.11:ratio=4:attack=6:release=70",
            ]
        if role == "alarm":
            fx += [
                "highpass=f=315",
                "lowpass=f=4650",
                "aecho=0.75:0.76:47|107:0.23|0.11",
            ]
        if pitch != 1:
            fx += [f"asetrate={round(rate * pitch)}", f"aresample={rate}"]
        if speed != pitch:
            fx.append(f"atempo={speed / pitch}")
        fx += ["apad=pad_dur=0.075", f"loudnorm=I={target}:TP=-2.5:LRA=8"]
        sp.run(
            [
                "ffmpeg",
                "-loglevel",
                "error",
                "-y",
                "-i",
                str(src),
                "-af",
                ",".join(fx),
                "-ar",
                "24000",
                "-ac",
                "1",
                "-b:a",
                "96k",
                str(dst),
            ],
            check=True,
        )
        print(n, src.name, round(dur / speed, 2), flush=True)

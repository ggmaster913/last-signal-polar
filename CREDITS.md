# Источники и лицензии · Последний сигнал

Сборка 19 учебного проекта. В каталоге `licenses/` сохранены уведомления об авторских правах. Для ресурсов Creative Commons ниже указаны авторы, ссылки и внесённые изменения.

## Модели и материалы

- [TT-33 с анимированными руками](https://liminalprops.itch.io/free-animated-tt-33-pistol-hd-pbr-fps-weapon-with-arms) от LiminalProps, © 2026. В составе игры используется обработанный `polar-view.glb` с восемью анимациями, сжатием Meshopt и картами WebP до 1024 пикселей. Код игры накладывает процедурные движения рук на анимацию модели. [Условия LiminalProps](licenses/LiminalProps.txt) разрешают использование в проекте и запрещают распространять исходный набор отдельно.
- [Kenney](https://kenney.nl/assets), наборы Furniture, Space, Survival и Factory. В каталоге [models](trace/survivor/models/) 13 файлов `k-*.glb` с мебелью, принадлежностями и техникой из [коллекции GLB с зафиксированной версией](https://github.com/Touhid-HZ/shooter-asset-library/tree/1009454e3be1490de7e25a14191a3f3248b06a6d/assets). Подобраны локальные материалы и масштаб в сцене. [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
- Poly Haven, [Snow 02](https://polyhaven.com/a/snow_02), [Concrete Floor 02](https://polyhaven.com/a/concrete_floor_02), [Metal Plate](https://polyhaven.com/a/metal_plate). Цветовые карты приведены к 1024 × 1024, преобразованы в WebP и наложены на снег, бетон и металлическую платформу. [Условия Poly Haven, CC0](https://polyhaven.com/license).
- Геометрия станции, Алисы, противников, вертолёта и процедурные анимации создаются кодом проекта.

## Русская речь

В [сценарии](trace/survivor/lines.js) 91 реплика. Голоса персонажей созданы по описанию в [Qwen3-TTS VoiceDesign](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign) и продолжены по выбранным синтетическим образцам в [Qwen3-TTS Base](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-Base). Обе модели разработала Qwen Team. Для локального синтеза использованы [MLX Audio](https://github.com/Blaizzy/mlx-audio) и FFmpeg для обработки пауз, громкости и окраски радио. В сборку включены только готовые игровые записи.

| Роль | Выбранная проба | Число файлов |
| --- | --- | ---: |
| Макс | 1 · Вполголоса | 40 |
| Алиса | 2 · На бегу | 40 |
| Пилот | 1 · Командный голос | 9 |
| Станция | kseniya · сборка 18 | 2 |

Два объявления станции синтезированы с помощью [Silero Models v5_6_ru](https://github.com/snakers4/silero-models#v5) от Silero Team. [Файл лицензии Silero Models](https://github.com/snakers4/silero-models/blob/master/LICENSE) указывает [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Сохранены обработка громкости, ограничение частот и эхо из предыдущей сборки.

## Эффекты

В [steps](trace/survivor/steps/) 52 файла с префиксом `default_`. Исходные фрагменты обрезаны, отфильтрованы, выровнены по уровню и перекодированы в MP3. Некоторые эффекты сведены из нескольких записей. Ссылки на лицензии [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) и [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

### Шаги, смолы и взаимодействия

- В трёх вариантах короткого удара использованы синтезированный низкий тон и хруст из [Gravel Footsteps](https://freesound.org/people/Ali_6868/packs/21608/) от Ali_6868, CC0, в обработке congusbongus из набора Footsteps on different surfaces, CC BY 3.0.
- Снег — [4 dry snow steps](https://opengameart.org/content/4-dry-snow-steps) и [9 wet snow steps](https://opengameart.org/content/9-wet-snow-steps), qubodup, CC0.
- Голоса смол — [80 CC0 creature SFX](https://opengameart.org/content/80-cc0-creature-sfx), rubberduck, и [Silent beast growls](https://opengameart.org/content/silent-beast-growls4), Pauliuw, CC0.
- Шаги внутри — [Footsteps on different surfaces](https://opengameart.org/content/footsteps-on-different-surfaces), congusbongus и авторы исходных записей, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Бетон и плитка основаны на [записи swuing](https://freesound.org/people/swuing/sounds/38873/), плитка также использует [ceberation](https://freesound.org/people/ceberation/sounds/235524/). Дерево — [swuing](https://freesound.org/people/swuing/sounds/38876/). Металл — [Eelke](https://freesound.org/people/Eelke/sounds/462598/).
- Открытие ящика из [Luanti Minetest Game](https://github.com/luanti-org/minetest_game/tree/master/mods/default/sounds). [Атрибуция](https://github.com/luanti-org/minetest_game/blob/master/mods/default/README.md).

- default_chest_open. Монтаж sofar из записей [Sevin7](https://freesound.org/people/Sevin7/sounds/269722/) и [Yoyodaman234](https://freesound.org/people/Yoyodaman234/sounds/183541/) под CC0, [Percy Duke](https://freesound.org/people/Percy%20Duke/sounds/23448/), [kingsamas](https://freesound.org/people/kingsamas/sounds/135576/) и [bulbastre](https://freesound.org/people/bulbastre/sounds/126887/) под CC BY 3.0.

В эту группу входят 27 шагов по шести покрытиям, три удара, шесть рыков, три звука гибели смол и открывание ящика.

### Выстрелы и механизмы

Вариант `report.9` объединяет обработанные фрагменты [Impacts/Gun/sfx](https://opengameart.org/content/impactsgunsfx) от Eldritch Grim, [gshot 03](https://freesound.org/people/SoundCollectah/sounds/157801/) от SoundCollectah и [Weapons_Handun_Shot](https://freesound.org/people/unfa/sounds/565130/) от unfa. Все три источника под CC0. Материал сведён в моно, хвост укорочен, пики ограничены.

Остальные записи в этой группе происходят с Freesound и распространяются под CC0.

- `report.10` · [johanwestling](https://freesound.org/people/johanwestling/sounds/377786/)
- `report.11` · [morganpurkis](https://freesound.org/people/morganpurkis/sounds/385811/)
- `report.12` · [pgi](https://freesound.org/people/pgi/sounds/257963/)
- `report.13` · [Cloud-10](https://freesound.org/people/Cloud-10/sounds/632821/)
- `reload` · [SamsterBirdies](https://freesound.org/people/SamsterBirdies/sounds/363167/)
- `rack` · [nebulasnails](https://freesound.org/people/nebulasnails/sounds/405538/)
- `drive` · [qubodup](https://freesound.org/people/qubodup/sounds/871230/)
- `drill` · [Throndronis](https://freesound.org/people/Throndronis/sounds/799512/)
- `jack` · [nuckan](https://freesound.org/people/nuckan/sounds/212941/)
- `engine` · [colorsCrimsonTears](https://freesound.org/people/colorsCrimsonTears/sounds/556420/)
- `gate` · [CheatinSloth](https://freesound.org/people/CheatinSloth/sounds/739197/)

### Синтез в игре

Ветер, огонь, пар, гул, звук вентиляции и винтов, капли, скрипы, сердцебиение и переключение фонаря синтезируются через Web Audio. Код меняет панораму, громкость и фильтрацию с учётом расстояния, препятствий и направления взгляда.

## Библиотеки

- [Three.js](https://github.com/mrdoob/three.js/tree/r180), включая GLTFLoader и вспомогательные модули, [MIT](licenses/Three.txt).
- [meshoptimizer](https://github.com/zeux/meshoptimizer/tree/v0.22) от Arseny Kapoulkine, декодер из Three.js, [MIT](licenses/meshoptimizer.txt).
- [Vite](https://github.com/vitejs/vite/blob/v7.2.2/LICENSE), MIT, инструмент сборки. [Playwright Core](https://github.com/microsoft/playwright/blob/main/LICENSE), Apache-2.0, браузерные тесты.
- [PyTorch](https://github.com/pytorch/pytorch/blob/main/LICENSE) и [NumPy](https://github.com/numpy/numpy/blob/main/LICENSE.txt) нужны только для повторного обучения. Веса модели поведения Алисы получены в рамках проекта на синтетических ситуациях.

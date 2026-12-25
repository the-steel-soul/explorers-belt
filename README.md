# Explorer's Belt website

Public website of the Minecraft mod **Explorer's Belt**: three belts for tools and throwables, the controls, recipes, settings and supported versions, in English, Português, Español, 中文, Deutsch, Français, 日本語 and हिन्दी.

- Website: https://the-steel-soul.github.io/explorers-belt/
- Mod on CurseForge: https://www.curseforge.com/minecraft/mc-mods/explorers-belt
- Support the creator: https://www.patreon.com/the_steel_soul
- All mods by The Steel Soul: https://the-steel-soul.github.io/

This repository holds only the website files. The source code of the mod is not here.

## How the site works

- The root page is always English. Each other language has its own folder: `/pt/`, `/es/`, `/zh/`, `/de/`, `/fr/`, `/ja/`, `/hi/`. The browser language is never used to choose one.
- The language picker and the "Made by a Brazilian" notice stay visible in the top bar.
- `template.html` is the page, `i18n.js` holds every text (the community block comes from the shared `kit/community.json`), `app.js` runs the demo and the tables, `config.js` holds the links. When CurseForge approves the mod, set `approved: true` in `config.js` to show the download buttons.
- After editing `template.html` or `i18n.js`, run `python3 tools/build.py`.

Made by a Brazilian, The Steel Soul. All rights reserved.

Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.

## More mods block

Keep `<script src="https://the-steel-soul.github.io/kit/more.js" defer></script>` in the head of every page. It shows the other mods before the footer. Texts and links live only in `kit/more.js`, in the main site repository.

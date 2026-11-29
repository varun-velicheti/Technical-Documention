# Heirloom: a life, handed down

A working web app where a parent or grandparent keeps their life story for their children and grandchildren:

- **Life timeline:** birthdays, love and marriage, children's firsts, school and college, work, successes and failures, sorted into chapters of life by age.
- **Ups & downs:** a graph of the whole life by how each memory felt, plus a wall of what the hard times taught.
- **Treasures:** Dad's shirt, Grandpa's watch, Amma's recipe notebook. Each object gets a photo, a story, a voice recording and a person it goes to.
- **Future letters:** encrypted messages that open on a date, on a birthday, or at a life moment confirmed by a trusted keeper.
- **A lifetime of letters:** a birthday ladder (1, 5, 10, 13, 18, 21, 25, 30, 40, 50). Write them today, and each opens on its birthday.
- **Flagship gift templates:** A journey from 1 to 100 (a photo for every age, with future ages locked until that birthday), Our love story (how we met to forever), Forever together (the marriage year by year, from the wedding day to the golden jubilee), Welcome to the world, My achievement journey and Our new home story. Each chapter has its own photo slots and a few words.
- **Gifts:** 17 occasion templates (birthday life journey, welcome to the world, love story, anniversary, graduation and more). Each opens like a present in seven parts: welcome, story, milestones, gallery, messages, future chapters and surprises.
- **Story prompts:** 51 questions across six life chapters. Answer in writing or just talk; the voice recording is kept and transcribed in English or one of eight Indian languages. Photos and videos both work everywhere.
- **Life reel, life in weeks, life in numbers:** the whole life as a slideshow with music, as one square per week, and as statistics that point out the longest gaps in the story.
- **Places:** the life as a route of towns in order.
- **Family tree with ancestors:** parents and grandparents too, with remembrance for those who have died. Relatives can add their own side of a memory.
- **Passcode lock** for shared devices.
- **Family sharing:** invite family members by WhatsApp or email link. They sign in with a 6-digit email code and see only what you saved for them. Letters are released by the server on their day, or when the keeper confirms the big day. Family members can add their side of a story. Setup takes about 10 minutes; see `SETUP.md`.
- **Heir view:** see exactly what a son or grandson will see.
- **Life book:** the archive typeset as a book to print or save as a PDF.
- **Settings:** export everything as one file, restore it on another device, light or dark theme.

It opens on a sample family so you can see everything working. Press **Start my own story** to begin your own.

## Made to be easy
- **One button to add anything:** "Add something" (the round **+** on phones) asks what you want to add: a memory, a treasure, a future letter or a gift.
- **Short steps instead of long forms:** every form is split into a few small steps with Back and Next, and only the first step is required.
- **Plain words:** My story, Treasures, Future letters, Gifts, Family. Everything else is under More.
- **Forgiving dates:** choose "I know the day", "Only the month" or "Only the year".
- **Feelings as buttons**, from "Hardest" to "Best ever", instead of a slider.
- **Bigger text:** tap **Aa** to switch between standard, large and extra large text.
- **A welcome tour and a getting-started checklist** for new users.

## Run it
Serve this folder with any static server, for example:

```bash
cd heirloom && python3 -m http.server 8000
```

Then open http://localhost:8000. Voice recording, offline mode and home-screen install need `http://localhost` or `https://`. Opening `index.html` directly from disk works for everything else.

To put it online for free, use GitHub Pages: repository **Settings → Pages → Deploy from branch**, then open `/heirloom/`.

## Files
| Path | What it is |
|---|---|
| `index.html` | App shell |
| `assets/app.css` | All styles. Colour and font tokens are at the top. |
| `assets/js/store.js` | On-device storage (IndexedDB), export and import, letter encryption (AES-256-GCM) |
| `assets/js/seed.js` | Categories, life chapters, story prompts and the example family |
| `assets/js/app.js` | Views, composers, voice recorder, life graph, letters, heir view, book |
| `assets/js/cloud.js` | Family sharing: sign-in, invites, sync, letter keys |
| `assets/js/config.js` | Your Supabase project URL and anon key (optional) |
| `supabase/schema.sql` | Database tables, access rules and invite functions for Supabase |
| `SETUP.md` | Step-by-step guide to turning on family sharing |
| `sw.js`, `manifest.webmanifest` | Offline support and install-to-home-screen |
| `assets/img/` | Example photos from Unsplash (free to use) |
| `STRATEGY.md` | Competitor analysis, feature roadmap, pricing and the plan to go live |
| `_src/build_artifact.py` | Builds a single-page preview copy in `_artifact/` |

## Limits of this version
- Without family sharing, data stays in one browser on one device. Export regularly, or turn on sharing (`SETUP.md`).
- Family sharing needs your own free Supabase project, and does not work inside the claude.ai preview.
- The app refuses to open sealed letters early, and they are encrypted at rest. Proof against someone who controls the device needs the time-lock service in the hosted version.
- Live transcription while recording works in Chrome and Edge. Other browsers still record the audio.
- Example names, stories and photos are placeholders.

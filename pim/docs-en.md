# PIM — Personal Information Manager


A web application for managing personal and professional information in a single HTML file. No installation, no server — everything runs in the browser and is stored locally. Optional GitHub synchronization.

- **Online version**: <https://egdilna.github.io/nastroje/pim>
- **Source code (open source)**: <https://github.com/egdilna/nastroje/blob/main/pim>
- **Changelog (version history)**: <https://nastroje.egdilna.cz/#pim>
- **Download and offline use**: download `pim.html` and open it in a modern browser (Chrome, Firefox, Safari, Edge). The app runs without an internet connection (except for some external services such as the PlantUML server or the Czech spell checker).

## Core concept

The app works with **entities**. An entity can be anything — a task, project, person, document, idea, meeting, diagram, plan. Instead of giving each entity a fixed type, you assign it one or more **aspects**. Aspects determine which **attributes** an entity has: a task has a deadline and status, a person has email and phone, a project has a dashboard. One entity can be a Task *and* a Document, or a Person *and* a Contact at the same time.

Entities are linked via **wiki links** (`[[Title]]`), **include links** (`{{include:Title}}`), **typed relationships** (part of, blocks, mentions, relates to…) and **attribute placeholders** (`((URL))`). Together they form a network you can browse, filter, search, and — for the most sensitive ones — encrypt.

## Getting started

**Main navigation** in the header:

- 🏠 **Dashboard** — work overview (overdue, today, this week, trackers, quick actions)
- **Inbox** — unprocessed entities (no aspects assigned)
- **All** — full list with sorting and advanced filtering
- **Tasks** — entities with the Task aspect
- 📅 **Calendar** — collapsible by month, today and the next 7 days expanded
- **Tags** — tag overview with counts
- 🏳️‍🌈 **Flags** — emoji flag overview (visible only if you have flags defined)
- **Tools** — import/export, link search, bulk operations, duplicate detection
- **Settings** — appearance, custom aspects, GitHub, static viewer

**In the header** (quick actions available from anywhere):

- 🔍 **Search** (key `/` or `h`) — full-text with arrow-key navigation in quick results
- ⚡ **Quick capture** (`q` or `Alt+Shift+Q`) — temporary dialog to capture an idea into the inbox (returns you to where you were)
- ✓ **Quick task** (`t` or `Alt+Shift+T`) — temporary dialog: title with natural-language deadline + project select
- ➕ **New entity** (`n`) — create an empty entity and open it for editing
- 📋 **From template** (`Shift+N`) — create from a predefined or custom template
- 📌 **Scratchpad** (`Alt+Shift+V`) — temporary text buffer for working between entities
- ❔ **Help** — complete overview of shortcuts, text syntax, and entity icons

## Dashboard — work center

The dashboard (`Alt+Shift+D`) is the first screen you should see in the morning. It contains:

1. **⚡ Quick actions** — two cards side by side:
   - **📥 Quick capture to Inbox** — a single textarea, first line = title, rest = note body
   - **✓ Quick task** — title (with natural-language deadline like "tomorrow at 3pm") + optional project select to which the task will be linked via `partOf`

2. **Statistics** — Inbox / Open tasks / Done (with percent) / Overdue (red)

3. **🚨 Overdue** (if any) — red box with 10 oldest overdue tasks and checkboxes for quick-done

4. **📌 Today — Wednesday, May 20, 2026** — yellow box with today's tasks, events, birthdays, reminders. Checkboxes next to tasks for quick-done.

5. **📅 This week** — tomorrow + 6 days, first 2 expanded, rest collapsed

6. **📊 Trackers** — cards with current value and progress bar for each entity with the Tracker aspect

7. **❓ Unanswered questions** — top 5

8. **🕐 Recently changed** — top 10 by `updated_at`

## Aspects, attributes, tags

### Aspects

An aspect is a "role" of an entity. You can assign any number:

| Aspect | What it adds |
|---|---|
| **Task** | Deadline, status, completion date, priority, energy |
| **Event** | Start, end, location, agenda — **plus a "Meeting tasks" section** |
| **Project** | Status (Active, Planned, Paused, Done, Archived), start, deadline, goal, budget. Dashboard with sections for tasks, goals, documents, etc.; when the project is in a portfolio, the path *Portfolio › parent project › project* is shown at the top |
| **Portfolio** | Mission, kind, owner, status, period from–to, review rhythm, next and last review, budget. Groups related projects and their subprojects: summary, signals, project cards, goals, timeline, review (see the Portfolio chapter) |
| **Plan** | WBS task table with deadlines, predecessors, statuses, entity linking |
| **Tracker** | Value, unit, target, change history. In the detail view the value is changed with −10, −1, +1, +10 buttons (multiples of the step) and is written only by „💾 Uložit hodnotu" (Save value), optionally with a note; „Zahodit" (Discard) cancels it. Below the chart, **📈 Statistics** from the history: a short summary, change over 7 and 14 days, month, quarter, half-year, year and the whole tracking (value and %, increases and decreases, min–max, tendency), average pace per day to year, comparison with the previous period, trend and its regularity, streaks, target (remaining, estimated date, required pace to the end of month, quarter and year), records, character of changes, logging activity and forecast |
| **Diagram** | PlantUML source + preview, copy actions |
| **Structured document** | Outline editor with custom styles, numbering (arabic/letters/roman, multi-level), H1–H6 headings, collapsible sections and Markdown blocks; export to MD and DOCX (tracked changes from CriticMarkup) |
| **Presentation / Slide** | Slide-by-slide mode with timer (T/R keys, MM:SS / H:MM:SS) |
| **Goal, Question, Decision, Idea** | Specific fields |
| **Note, Document, Reference, Bookmark** | URL (with 📋 URL / 📋 Markdown buttons), author, date |
| **Person, Organization** | Contact details, relationships |
| **Communication** | Direction, channel (email, phone, meeting…), subject, outcome |
| **🔒 Secured** | AES-GCM 256 content encryption, per-entity password |

**Custom aspects**: in Settings you can define your own aspects with any number of fields of these types: text, textarea (markdown), number, date, date+time, URL, email, phone, checkbox, select, link to another entity, **composite text/markdown** (computed from a template), **source code** (collapsible block with 📋 Copy). A custom aspect can be given an **icon (emoji)**, which then shows next to the entity and in lists.

In Settings, both built-in and custom aspects show their **icon** in the lists — built-in ones in the checkbox list, custom ones in a dedicated table column.

### "Source code" attribute type

A special attribute without markdown toolbar — stores exactly what you put in (JSON data, code snippet, template, any text). In read mode it appears in a collapsible `<details>` with a 📋 **Copy** button.

### Placeholders `((Attribute))` in text

Anywhere in markdown content or a textarea attribute you can use `((Attribute))` or `((Aspect/Attribute))` — at display time it gets replaced with the value. Works recursively: when `{{include:B}}` from entity A is rendered, placeholders in B's body are evaluated against B (its own attributes).

Special placeholders:
- `((Title))` — entity title
- `((Aspects))` — list of aspects
- `((Tags))` — list of tags

Below every markdown textarea is a **📎 Insert…** button that opens a dialog with all available placeholders from the entity, so you don't have to type them manually.

A placeholder's value is treated as **data, not markup**: when a date like `15. 3. 2026`, or a value starting with `- `, `# `, `>` or `|`, sits at the start of a line, it does not start a list, heading or quote. Inline formatting (for example `**bold**`) still works, and multi-line values of computed fields are still rendered as full Markdown.

A placeholder PIM does not recognise is left in the text exactly as written — so a typo in a field name is immediately visible. The same goes for `((deník))` and `((document))` on an entity without the matching aspect.

### Inline select `(!a/b/|c!)`

The template `(!yes/|no/maybe!)` renders in read mode as a `<select>` with a yellow chip. Click changes the value → debounced save (rewrites `|` to the new position). Next to the select is a **🔒 Fix selection** button that inserts the selected text as plain text (replacing the whole `(!...!)`).

In export / include / print / copy, inline-select is converted to `(!c!)` (just the selected value between exclamation brackets). In JSON export the full format is preserved for transfer.

### Tags

Free labels that an entity can belong to. In Inbox, Dashboard, and All you can filter by them. In "Advanced attribute filters" you can build complex conditions with 15 operators.

## Markdown content

The entity body uses markdown with extensions:

- **CommonMark + GFM** — headings H1–H6, bold, italic, ~~strikethrough~~, ==highlight==, code, blockquotes, lists, tables, images
- **Wiki links**: `[[Entity title]]` or `[[id:abc-123|label]]`
- **Link by entity number**: `#42` — the number is in the Meta section of the entity detail
- **Include (transclusion)**: `{{include:Entity title}}` — embeds the content of another entity (with recursive placeholder evaluation)
  - By internal ID: `{{include:id:<entity id>}}` — does not break when the target entity is renamed
  - **Heading levels are normalized to the place of inclusion** — see below
- **Markdown tasks**: `- [ ] task`, `- [x] done` (with **→ Entity** button in annotation mode to convert to a standalone Task with `partOf` link)
- **CriticMarkup**: `{++add++}`, `{--delete--}`, `{==highlight==}`, `{>>note<<}`, `{~~old~>new~~}` (substitution) — revision editor with step-by-step accept/reject
- **Private blocks**: `~~~private … ~~~` — visible only in-app, not in export/include
- **Footnotes**: `[^1]` + `[^1]: text`
- **Placeholders**: `((Attribute))` — see above

### Heading levels on include

An included entity behaves as a **subsection of the place you include it in**. Its topmost
heading gets a level one deeper than the **nearest heading above the include**, and the
remaining headings keep their relative distances from it.

Example — in *Hlavní dokument* you have:

```
# Hlavní dokument
## Kapitola
{{include:Část}}
```

and *Část* contains headings of levels 1 and 2. They render as **3 and 4**, i.e. as
subsections of that *Kapitola*.

**It is computed from what the included entity actually contains**, not from a fixed
number. If *Část* only has headings of levels 4 and 5, they render as **3 and 4** in the
same place. A document assembled from parts — one written from `#`, another from `####` —
therefore comes out consistent.

What follows from that:

| Situation | What happens |
|---|---|
| Include below a level 1 heading | the included content starts at 2 |
| Include below a level 3 heading | the included content starts at 4 |
| **No heading above the include** | **nothing is shifted** — the included entity keeps its own levels |
| Two includes below one heading | both start at the same level; the second is not nested under the first |
| A heading written **after** the include | stays exactly where you wrote it |
| An include inside an include | composes one level deeper again |
| Overflow past level 6 | collapses into 6 — HTML has no deeper heading |

Two things that do **not** change: the source text of the included entity (the
normalization is display-only, nothing is written to the data) and `#` inside code blocks
(there it is a comment, not a heading).

This applies **everywhere alike** — on screen, in exports, in print, when copying the
source, in the material sent to the artificial intelligence, when pushing to GitHub, and
in the generated offline viewer.
- **Automatic counters**: `((#))` = level 1, `((##))` = level 2, etc.; `((#.##))` prints a multi-level number (e.g. `1.2`) — the deepest level increments, higher ones are read-only, deeper ones reset when a higher one increments. `((#name))` = a named running counter for the whole entity (each name runs independently)
- **Insert structured document**: `((document))` inserts the content of this entity's "Structured document" aspect at that point in the body (as Markdown)
- **Insert journal**: `((deník))` (or `((denik))` — this one has no English spelling) inserts this entity's journal at that point in the body, oldest entry first (only on entities with the "Journal" aspect)
- **Inline select**: `(!a/b/|c!)` — see above
- **Inline annotation**: `(>text)` — stays in the source, renders as an annotation bubble; never reaches export/print/copy (see Annotations section)
  - The annotation text may contain parentheses, typically references to paragraphs: `(>see paragraph (2) of the act)`. They must be **balanced** — a lone `(` or `)` means the construct is not treated as an annotation and stays in the text as written.

## Tools above a text field

Below every Markdown field (entity body, text attributes) there is a toolbar:

- **📎 Insert…** — inserts a dynamic element: wiki link, include (transclusion), status chip, flag, or (inside an entity) an attribute placeholder
- **📥 Paste from HTML** — takes formatted text from the clipboard (e.g. copied from a web page) and **converts it to Markdown** inserted at the cursor. Handles headings, bold/italic/strikethrough, links, images, lists (including nested and tasks), tables, blockquotes, and code. If there's no HTML in the clipboard, it pastes plain text
- **📝 Review** — CriticMarkup revision manager (accept/reject step by step)
- **🔍 Spellcheck** — spelling check (ÚFAL Korektor). Suggestions can be accepted with a single click; corrections are written directly into the text and work reliably even in text with diacritics and emoji
- **🧹 Lint** — Markdown syntax check

When you **select text** in a field, a "From selected text" toolbar appears with more actions:

- **📤 To new entity…** — moves the selection into a new entity (as its content) and inserts a **wiki link**, **include**, or **status** in its place. The suggested title is the **whole first line of the selection**, however long it is (heading hashes are stripped); you can rewrite it in the dialog. In the dialog you can immediately check which **projects** (taken from the source entity) the new entity should belong to
- **➕ Critic insert / ➖ Critic delete / 🔄 Critic replace** — wraps the selection in CriticMarkup
- **🖍 Highlight** — wraps the selection in `{==…==}`
- **💬 Comment** — adds a `{>>…<<}` comment after the selection (cursor lands inside the comment)
- **🔗 As link** — turns the selection into the text of a Markdown link and uses the **clipboard** contents as the URL. Workflow: copy a URL somewhere (Ctrl+C), then select the text and click — you get `[text](URL from clipboard)`

Every selection action is also **announced to the screen reader** (via aria-live), so you know what happened even without sight.

### Markdown editing keyboard shortcuts

When typing in a Markdown field (entity body, sections, scratchpad), these shortcuts work (⌘ instead of Ctrl on Mac):

| Key | Action |
|---|---|
| `Ctrl+B` | Bold `**text**` |
| `Ctrl+I` | Italic `*text*` |
| `Ctrl+K` | Link — if the clipboard holds a URL, inserts `[text](url)` with the cursor on the name; otherwise `[text]()` with the cursor between the parentheses |
| `Ctrl+H` | Heading at the same level as the last heading above the cursor (otherwise H2) |
| `Ctrl++` | Selection as Critic insert `{++…++}` |
| `Ctrl+-` | Selection as Critic delete `{--…--}` |
| `Ctrl+.` | Selection as Critic replace `{~~…~>…~~}` |
| `Ctrl+=` | Selection as highlight `{==…==}` |
| `Ctrl+Shift+K` | Insert wiki link to an entity |
| `Ctrl+Shift+E` | Insert include `{{include:…}}` |
| `Ctrl+Shift+S` | Insert status `{{status:…}}` |
| `Ctrl+Shift+I` | Insert flag (emoji picker) |
| `Ctrl+Shift+M` | Create a new entity from the selected text |
| `Ctrl+Shift+A` | Jump to the action toolbar for the selected text |
| `Ctrl+Shift+G` | Send the selected text to the artificial intelligence with your own instruction |

### Hiding completed tasks

If the content (or a Markdown attribute) contains checked tasks `- [x]`, a button appears to **hide them in the preview** — the text is unchanged, completed items are just tidied away.

## Tags when creating an entity at a meeting or a project

When creating a task or an entity **at a meeting** (Meeting tasks → *+ Add task*) or
**at a project** (project dashboard → *+ New task / + New entity in this project*),
**tag checkboxes** are offered next to the project choices:

- **the tags of that meeting or project** — these are **pre-ticked**;
- **the tags of things linked to it** (tasks, documents, the parent project…) —
  these are only offered, never added by themselves. Each shows how many times it
  occurs in the neighbourhood.

At a meeting the list sits in the card; at a project it sits in a collapsible
**🏷 Tags** block, because that form is always visible on the dashboard. **The header
shows how many tags are ticked** ("2 of 6 ticked") and the number follows your
ticking — so even with the block collapsed you know what the new entity will get.
The tags used also appear in the confirmation message.

If there is no tag anywhere in the neighbourhood, the block is not shown at all.

## 🏷 Quick tag editing for an entity

The **🏷 Tagy** button in the detail toolbar, the <kbd>l</kbd> key (in the detail and
over a focused row in the entity table) or the **🏷 Tagy entity…** command in the
palette open a list of tags with checkboxes.

- **The tags the entity already has are at the top** (checked); below them the rest
  **sorted by frequency**, most used first. Each shows in brackets how many times it
  is used in the database.
- **The filter at the top** ignores diacritics and case. <kbd>Enter</kbd> toggles the
  single match (so it removes a tag too). When nothing matches, <kbd>Enter</kbd> or
  **+ Přidat** turns what you typed into a **new tag**, assigned right away. An empty
  filter plus <kbd>Enter</kbd> saves.
- **Checking a box never reorders the list.** A tag you tick does not jump to the top,
  so items never slide out from under the cursor and the second click hits what you
  aimed at.
- **Nothing is written until you press Uložit.** A counter runs at the bottom
  ("3 přiřazeno · +2 −1") and **Zrušit beze změn** leaves the tags exactly as they
  were. Escape asks before throwing work away; with nothing changed it just closes.

Only real changes are written: with nothing changed the entity does not even get a new
`updated_at`. Tags are stored in lower case.

This edits the tags of **one** entity. For working across its neighbourhood, see the
matrix below.

## ✅ The task panel in the detail

When an entity has the **Task** aspect, a strip above the attribute list lets you deal
with the task without opening the editor:

| What | For |
|---|---|
| **Stav** (dropdown) | switch between K udělání / Probíhá / Čeká / Hotovo / Zrušeno |
| **Termín** | the deadline with how urgent it is ("Po termínu (2 dny)", "Dnes", "Zítra"). **It is shown even when there is none** — it says "bez termínu" |
| **⏰ Nastavit termín / Přeplánovat** | opens the date dialog, where the deadline can be typed **in words** ("zítra", "do pátku", "za 3 dny"), picked from a calendar, or **cleared** |

The list of states comes from the Task aspect definition, so a custom state added in
Settings shows up here by itself.

Switching to **Hotovo** records the completion time (and stops a running timer); going
back clears it again. A done or cancelled task is greyed out in the panel.

Status and deadline therefore **no longer repeat in the attribute list** below the panel
— they are there once, at the top. The generated offline viewer has no panel (nothing is
edited there), so status and deadline stay among the attributes there as before.

## 🧩 Quick aspect editing for an entity

The same for aspects: the **🧩 Aspekty** button in the detail toolbar, the <kbd>k</kbd>
key (in the detail) or the **🧩 Aspekty entity…** command in the palette.

Why <kbd>k</kbd>: in the detail <kbd>a</kbd> toggles annotation mode and
<kbd>Shift+A</kbd> navigates to the "Vše" view. <kbd>k</kbd> is free, it is in the word
"as**pek**t" and it sits right next to <kbd>l</kbd> for tags. **Over a focused row in the
entity table** aspects still open with <kbd>a</kbd>, as before.

It behaves like the tag list — assigned at the top, the rest by frequency, a filter, a
counter, nothing written until Uložit. Two differences:

- **New aspects are not created here.** You pick from the list; a custom aspect is created
  in Settings, where it gets its fields. Hence no **+ Přidat** button.
- **Removing an aspect does not delete the values of its fields**, they just stop being
  shown. Put the aspect back and the values are still there.

## 📁 Quick editing of an entity's projects

The **📁 Projekty** button in the detail toolbar, the <kbd>p</kbd> key (in the detail and
over a focused row in the entity table) or the **📁 Projekty entity…** palette command opens
a list of all projects with checkboxes. **A checked project = the entity is part of it**
("part of" link); unchecking removes the link.

It behaves like the aspect list — assigned at the top, the rest by number of items, a
filter, nothing written until Uložit. The dialog touches **only "part of" links to active
projects**; a link to a meeting, a parent task or an archived project stays. A project is
not offered itself or its sub-projects. New projects are not created here.

Outside the detail <kbd>p</kbd> still jumps to the first panel; in the detail the panel is
reached with <kbd>Alt+Shift+P</kbd>.

## 🏷 Link tags (matrix)

The **🏷 Link tags…** button in the **Links** section of an entity detail (and the
same command in the palette) opens a table where:

- **rows** are the entity itself and **every entity linked to it in either
  direction**: structured links, relation attributes and references in text (wiki,
  include). **Including the ones with no tags at all** — those are exactly the ones
  that get missed when tagging by hand;
- **columns** are **only the tags that occur somewhere in that neighbourhood**, not
  every tag in the database. Each carries a count ("4/19"), so it is immediately
  visible which tag nearly everything has and which only one entity has.

Ticking adds and removes tags. **Nothing is written to the data until you press
Save** — changed cells are highlighted, a counter runs at the bottom ("+3 tags, −1
tag on 3 entities"), and **Cancel without changes** leaves the data exactly as it
was. Only entities that actually changed are written.

Row and column headers stay in place while scrolling and the grid can be walked
with the **arrow keys**. Archived entities are not shown in the matrix.

### The "jen bez" filter in a column header

Under each tag name there is a **„jen bez"** (only without) checkbox. Turn it on and the
table keeps only the entities that do **not** have that tag — exactly the ones where you
probably want to add it.

**It does not re-filter continuously.** The filter is applied the moment you switch it on
and then holds: what you tick stays visible, so you can keep going. To line the list up
with the current state there is a **↻ Přepočítat** button; **✕ Zrušit filtr** brings all
rows back.

Several columns can be on at once — then the entities left are those that have **none** of
the selected tags. The entity the matrix is built around (the first row) always stays
visible; it is the anchor the tag spreads from. The arrow keys skip hidden rows.

## Several lines in the title = several items

The title field accepts **several lines** (paste them, or add one with
<kbd>Shift+Enter</kbd>) and each line becomes its own item. Every line is evaluated
**on its own**, exactly as if you had entered it alone: the deadline in the title, the
task/event rule, a markdown link. The shared settings of the form — **the chosen
project, the ticked tags, the selected aspect** — apply to all of them.

It works in five forms:

| Where | What is created |
|---|---|
| ✓ **Rychlý úkol** (dialog) | tasks/events, all in the project from the select |
| **+ Nový úkol** at a project | tasks/events in that project, with the ticked tags |
| **+ Nová entita** at a project | entities of the chosen aspect in that project |
| **+ Přidat úkol** at a meeting | tasks/events, mentioned by the meeting and in the ticked projects |
| **+ Nová entita** at a meeting | entities of the chosen aspect, mentioned by the meeting |

Example — paste this into Rychlý úkol with a project selected:

```
odeslat fakturu zítra
Porada úterý 10:00
zavolat Petrovi
```

and three items appear: a task due tomorrow, an **event** on Tuesday 10:00–11:00
(because there is a time), and a task with no deadline. All three belong to the chosen
project.

Blank lines are skipped. With a single line nothing changes — even the toast is the
same as before; with several lines one summary replaces ten toasts piling up.

**<kbd>Enter</kbd> submits the form, <kbd>Shift+Enter</kbd> adds another line.** It says
so next to each of the five fields. This holds on a phone and a tablet too: the newline
key of the soft keyboard submits the form just like Enter, so several lines are entered
by pasting them (which is not restricted in any way), not by typing.

### A markdown list can be pasted as it is

Each line has its **list marker and the whitespace at both ends** stripped, so a pasted
list needs no tidying up beforehand:

| Line | Item created |
|---|---|
| `- zavolat Petrovi` | zavolat Petrovi |
| `* zavolat Petrovi` | zavolat Petrovi |
| `+ zavolat Petrovi` | zavolat Petrovi |
| `• zavolat Petrovi` | zavolat Petrovi |
| `1. napsat zápis` | napsat zápis |
| `2) napsat zápis` | napsat zápis |
| `- [ ] odeslat fakturu zítra` | odeslat fakturu — due tomorrow |
| `[x] nachystat podklady` | nachystat podklady |

A ticked task (`[x]`) is dropped just like an unticked one — an ordinary task in the
*K udělání* state is created, the tick is not carried over.

**A date at the start of a line is not stripped.** `1. října odevzdat` and
`15. 3. 2027 odevzdat` stay whole, so the deadline is still recognised in them; an
ordinal number is removed only where no date follows it. The price is that a title that
genuinely starts with an ordinal (`2. kolo jednání`) loses it. Enter such a title
differently (`Druhé kolo jednání`, `Jednání – 2. kolo`) or add the ordinal afterwards.

A bullet must be followed by a space, so neither `-5 °C naměřeno` nor `*tučně* v názvu`
is changed in any way.

## Task or event? The time in the title decides

Everywhere an entity is created **from a title alone** — ✓ Quick task (dashboard and
dialog), *+ New task* at a project, *✓ New task* at a meeting — one rule applies:

| What you type | What you get |
|---|---|
| `send invoice 30.6.` — **day only** | **Task** due 30 June |
| `meeting úterý 10:00` — **day and a start time** | **Event** 10:00–11:00 |
| `meeting úterý 10:00–12:00` — **day and a range** | **Event** 10:00–12:00 |

With only a start time the event lasts **one hour**. A range can be written as
`10:00–12:00`, `10:00-12:00`, `od 10 do 12`, or, after a day, simply `10-12`.
A time with no day means **today**. A range across midnight correctly ends the next day.

**A vague part of the day does not make an event.** `schůzka ve středu ráno` stays a
task due Wednesday and the word "ráno" (morning) stays in the title — it is not a
start time and nothing would be stored.

Where you pick the aspect yourself — *+ New entity* in the navigation, at a project
or at a meeting — nothing is guessed: what you chose is what you get. The date in the
title is still filled in, into whatever field the chosen aspect has:

| Chosen aspect | Where the date goes |
|---|---|
| **Task** | the deadline (date only; any time stays in the title, as a deadline has no time) |
| **Event** | the start, plus the end if the title carries a time |
| anything else | nowhere — and the date is **not** cut out of the title, as there would be nothing to store it in |

With *+ New entity* the title is typed into the editor, so the date is filled in **when
you leave editing** — whether you leave with **Done**, with Escape or with the `U` key.
A toast says what was filled in.

The date goes **only into an empty field**. A task that already has a deadline is not
touched on a later edit, and neither is its title.

### Where the date in the title is filled in

| How you create the entity | What decides |
|---|---|
| ✓ **Quick task** (dialog, `t`, `Alt+Shift+T`) | a time in the title → Task, or Event |
| *+ New task* at a project, *✓ New task* at a meeting | the same rule |
| *+ New entity* — in the navigation, at a project, at a meeting | the chosen aspect |
| **Create a related entity** | the chosen aspect |
| **Entity from selected text** (`Ctrl+Shift+M`) | the chosen aspect |
| **→ Entity** from a markdown task | always Task |
| **New entity from a template** | the template's aspects (a deadline the template sets itself wins) |
| + **Quick capture** into the Inbox | nowhere — it creates a Note |

On the paths that insert a **wiki link** into the text (→ Entity from a markdown task,
entity from selected text) the link points at the **cleaned** title — the one the entity
was actually created under.

**Inbox capture** deliberately does not parse a deadline: it creates a Note, which has
no date field, and cutting the date out of the title would lose it.

### What can go in the title

Czech is the input language here, so the examples stay in Czech.

**A weekday** in the nominative, genitive or accusative, with or without a preposition:
`středa`, `ve středu`, `v sobotu`, `do pátku`, `od středy`, `na pátek`, `do pondělka`,
`příští úterý`, `nejpozději v pátek`. The genitive (`do pátku`) is the commonest form
of all for deadlines — while the parser did not know it, the task ended up with no
deadline, and `udělat do pátku 10:00` additionally landed on today.

**A relative day:** `dnes`, `zítra`, `pozítří`, `včera`, and in the genitive also
`do zítřka`, `do pozítřka`. Then `za 3 dny`, `za týden`, `za 2 týdny`, `za měsíc`,
`za 3 měsíce`.

**End of week and month:** `do konce týdne` is the nearest **Friday** (on Saturday and
Sunday the next one), `do konce měsíce` is the **last day** of the current month.

**An explicit date:** `15.6.`, `15.6.2026`, `2026-07-01`, and also with the **month
name**: `1. října`, `15. března 2027`, `do 3. června`. Without a year, the nearest
future occurrence is used.

A preposition (`do`, `od`, `na`, `k`, `v`, `ve`) and the word `nejpozději` are cut out
together with the date, so `odeslat fakturu do 30.6.` leaves `odeslat fakturu` with no
dangling "do".

**A time:** `10:00`, `v 10:00`, `ve 14.30`, `10h`, `v 10 hodin`, `v 9`, `ve 14`, `od 9`,
plus the ranges above. For a bare hour the **preposition is required** — without it
every number in a title would read as a time, so `Kapitola 10 dopsat` and
`Objednat 3 ks` carry none. For the same reason `v 1. kapitole` is not 1:00: a full
stop after the number rules a time out.

What the parser deliberately does **not** recognize: a number with no preposition and
no colon (`Kapitola 10`), a range without a recognized day (`verze 2-3`, `Porada 9-11`),
a bare year (`Rozpočet na rok 2026`), and spelled-out ordinals (`prvního října`).

## Sections in the entity detail

Below the entity body there are sections computed from its text. Four of them are
**expanded straight away** — they are meant to be seen, not clicked open:

| Section | What is in it |
|---|---|
| **Unfinished items (N)** | Unchecked `- [ ]` tasks from the body and text fields, grouped by field and heading |
| **Flags (N)** | Occurrences of the tracked flag emoji, with buttons to change and remove them |
| **💬 N comments in text** | CriticMarkup comments `{>>…<<}` from the body |
| **Annotations** | Inline annotations `(>…)` from the body |

Collapsing or expanding is remembered while you stay on the entity — after a redraw
they come back the way you left them.

### Ticking tasks off the list

In **Unfinished items** every task has a **checkbox**. Ticking it marks the task done
right in the source text (`- [ ]` → `- [x]`) — you do not have to open the entity body
for that. The task text is clickable too, not just the box.

A finished task disappears from the list (it is a list of *unfinished* ones) and the
count in the header drops. The write goes to exactly the line the task came from, so
two identically worded tasks never get mixed up — and a task from a text attribute is
written back into that attribute, not into the body. If the text changed in the
meantime so that the task is no longer on its line, nothing is written and you are
told so.

## Attachments 📎

An entity can hold files. They are stored in the browser (IndexedDB) and, when GitHub
is configured, uploaded to the repository on the next sync — the list shows the state:
⏳ waiting to be uploaded, ☁ on GitHub, 💾 in the browser only.

**There are two ways to add one:**

| From where | How |
|---|---|
| **read mode** | the **📎 Přidat přílohu** button in the Attachments section, or the same command in the palette (`F1`) |
| **entity editing** | the drop zone "Přetáhněte soubory sem" — it also takes drag & drop and several files at once |

Both behave the same: they ask for a name (if the entity already has an attachment you
can **reuse an existing attachment's name** and upload a new version of that file) and
store the file the same way.

There is one deliberate difference: **adding from read mode saves right away** and
schedules the GitHub upload. Editing does not save, because the **Uložit entitu**
button follows there and saves everything at once.

The button in the section only shows for an entity that **already has an attachment** —
without attachments the whole section is not rendered. For the first one use the palette
command or editing.

Removing an attachment is still only possible while editing; in read mode you can
download it, an image gets a preview and audio gets a player.

### Attachments in packages: offline viewer and transfer between PIMs

Attachment files can leave in three packages and **all three use the same internal
path** `attachments/<id>/<file name>`. The `<id>` is the attachment's identifier, so
two attachments with the same name never overwrite each other — and it is the very
same path the attachments have in the GitHub repository.

| Package | Where | What is inside |
|---|---|---|
| **Offline viewer with attachments** | Stáhnout statický prohlížeč → „Soubory příloh" | the viewer HTML, `attachments/…`, ČTI-MĚ |
| **Transfer between PIMs** | Export dat → JSON → „I soubory příloh" | `pim-export.json`, `attachments/…`, ČTI-MĚ |
| **Viewer from part of the entities** | Export dat → HTML prohlížeč → „I soubory příloh" | the viewer HTML, `attachments/…`, ČTI-MĚ |
| **Full backup** | Nastavení → Data → Stáhnout ZIP | `pim.json`, `attachments/…`, README |

**What goes into the JSON export and the transfer package.** For the JSON format the
Export dialog has two checkboxes, both on by default:

- **Exportovat i s komentáři** (export with comments) — off: entities leave without comments.
- **Exportovat sledování času** (export time tracking) — off: time-tracking entries and the
  Time tracking aspect are removed; other aspects and attributes stay.

**Tags in the export** (*Tagy v exportu*). Below the scope the dialog lists **every tag the
exported entities carry** (with entity counts), all ticked. An unticked tag is stripped from the
exported entities and left out of the package's tag list — **the entities themselves stay in the
export**. This way only some tags leave, e.g. without internal ones. The list is recomputed on
every scope change and applies to JSON, the package with attachments and the HTML viewer.

**Summary before exporting.** Above the tags the dialog says *Do exportu půjde N entit* (N
entities will be exported), so an empty export shows up before anything is downloaded.

**By tags: all, or at least one.** When exporting by tags you choose whether an entity must have
**all ticked tags** (default) or **at least one of them**. With "all" and several tags ticked,
often nothing matches — the summary tells you in advance. Excel, JSON and the HTML viewer now
follow the same rule.

**HTML viewer as an export format.** The third format in the Export dialog (*HTML prohlížeč*)
builds the static viewer (a standalone read-only HTML) **from the selected entities only** — one
entity, the current view, by tags or picked by hand. "Tags in the export", comments and
"I soubory příloh" (then a ZIP is downloaded) apply. A viewer made from a single entity opens
straight on it. Links outside the selection are dropped.

The options only change the export; your data stays as it is.

**Unpack the whole archive into one folder.** The viewer looks for the files next to
itself; move the HTML elsewhere and leave `attachments/` behind and the attachments
stop opening. It also works the other way round with no unpacking at all: upload the
viewer into the root of your GitHub repository, where the attachments already live,
and the links line up by themselves.

In the viewer an attachment is a **direct link to the file**: both the name and the
Download button point at the file in the archive, an image gets a preview and audio
gets a player. When the viewer is downloaded **without** attachments, it says "soubor
není součástí tohoto exportu" instead of offering a button that would only fail.

**Files of secured entities are not packaged into the viewer.** Only attributes are
encrypted; the file itself is not, so the recipient would get it in the clear. How
many files that was is reported after the download. The full backup does include
them — that one is for you, not for someone else.

**Attachments that live only on GitHub** and have not been opened in this browser yet
are downloaded while the package is assembled (it takes a while; progress shows in the
status line). Whatever cannot be fetched is listed — no attachment disappears quietly.

**Importing a package into another PIM** accepts both a ZIP and a plain JSON. From a
ZIP the files are restored into the target PIM and the preview says how many the
package holds. **Importing the same package again duplicates nothing** — attachments
and entities are matched by their identifier. With the "Vytvořit nové ID" strategy the
copied entity gets new attachment identifiers too and the files are restored under
them.

**Aspect and attribute definitions travel with the entities.** The package carries the
definitions of the custom aspects the exported entities use, and the import **always** takes
them — **including the “Jen entity” (entities only) option**. Attribute values therefore show
under their fields in the target PIM, not as the entity's own attributes:

- an aspect the target PIM does not have is added in full,
- an aspect it already has is **extended** with missing fields and missing select options —
  local labels and types are not overwritten; a field with a different type is only reported,
- a built-in aspect you have switched off in Settings is switched back on,
- the **“Vše”** (everything) option additionally brings the other custom aspects from the
  package, saved views and templates.

The message after the import says what happened to the definitions. With the “Vytvořit nové
ID” strategy, references (links and relation attributes) are rewritten to the new copies
**only in the imported entities** — your existing entities keep pointing where they did.

When the package carries no files (plain JSON, or a file could not be packaged), the
attachment gets the state **"Soubor chybí (nebyl v balíčku)"** — its details stay, but
nothing pretends the file is available. If the same file is already in the target PIM
under the same identifier, it is left alone.

## 📁 Project filter

The **Tasks**, **Calendar**, **Tags**, **Flags**, **Links** and **Comments** views have
a **📁 Project** dropdown at the top. Pick one of the **non-archived** projects and the
view shows only what belongs to it.

**The choice is shared across all of those views.** Set it once and walk through the
tasks, the calendar, the tags and the comments for that project without picking it
again each time. That it is on is visible in the dropdown and in the line below the
heading. Turn it off with **— all projects —**, or from the command palette
(**Clear project filter**); the palette also offers **Filter to project: …** for each
project.

**What belongs to a project**: the project itself and everything filed under it with
the **part of** relation — including through intermediate entities. A task under a
meeting under the project counts. In **Links**, a link is shown when at least one of
its ends belongs to the project, so the links that connect the project to its
surroundings do not disappear.

In the **All** view's filters (and therefore in **Last 100 changed**, which is the same
view) the concrete projects sit in the **Project** filter next to *Not in any project* /
*In some project*. That filter can be stored in a saved view.

When a project is deleted or archived the filter switches itself off, so the view does
not silently stay empty.

## Tasks and interactive elements in comments

Comments are rendered as Markdown, so **Markdown tasks** `- [ ] something` work
inside them: the checkbox can be ticked right in the comment, and so do the
**inline select** `(!a/|b!)` and the **→ Entity** button.

**This edits the comment.** Ticking rewrites `[ ]` to `[x]` in the comment text
and the comment is marked as edited ("(edited …)" appears next to the date).
No other comment and no entity content is touched.

Comments in the **💬 Comments around this entity** section belong to other
entities and are shown as plain text — nothing there can be ticked. Edit them in
the detail of the entity they belong to.

## Headings section — table of contents

Above the **Content** section in the entity detail there is a collapsed **Headings**
section: a table of contents built from the headings in the body. Items are indented
by heading level, and clicking one jumps to that place in the text (expanding a
collapsed section on the way).

The list is built from what is on screen, so it also contains headings from included
content (`{{include:…}}`). If an entity has fewer than two headings, the section is
not shown at all.

## Scratchpad

Quick notes, snippets, and temporary ideas outside the database. Open it with the **📌 Scratchpad** button or the `Alt+Shift+V` shortcut. Content is saved automatically in the browser and persists between sessions (it is not part of the database or exports).

It has its own toolbar: **📎 Insert…**, **📥 Paste from HTML** (convert formatted clipboard text to Markdown), clearing completed tasks, and — after selecting text — actions over the selection including CriticMarkup, highlight, comment, and **🔗 As link** (URL from clipboard). The Markdown editing keyboard shortcuts work here too. Spellcheck, Review, and Lint are full-screen modes available directly on entities; they are not in the scratchpad.

## Annotations

Annotations are short notes attached to individual lines or paragraphs of content. They **live directly in the source text** as `(>annotation text)` at the end of the relevant line — the text is the single source of truth, so an annotation is always firmly bound to its paragraph (it can never "detach" or get remapped).

**Writing directly in text**: type `(>note)` anywhere on a line. On display and in `{{include:…}}` it renders as a yellow annotation bubble. An annotation is **plain text** (not markdown).

**Annotations panel** below the entity body lists every annotation, shows which paragraph it belongs to, and lets you manage it: **Edit** (a simple single-line field, Enter saves) and **Delete** — both directly modify the `(>text)` in the source.

**Enable annotation mode**: key `a` in detail read mode, or the **📝 Annotations** button. In the mode, each line shows a **+ Annotation** button that appends `(>…)` to the end of that line.

**Annotation unit = one line**. For a normal paragraph this means the entire paragraph; for a **bullet/ordered list** it's a **single `<li>`**; for a **table** it's a **single `<tr>`**. In a table row the annotation goes **into the last cell**, so the row stays a table row.

**Where an annotation cannot go**: a **code block** (```` ``` ```` fences) and a **horizontal rule** (`---`) offer no **+ Annotation** button — inserting `(>…)` would turn them into an ordinary paragraph and the content would render differently from how it is written. Attach the annotation to a surrounding paragraph instead.

**Where annotations show and where they don't**:
- **Display and include** (`{{include:…}}`) — the annotation renders as a bubble
- **Export, print, copy source and copy formatted** — the annotation is **omitted** (never reaches the output)

**Migration**: if you still have old annotations stored separately (from an earlier version), they are automatically converted into text as `(>text)` next to their paragraph the first time you save the entity.

## Section editor and its tools

In **section-edit mode** (toggle `d` in read mode or the "Edit sections" button), the ✏️
button at a heading opens the source editor for that one section. Below the text field are
the same tools as for editing the whole entity — **Vložit…** (Insert), **Smazat hotové úkoly**
(Delete done tasks), **📝 Revize** (Revisions), **Korektor** (Spell check) and **Lint**.

**Lint is not offered in the section editor.** It checks the structure of the whole
markdown document — heading levels, list numbering, links — and over a slice of one section
it reports nonsense, because it cannot see the rest of the body. It still works over the
entity's whole content.

Revisions and spell check are full-screen modes: the detail is re-rendered and the
section editor, which only lives in the open page, is destroyed with it. The app therefore
remembers which section you came from and, after **← Zpět na úpravy** (Back to editing),
**reopens the section editor with the text you ended up with in the tool**. You then write it
into the entity with **💾 Uložit sekci** (Save section) — only that writes to the body, so
**✕ Zrušit** (Cancel) still changes nothing.

**Delete done tasks** in the section editor removes ticked tasks from that section only. It
asks for confirmation first (same as over the whole content) and the number in brackets is
recomputed as you type, so it always shows how many tasks will go.

## Ordering of search results

Search still covers everything — title, tags, aspect, attributes, body and comments — but
**results are ordered by where the term was found**:

| Rank | Where the term was found |
|---|---|
| 1. | at the **start of the title** |
| 2. | at the **start of a word in the title** |
| 3. | anywhere in the title |
| 4. | in a tag or an aspect label |
| 5. | in an attribute |
| 6. | in the body or a comment |

For a multi-word query the best hit per word is summed, so an entity with the whole query in
its title ranks above one that has it scattered through the text. Equal scores are broken by
last change (newer first).

This applies to the **header quick search**, the **Search** view, the **All** view, searching
inside a saved view, and the **command palette** (where a title match also outranks a tag or
aspect match).

In lists with column sorting (All, saved views) relevance applies only **until you choose a
sort yourself** — clicking a column header wins. Changing the search text returns to relevance.
With no search text nothing changes; sorting works as before.

## Badges next to an entity's title

Wherever an entity is shown as a link, up to two small badges may follow its title:

| Badge | Meaning |
|---|---|
| `☐N` | number of **unfinished markdown tasks** (`- [ ] …`) |
| `💬N` | number of comments |

Tasks always come first. They are counted from the entity body and from text attributes —
the same as the *Má nedokončený MD úkol* filter, so the badge and the filter never disagree.
When everything is done, the badge disappears.

## List editor

In **section-edit mode** a button appears below every markdown list to edit it. The editor
shows the list with its nesting and offers moving, indenting, inserting, splitting, merging
and deleting for each item.

- **▾ / ▸** on an item that has children collapses or expands them. It is only a display
  state in the editor — it does not reach the saved markdown and collapsed items are saved too.
- **☐ úkol** (make task) turns the item into a markdown task — it only adds `[ ] ` at the
  start of the text. The bullet and indentation are handled by the editor itself. On an item
  that is already a task (`[ ]` or `[x]`) the button is not offered.

## Table editor

In **section-edit mode** (toggle `d` in read mode or the "Edit sections" button), below each markdown table a **📊 Edit table** button appears. It opens an accessible dialog with a grid:

- Editable column headers + alignment (auto/left/center/right)
- Editable cells
- Row movement ▲ ▼ and column movement ◀ ▶
- Row and column deletion
- Row and column addition

After saving, the markdown in the source text is replaced with the new table. Accessible for screen readers (every input has a `<label>` with position, buttons have `aria-label`).

## Plan 📋 — the WBS table and its editor

An entity with the **Plan** aspect keeps its tasks in a **WBS table**: number (1, 1.1,
1.2…), title, status, start, duration, end and predecessor. Levels are made by
indenting, so a task becomes a parent as soon as something is filed under it. A parent's
dates, duration **and status are computed from its subtasks**; a task with a predecessor
gets its start computed too.

In the entity detail the table is read-only. The editor opens with **✏ Upravit plán**
and adds per-row actions: ✏ edit, ▲ ▼ move, → ← indent and outdent, ➕ insert a task
below this one and 🗑 delete (together with its subtasks).

### Flag and status right in the table

The two things you touch most often no longer need the task dialog:

- **A flag button in front of the title.** An empty flag 🏳️ means "this task has no
  flag"; clicking it offers the emoji from your flag list (Settings → Flags) and writes
  the chosen one **at the start of the title**. If the task already has a flag, the
  button shows it and the list serves to **change** it; it also offers **Bez příznaku**,
  which removes it. The emoji appears only once in the row — it is taken out of the
  title and shown on the button. While no flag emoji are defined in Settings the button
  is not rendered: there would be nothing to offer.
- **A status select in the Stav column.** The change is saved immediately. On a
  **parent** task the select is disabled and says why — its status is computed from the
  subtasks, so any manual change would be reverted at once.

Both redraw the table (the summary above it and the parent's status change), but the
**focus stays on the control you were using**, so you can carry on with the keyboard.

A flag is an ordinary emoji in the title, so it travels into the Markdown copy, the CSV
export and the Predecessor list — and the **Flags view finds it** just like a flag in
text (see below).

## Flags 🏳️‍🌈

Flags are **emoji inside text** that act as visual markers. They're not part of markdown — they're regular characters the app can find and show an overview for.

**Usage**: in body or in a textarea attribute, type an emoji from the flags list (defined in Settings → Flags). A **🏳️‍🌈 Flags** card appears in the navigation with an overview of all occurrences: where the emoji appears, in what kind of line (heading, bullet, task…), with context.

**Where flags are searched for**: in the entity body, in its textarea attributes and in
**plan task titles**. For a plan task the overview shows its WBS number ("Úkol plánu
1.1") and both actions below work there too — though the handiest way to set it is the
button right in the plan table.

**Per-occurrence actions**:
- **✕** — remove emoji from text (saves the entity)
- **🔄** — change emoji to another from the flag list (grid with alternatives)

Flags are ideal for **your own tagging system**: 🔴 urgent, 🤔 think about, 💡 idea, ⏳ waiting, etc. You can mass-search and browse them across all entities.

## Topic 🌳

The **Topic** aspect is a "virtual entity" that automatically collects content into a single hub. Entities belong to a topic in three ways:

- **by tag** — set the topic's `topic_tag` and every entity with that tag appears in the topic
- **manually pinned** — pick specific entities into the key-entities field
- **via the "part of" link** — any entity with a `partOf` link to the topic appears in it (from the topic's perspective, as "contains")

An entity that qualifies in more than one way shows only once. Archived entities are ignored.

## Answers to a question 💡

An entity with the **Question** aspect has an answers section with a button to create
a new one. It only asks for a title — the rest is filled in automatically:

- the **`answers`** link to the question,
- **all the tags of the question**,
- a **`partOf` link to every project the question belongs to** (archived projects are not inherited),
- the answered-on date.

The answer therefore belongs where the question belongs and does not fall out of the
filters and views the question is in. What was inherited is shown in the confirmation
message.

## Meeting Attendees section 👥

A sibling section to "Meeting tasks" for entities with the **Event** aspect. Also always editable in read and edit mode.

**The attendees list** shows:
- 👤 Persons / 🏢 Organizations with link to detail
- ↗ button to open in a new panel
- ✕ button to remove from attendees

**Below the list** is an expandable **+ Add attendees** with a **multi-select** of all persons and organizations in the database that aren't yet attendees. Hold Ctrl/Cmd for multi-selection, and the **+ Add selected as attendees** button links them all at once via the `attendedBy` relationship (label "has attendee" / "attends").

Compared to the regular `r` (add link) shortcut, this is significantly faster for meetings with many people — you select them all at once and link with a single click.

The links also appear in the standard **Links** section (inverse: on a person, you see "is attendee of meeting X").

## Meeting Tasks section 📋

This is a flagship feature for **secretaries and project leads**. If an entity has the **Event** aspect, a "📋 Meeting tasks" section automatically appears for it — in read and edit mode, always editable.

**The tasks table** shows:
- **Link**: 🔗 part of meeting (`partOf`) · 📎 mentioned at meeting (`mentions`) · 🔸 historical link
- **Task** with a checkbox for quick-done + **↗** button to open in a new panel
- **Deadline** (red if overdue)
- **Status**
- **Last comment** (truncated)
- **Action**: 🔗✕ unlink task from meeting

**Below the table** is an expandable **+ Add task** with two variants:

### ✓ New task
Creates a task from natural-language text (title + optional "tomorrow at 3pm", "Friday 2pm", "6/30").
Links:
- Task → meeting projects: **partOf** (the task is genuinely part of the project)
- Meeting → task: **mentions** (the task was mentioned at the meeting)

A meeting can be in **multiple projects at once** — the task becomes part of all of them.

### ➕ New entity (other aspect)
Next to the new task you can directly create an entity of **any aspect** (note, document, person…): enter a title, pick an aspect and optionally tick which of the meeting's projects the entity should belong to. The entity gets a `mentions` link from the meeting and `partOf` links to the chosen projects — no manual creating and linking.

The same is available in the **project detail**: below the quick task there is a "+ New entity in this project" field (title + aspect choice) that creates an entity with a `partOf` link to the project.

### 📎 Existing task from project
A select with all tasks from the meeting's projects that aren't yet linked. Adds a `mentions` link from the meeting → task (the task stays part of its project, just is now mentioned at this meeting).

So the link logic is:
- Task "belongs to" the project (via `partOf`)
- Task is "mentioned at" the meeting (via `mentions` from the meeting)

Links also show up in the standard **Links** section of the entity (bidirectionally — `mentions` / `is mentioned in`).

## Secured aspect 🔒

For sensitive content you want to encrypt before it's saved to disk (and therefore before sync to GitHub).

**How it works**:
- Add the **Secured** aspect to an entity
- When you save edit mode, a dialog appears: enter a password (with confirmation the first time)
- **Encrypted**: body + all `textarea` and `code` attributes
- **Not encrypted**: title, other attributes (text, number, date, URL, email, phone, select, checkbox, links, tags, aspects)
- Plain text is wiped, only the encrypted version stays on disk
- **Algorithm**: PBKDF2-SHA256 (100,000 iterations) → AES-GCM 256-bit via Web Crypto API

**Icons next to title**: 🔒 (locked) / 🔓 (unlocked in this session)

**When reading**: if the entity is locked, instead of content you see a prompt with a **🔓 Unlock** button. After entering the correct password, plain text is kept **only in memory** (`_unlockedSecured[id]`) — never written. On page refresh it auto-locks again.

**Search** in Secured entities: only searches the title, tags, aspects, and public attributes.

**Include** of a Secured entity:
- Locked → placeholder "🔒 Content is locked and cannot be embedded"
- Unlocked → embeds plain body with 🔓 header

**Security note**: The password is stored **nowhere** — not in memory, not in localStorage, not on disk. If you forget it, the content is unrecoverable (not even by Anthropic or the app's author).

## Advanced attribute filters

In the **All** view, under "Filters", is a collapsible **Advanced attribute filters** subsection. Click **+ Add attribute filter** to open a dialog:

1. **Attribute** — pick from global fields + attributes of active aspects (grouped select)
2. **Operator** — 15 types (automatically filtered by field type):
   - `=`, `≠`, `contains`, `does not contain`, `starts with`, `ends with`
   - `>`, `<`, `≥`, `≤`, `between` (with two inputs)
   - `is empty`, `is not empty`, `is checked`, `is unchecked`
3. **Value** — adaptive by type (text, number, date, select with options, checkbox)

### Má vazbu z / Má vazbu na (linked from / linked to)

Two filters that ask about a link to a **specific entity**. You pick it with a button (the usual
*Select entity* dialog opens) and clear the filter with the ✕ next to it.

| Filter | Finds |
|---|---|
| **Má vazbu na** (linked to) | entities that link to the chosen entity — typically *everything belonging to a project* |
| **Má vazbu z** (linked from) | entities the chosen entity links to |

Links from the **Vazby** section and attributes of type *relation* count. Text mentions (wiki
links, includes) do not — the app tracks those separately as *Odkazy*.

The main reason this exists: filter everything belonging to one project and run **bulk
operations** on it (archive, export, send to the AI). The filter can be saved as a view and
works in the static viewer too.

### No tags at all, not in any project

Two tidy-up filters — they find what does not belong anywhere.

- **— nemá žádný tag —** (no tag at all) is an option in the *Nemá tag* select, right below
  "no restriction". It finds entities with not a single tag. Excluding one specific tag still
  works in the same select.
- **Projekt** is its own select with *Není v žádném projektu* (not in any project) and
  *Je v nějakém projektu* (in some project). It counts the **"is part of"** link to an entity
  with the *Project* aspect — the same reasoning the project dashboard uses. A "related to"
  link to a project is not enough.

Filters combine with **AND** logic.

All active filters are shown even when the section is collapsed — in the "Filters" header and right next to the result count (e.g. *Nalezeno 12 entit. Filtr: Projekt: Web · Tag: klient*).

**Saved views** keep the complete filter — aspect, tags (including "doesn't have tag"), task status, priority, deadline and advanced attribute filters. The filter survives toggling selection mode. Tag comparison is case-insensitive.

Above the results there is a **Search text** field that filters them as you type — the same as in the All view and with the same reach (title, body, attributes, tags). It does not change the view's saved filter, it only narrows it temporarily; the text is remembered for the session, so it is still there when you come back to the view.

Next to it is a **Show** select with 100, 300, 500, 1000, 2000 and *all*; the default is **100**. The same select is in the **All** view too (next to the Search text field), so plain filtering behaves the same way. It is a plain cap on the number of rendered rows, not pagination — the rest appears when you raise the limit. The count above the table always reports how many entities were found in total, and when truncated, how many are rendered. Sorting and filtering are computed over the whole result and only then truncated, so sorting descending really does show the first 100 — and above all, the page never renders more rows than the chosen number. The choice is remembered for the session (for the All view as well); the filter Reset button does not change it.

Note: bulk selection (and therefore export or chat over the selection) only works with what is rendered — at a limit of 100 you cannot tick an entity that was not shown.

## ⌘ Command palette

One place to run anything — views, actions on the open entity, tools, settings toggles, and
jumping to a specific entity or tag. The point is that you don't have to remember shortcuts
or know which menu something lives in: you just start typing.

**Opening:** `F1`, `Ctrl+Shift+P`, the **⌘ Příkazy** button in the header (`Alt+Shift+K`),
or *Paleta příkazů…* in the View and Help menus. Help moved to `Shift+F1` (the `?` key still works).

> Firefox claims `Ctrl+Shift+P` for private windows. That is why the palette is also on `F1`
> and on a button — one of the routes always gets through.

**Controls:** `↑` `↓` to move, `PageUp`/`PageDown` by eight, `Home`/`End` to the ends,
`Enter` runs, `Esc` closes. The mouse just clicks. On close, focus returns to wherever you
opened the palette from.

**An empty palette** offers the most recently used commands, context actions (actions on the
entity when one is open, actions on the list when you are in one), the main views, the
**most used tags**, and the **last 100 changed entities**.

**Typing** searches commands, entities and tags at once. Diacritics and case do not matter —
`ukoly` finds *Úkoly*. Several words behave as AND (`zah ukol` finds *Úkoly na zahradě*).
A leading character narrows the search:

| Prefix | Searches only |
|---|---|
| `>` | commands (without a prefix only the essential ones are listed; `>` shows the full catalogue) |
| `@` | entities |
| `#` | tags (`#` alone lists them all) |

**What is in the palette:**

- **Přejít (Go to)** — every view: Dashboard, Inbox, All, Tasks, Calendar, Tags, Reminders,
  Flags, Time tracking, Topics, Saved views, Templates, Links, Comments, Find and replace,
  Related, Trash, Data, Settings, Back — plus **Last 100 changed**.
- **Pohledy (Views)** — each saved view separately.
- **Vytvořit (Create)** — new entity, from template, quick capture, quick task, scratchpad.
- **Entita (Entity)** (only when one is open) — edit, rename, content, advanced editor,
  annotation mode, section editing, link, related entity, comment, export/print, outline,
  AI over the content, timer, duplicate, Inbox, archive, delete,
  **📤 Exportovat jen tuto entitu…** (export just this entity) and **🌐 HTML prohlížeč jen
  z této entity…** (HTML viewer of just this entity) — the Export dialog with this entity preselected.
- **Seznam (List)** (in the All view and saved views) — selection mode, save filter as a view,
  number of rendered rows, sort by change time / creation time / title,
  **📤 Exportovat zobrazené entity (N)…** and **🌐 HTML prohlížeč ze zobrazených entit (N)…** —
  only the entities currently matching the filter, including all advanced filters and the quick
  search inside a saved view (all matches are exported, even those past the row limit).
- **Nástroje (Tools)** — aspect diagnostics, orphan attributes, migrations, static viewer.
- **Data a GitHub/GitLab** — **📤 Export dat…** (export data) and **📥 Import dat…** (import data) open the dialog directly, without going through the Data screen (the empty palette offers them too); plus the Data screen, save, load, merge, autosave.
- **Nastavení (Settings)** — theme, navigation style, open settings.
- **Nápověda (Help)** — keyboard shortcuts.
- **Tags** — jump to the entities of a tag: opens the **All** view filtered by it and clears the
  other filters. Each tag shows how many entities it has; with no query the most used ones are
  offered, with the `#` prefix all of them. Archived entities are not counted.
- **Entities** — jump to a specific entity (opens its detail).

The offering is **context-aware**: whatever does not currently apply is not shown. Entity
actions only in a detail, list actions only in a list, GitHub only when configured, AI only
when the key is filled in.

At most 50 items are rendered, with a note below saying how many more results there are —
over a database of thousands of entities, typing in the palette would otherwise stutter.

### 🕒 Last 100 changed

Its own command (and an item in the View menu): opens the **All** view with no filters, sorted
by last change descending and capped at **100 rows**. It is a shortcut to "what was I just
doing"; you can search and filter in it as usual.

## ⏰ Task deadline

In the **Tasks** view every task has an **⏰ Termín** (Deadline) button. It opens the same dialog
as rescheduling in Reminders — including the field for typing the date in words. A task that
already has a deadline also gets **Vymazat termín** (Clear deadline); a task without one does
not. After saving, the list is re-rendered (it is sorted by deadline, so the task may move) and
focus returns to the button on the same task.

## 🔔 Reminders

### Reminders straight from the entity detail

The action bar of every entity detail has a **🔔 Připomenutí** (Reminder) button. It opens
the same date dialog (including the **date in words** field), so a reminder can be set
without going to the Reminders view.

When a reminder is already set:

- the button shows **its date** (`🔔 24. 12. 2026`) and clicking it changes the reminder —
  the dialog comes pre-filled,
- a **🔕 Zrušit připomenutí** (Clear reminder) button appears next to it and removes the
  reminder straight away, without opening the dialog,
- it can also be cleared from the dialog with *Vymazat termín*.

The same action is in the command palette.

A view of every entity with the **Reminder (date)** attribute filled in, sorted by date. Each
row shows the entity, the date, a status (*overdue* / *today* / *future*) and actions.

The date is only printed in the table. To change it use **📅 Přeplánovat** (Reschedule), which
opens a dialog with a date picker — confirm with *Změnit* or Enter; `Esc` and *Zrušit* change
nothing. **Odstranit** (Remove) clears the reminder on that entity (the entity itself stays).

The dialog offers two ways in. At the top is **Termín slovy** (date in words), where you type
naturally — `zítra`, `pondělí`, `za 3 dny`, `za 2 týdny`, `15.6.`, `2026-07-01`. As you type it
is evaluated, fills the date field below it and shows a preview (`→ 15. 6. 2026`), so you can
see how it was understood; input it cannot parse is reported and nothing is saved. Below is the
ordinary **Nebo datum z kalendáře** (or a date from the calendar) field.

It is the same parser the Calendar's reschedule uses, so both understand the same wording.

After either action the list is re-rendered and focus returns to the button on the same entity,
so you can carry on with the keyboard. A rescheduled row moves according to its new date.

## Keyboard shortcuts

### Global (anywhere except editing fields)

| Key | Action |
|---|---|
| `q` / `Alt+Shift+Q` | Quick capture to Inbox |
| `t` / `Alt+Shift+T` | Quick task |
| `n` | New empty entity |
| `Shift+N` | New from template |
| `Alt+Shift+D` | Dashboard |
| `Alt+Shift+H` | Search in header |
| `Alt+Shift+V` | Scratchpad |
| `Alt+Shift+S` | Save to GitHub |
| `/` | Jump to search field |
| `F1` / `Ctrl+Shift+P` / `Alt+Shift+K` | **Command palette** (works in editing fields too) |
| `Shift+F1` / `?` | Help |
| `F10` | Main menu (in classic menu mode) — then arrows, Enter opens, Esc closes |
| `p` / `Alt+Shift+P` | Jump to first open panel |
| `Esc` | Close dialog / leave edit / back |

### In entity detail

| Key | Action |
|---|---|
| `e` | Toggle edit ↔ read |
| `Shift+E` | Toggle the advanced editor ↔ read (only on entities that have it enabled) |
| `u` | In edit mode: save and return to read |
| `r` | Add a link to an existing entity |
| `Shift+R` | Create a new related entity (you can check the source entity's projects right away) |
| `c` | Add a comment |
| `d` | (read, if it has headings) Toggle section-edit mode; each panel remembers it, so it stays on when you switch back |
| `a` | (read) Toggle annotation mode |
| `o` | Open the single filled **URL** attribute (same as clicking the link) |
| `x` / `Alt+Shift+X` | (read) Open Export / print |
| `Alt+Shift+G` | (read) Send the entity body to the artificial intelligence (only with a key set) |
| `z` | (entity with "Time tracking" aspect) Start/stop timer |
| `Shift+Z` | Add "Time tracking" aspect (if missing) and start the timer right away |
| `Esc` | Back to read mode (saves quick annotations and changes) |


In the entity table (the **Vše** view and saved views) there is an **↗** button **right
after the name** — next to the badges with the markdown-task and comment counts — which
opens the entity in a **new panel**. It is in the ⋮ menu at the end of the row too, but
this is one click.

### Navigation

| Key | Action |
|---|---|
| Arrows ↑↓ in quick search results | Step through results |
| Arrows ↑↓ in entity table | Move between rows |
| `e` on a table row | Edit entity directly |
| `o` on a table row | Open in a new panel (the **↗** button right after the name does the same) |
| `l` on a table row | Quick-edit tags |
| `r` on a table row | Edit reminder date |
| `a` on a table row | Edit aspects |
| `Enter` on a table row | Open entity |
| Arrows ↑↓ in search results | Step through results |

## Links between entities

The **Vybrat entitu** (Select entity) dialog — used for link targets, for inserting a wiki link
with `Ctrl+Shift+K`, and for includes and status chips — searches the entity's **title, tags,
type (aspect) and the label shown after the title** at once: the **organization for a person**
and the **status for a task**. The rule is simple: *whatever is visible in the row can be
searched for*. So typing `xy` also finds everyone who works at Firma XY, and `hotovo` finds
completed tasks.

Every list item **starts with the entity's title**. The selection marker (`○` / `●`, or `☐` / `☑`
in multi-select) is visual only and screen readers do not read it, so first-letter navigation
works in the list. Selection state is carried by `aria-selected`, and arrow-key highlighting by
`aria-activedescendant` — so moving through the list does not announce "selected".
 For the type it matches both the label and the aspect key, so "Činnost"
finds not only entities with that word in the title but every entity of that type. Case and
**diacritics** do not matter — `cinnost` finds the same as `Činnost`. Several words behave as AND.

Links are typed references between entities. Defined types:

| Type | Inverse label |
|---|---|
| `partOf` | contains |
| `blocks` | is blocked by |
| `relatedTo` | relates to |
| `references` | is referenced by |
| `mentions` | is mentioned in |
| `dependsOn` | is dependency for |
| `dueTo` | is reason for |
| `answeredBy` | is answer to |
| `attendedBy` | was attendee of |

**Links show in both directions**: on the entity you see your outgoing links in Links section and incoming in Inverse Links.

**Unified entity picker**: when adding a link (and elsewhere where an entity is selected — meeting attendees and tasks, etc.) a single shared dialog is used, with search and an **aspect filter**. For people, the organization they work at is shown in parentheses; for tasks, their status — to make selection easier. **The search covers what is in the parentheses too**: `xy` finds people from Firma XY, `hotovo` finds completed tasks. The organization comes from the person's `worksAt` link, so someone without it cannot be found by their employer.

## Adding a new entity straight into projects

When you create a new entity **from an existing one** — via a wiki link to a non-existent entity, via `Shift+R` (new related entity), or via "📤 To new entity…" from selected text — you're offered the **source entity's projects** as pre-checked boxes. Whichever you leave checked, the new entity immediately gets a `partOf` link into those projects. If the source entity isn't in any project, the boxes don't appear.

## Detecting entity names in text

When you write the name of an existing entity in text without turning it into a wiki
link, the app offers to replace it with one. It asks about one match at a time, with
**Yes, replace** / **Skip** (just now) / **Ignore** (permanently).

**When it runs:**

| Action | Runs |
|---|---|
| **Done (save and back)** in editing | ✓ |
| **Escape** in editing | ✓ |
| the **U** key in editing (outside an edit field) | ✓ |
| saving a **comment** | ✓ (that comment only) |
| saving a **section** | ✓ |
| switching to another view, "Save version" | no — neither ends the editing |

**What is scanned:** the entity body, *textarea* fields from its aspects, and
comments. Single-line text, URL, e-mail and custom attributes are not — Markdown does
not work in them anyway, so a wiki link there would be useless.

**The exact name is matched.** Czech declines nouns, so "mluvil jsem s *Janem
Škaroupkou*" is not found while "mluvil jsem s *Jan Škaroupka*" is.

**Nothing is offered inside markup** — a name in a wiki link `[[…]]`, a status chip
`{{status:…}}`, an include `{{include:…}}`, a database `{{database:…}}` (including its
parameters), a placeholder `((…))`, an inline choice `(!…!)`, code (`` `…` `` and ```
or ~~~ blocks), a Markdown link `[text](address)`, a URL or an HTML tag. The link is
inserted exactly where the dialog showed, not at the first occurrence of the name.

**Permanently ignored names** are stored in the browser under the
`pim_detect_ignored_v1` key (they are not part of the database). If you hit
**Ignore** by mistake, clear it from the browser console:
`localStorage.removeItem('pim_detect_ignored_v1')`.

## Database directives `{{database:…}}` and `{{databasetext:…}}`

For an entity with the **Database** aspect, its records can be inserted into the text of another (or the same) entity:

- `{{database:Name}}` — inserts records as a **Markdown table**
- `{{databasetext:Name?format=…}}` — inserts records as **text** using a custom template (`format` with `<<Column>>` placeholders)

After the name you can add parameters separated by `&`: `columns` (column selection), `filter` (conditions), `sort` (sorting).

**Filter** supports the operators `=`, `*` (contains), `!=`, `<`, `>`, `<=`, `>=`, and an empty value (not filled). Multiple comma-separated conditions combine with **AND**.

**OR list via `|`**: for `=`, `*`, and `!=` you can give several values separated by a pipe — `filter=Code=A|B|C` means "Code is A **or** B **or** C". It also works on **computed (composed) fields**. (Note: `Code=A, Code=B` is AND and returns nothing, since a cell can't hold two values at once — use `|` for "one of these values".)

## URL attributes — copy buttons

In an entity's detail the **`o`** key opens the single filled URL attribute — exactly as if
you clicked its link (new window, `noopener`). If the entity has no such attribute or has
several, nothing opens and the app just says why; it deliberately does not guess between
several addresses. Only URL attributes count, not links in the body.

For every URL attribute (e.g. `url` on a Bookmark), in read mode there are two buttons next to the URL itself:
- **📋 URL** — copies the raw URL
- **📋 Markdown** — copies the format `[Entity title](URL)` usable in markdown

Brackets in the title are properly escaped in the markdown link.

## Calendar

The calendar was redesigned into clear sections:

- **Statistics** at the top: total / today / overdue
- **📌 Today and next 7 days** — expanded details
- **⏪ Last 3 days** — expanded details
- **🔮 Next months** — collapsed by month, click to expand individual days
- **🗄 Past** — collapsed by month, newer first

Icons by item type: ⏰ deadline, ▶ start, ⏹ end, 🎯 target, 🔍 review, 🎂 birthday, 📌 decided.

## Project dashboard

For an entity with the **Project** aspect, a dashboard is automatically generated with sections:
- 🎯 Goals (with manual progress bar and relative date)
- ✓ Tasks (with quick checkbox)
- 📅 Meetings
- 📄 Documents
- 📚 References
- etc.

Below each section is a quick-add action for a new project child.

When the project is part of a portfolio (directly or through a parent project), the path
*🗂️ Portfolio › parent project › project* with links is shown above the dashboard — see the Portfolio chapter.

### Task kanban

Project tasks sit above the sections in four columns — *To do*, *In progress*, *Waiting*, *Done*.
Above the columns is a **Skrýt prázdné sloupce** (Hide empty columns) checkbox, on by default:
a column with nothing in it is not rendered. The number in brackets after the label shows how
many columns are currently hidden. Unticking it shows all four; the choice is remembered in settings.

An empty column is also no longer a tall grey block — the grid no longer stretches columns to
the height of the tallest one, so when shown it is just a strip with its heading.

In the **static viewer**, empty columns are always omitted; there would be nowhere to put a
toggle in a single generated file.

## 🗂️ Portfolio

A **portfolio** groups related projects — one client, one area (Home, Workshop), one
programme. Unlike a parent project it doesn't end and has no tasks of its own: it gives the
projects an order and shows how they are doing.

A portfolio is an entity with the **Portfolio** aspect. Things go into a portfolio through
an ordinary **"part of"** link — projects, goals and supporting material (documents,
notes…) alike. A project can be in several portfolios at once. A subproject belongs to the
portfolio on its own (also across several levels) and shows up there like any other
project — with its own card, in the summary, on the timeline and in the review. It doesn't
need its own link.

### Attributes

| Attribute | Purpose |
|---|---|
| Mission | one or two sentences on why the portfolio exists |
| Kind | Client, Area, Programme, Idea backlog, Other |
| Owner | link to a person |
| Status | Active, Paused, Closed |
| From, To | period; empty *To* = ongoing |
| Review rhythm, Next review, Last review | how often and when to go through the portfolio |
| Budget | compared with the sum of the projects' budgets |

Projects gained three things for portfolios: the **Planned** status, a **Start** date (for
the timeline) and a **Budget**.

### Portfolio detail

- Mission, owner, status and period are in the attributes at the top; the portfolio adds the
  **next review** relative to today (highlighted when overdue).
- **Summary** — how many projects are running, planned, paused and done, open tasks,
  overdue tasks and the nearest deadline; below it the projects' total budget against the
  portfolio budget.
- **Needs attention** — a project without a next step (no open task), a project idle for
  21 days or more, a project or tasks past the deadline, a goal no project contributes to,
  and an overdue review.
- **Project cards** grouped as *Running / Planned / Paused*. Each card shows status, the
  parent project for a subproject, the number of subprojects, progress (the project's **own**
  done tasks — subprojects' tasks count on their own cards, never twice), deadline, the
  **next step** (the project's own open task with the nearest deadline, or one from a
  subproject when it has none), last activity (subprojects included) and budget. The ↑ ↓ buttons order projects by priority; the order is saved in the
  portfolio.
- **Goals** — goals in the portfolio and the projects contributing to them. A project
  contributes to a goal when **any link** connects them (in either direction). A goal's
  progress is the one entered by hand, otherwise the average of the contributing projects.
- **Timeline** — projects with a deadline as bars from start (or creation) to deadline;
  the vertical line is today, late projects are red, finished ones green.
- **Across projects** — nearest tasks, upcoming events, people and organisations (in how
  many projects they appear) and recently changed items from all running projects.
- **Supporting material** — documents, notes and other entities placed directly in the
  portfolio.
- **Review history** and **Finished projects** — collapsed at the end.

At the top of the detail you can create a **new project, goal, document or note** in the
portfolio (several lines = several items) and **add an existing project** from a list.

### Portfolio review

The **🔍 Review portfolio…** button (also in the palette) walks through the running
projects one by one: for each you choose *no change / Active / Planned / Pause / Finish*
and add a note. The review is saved as a **note in the portfolio tagged
`revize-portfolia`** (see Review history), changed statuses are written to the projects and
the next review date moves on according to the rhythm.

### Where else portfolios show up

- **Project detail** shows the path *🗂️ Portfolio › Parent project › Project* at the top.
- **🗂️ Portfolios overview** — a tab in the navigation (once a portfolio exists), in the
  View menu and in the palette. Tiles with the mission, number of projects, review and how
  many things need attention; a **+ New portfolio** button.
- **Command palette** — *🗂️ Portfolio: …* for each portfolio and *+ New portfolio*.
- **Quick task** — projects in the picker are grouped by portfolio.
- **📁 Entity projects** — each project shows which portfolio it belongs to.
- **Static viewer** shows the portfolio detail and the path in projects, without editing.

## Print / Export / Copy

The **📋 Copy source** and **✨ Copy formatted** buttons (below the entity body), as well as export and print, render the `{{include:…}}`, `{{database:…}}`, `{{status:…}}` directives, placeholders and counters — so the clipboard/export never gets a raw directive, but its result. **Inline annotations `(>text)` never reach export, print, or copy** (they stay only in the source and in includes). Copying to the clipboard and downloading files also work in environments without a secure context (there's a reliable fallback path).

From the entity detail, the **🖨 Export / print…** button opens a dialog with checkboxes for each section and a format choice:

- **MD** — markdown (with expansion of include as well as `{{database:…}}` to a table and `{{status:…}}` to a text summary, placeholder and counter `((#))` evaluation, inline-select simplification to `(!c!)`)
- **HTML** — for printing directly from the browser (Ctrl+P)
- **DOCX** — for Word, Outlook, email clients
- **PDF** — via system print

The **Meeting tasks** section renders into MD/HTML/DOCX/PDF, but **not** into include (so a meeting embedded in another entity doesn't drag its whole task table along).

For entities with the **Project** aspect, the dialog also offers a **Tasks by category** option — the project's tasks are added to the export (MD/HTML/DOCX) grouped into kanban categories (To do, In progress, Waiting, Done) as headings with a task list. Handy as a project status report.

### Link to a specific entity

In the entity detail there is a **🔗 Copy link** button that copies a link pointing directly to this entity to the clipboard (it carries both the database and the specific entity via the `?id=…&e=…` parameters). Opening the link loads the database from GitHub or GitLab (wherever it lives) and jumps straight to that entity. The address bar also keeps this link up to date as you open entities, so it can be copied straight from there.

## Archived items in the detail view

Archiving exists so that finished and outdated things disappear from everyday work while staying findable. In the entity detail, archived items are therefore **not shown in the regular sections**:

- **Links** show only outgoing and incoming links to active entities,
- the **project dashboard** (including the task kanban, goals, people and organizations) contains only active child entities,
- **Meeting tasks** and **Meeting attendees** show only active items.

Everything archived is collected instead into a single collapsed **🗄 Archive** section at the very bottom of the detail (above the technical Meta section). The count is in brackets; the section is split into **archived outgoing links** and **archived incoming links**, so you can see how each item relates to the entity — an archived project task shows as "is part of", an archived meeting attendee as "attends", and so on.

You can archive and restore from here as anywhere else, and the remove-link button (×) works in the Archive section too.

## Bulk operations

In lists, the `x` key turns on **bulk-selection mode** — checkboxes appear next to the entities and a toolbar shows up with actions: add aspect, add/remove tag, add link, change attribute, archive, delete, 💬 chat with selected and **📤 Export**.

**📤 Export** opens the usual export dialog with the **selection pre-filled** — exactly the entities you ticked. The format (a JSON package for transfer between bases, or Excel) and the other options are still yours to choose, you just skip picking the entities by hand. The **Include linked entities** option works as usual.

Inside the dialog the selection is kept independently of the list, so it survives filtering and the fact that the list is capped at two hundred items; a counter below shows how many are selected and **Clear selection** empties it.

## Artificial intelligence

An optional feature: it lets you send text to a language model with your own instruction. You enter the key in **Settings → Artificial intelligence** and it is stored only in your browser (`localStorage`, key `pim_ai_key`). Until a key is set, none of the buttons appear.

**Three ways to send text:**

- **Selected text** — while editing content, select text and press `Ctrl+Shift+G`, or use the **✨ Artificial intelligence…** button in the toolbar above the selection.
- **The whole entity body** — the **✨ Artificial intelligence…** button below the entity body. It sends the rendered content: `{{include:…}}` expanded, placeholders and counters evaluated, annotations removed — exactly the text that goes into an export and to GitHub via `ghpath`.
- **A selected export** — the **✨ Artificial intelligence…** button in the **🖨 Export / print** dialog. You tick what the output should contain and exactly that Markdown is sent — the same one that would otherwise be copied or downloaded. This way attributes, links, comments or meeting tasks can be processed too, not just the body.

**The dialog** has a field for your instruction, a collapsible **What will be sent** preview, and after sending the answer — shown **rendered as Markdown**. The **✏ Edit** button switches to a text area and the same button switches back to the preview. Then you choose:

- **📋 Copy** — to the clipboard,
- **📤 As a new entity** — creates a new entity, the title is derived from the first line of the answer,
- **↻ Continue with the answer** — takes the answer (including your own edits) as the new input and waits for another instruction. You can refine text in several passes; replacing the selection stays available and still points at the same range.
- **⤵ Append to the content** — adds the answer after the existing text. If you started from a field being edited, it is appended to the end of that field (so an editing save can't overwrite it); elsewhere straight to the end of the entity body, and saved.
- **↩ Replace the selected text** — only for the selection variant; the field is rewritten only by this button, nothing changes on its own.

You can also send with `Ctrl+Enter` from the instruction field.

**What is never sent:** entities with the **Secured** aspect (not even unlocked ones) and `~~~private` blocks, which are cut out of the input — the dialog then reports how many. Before every send you can check in the preview exactly what is going out.

### Attribute suggestions

When the dialog is opened over an entity, it contains an **Entity attributes** disclosure with two columns of checkboxes:

- **Send** — the attribute's value is attached to the text as context. Only available for fields that have a value. Send only what is needed: every extra attribute makes the request longer (and pricier).
- **Suggest** — the artificial intelligence proposes a value for this attribute.

Nothing is pre-ticked — with a ten-field aspect the model would otherwise be asked about every empty one. You always choose yourself.

The **✨ Suggest attributes** button returns a table of *attribute – current value – suggestion* instead of the usual answer. A suggestion can be rewritten and ticked; only **Write selected** saves it into the entity. An empty suggestion cannot be written and nothing is overwritten on its own. You can add your own instruction in the prompt field ("summary in three sentences at most", "keep it formal").

A typical flow: select a paragraph in the body, attach for example Status and Deadline as context on the left, tick Subject, Summary and Author's notes on the right — and have them proposed.

Fields from all of the entity's aspects, global fields and the entity's own custom fields are offered, so it works for aspects you create yourself too. Computed fields (they have their own formula), hidden and technical fields and links to other entities are left out. For choice fields the service is given the list of allowed values, so it cannot return nonsense.

### Chat over selected entities

In any list, turn on bulk-selection mode (the `x` key), tick the entities and click **💬 Chat with selected**.

A conversation view opens. The content of the selected entities is attached as **background material to the first question** — later turns don't send it again and continue from the conversation history. The answer is **printed as it arrives** from the service, so you don't wait for the whole text.

- The background entities are listed at the top as links and can be removed one by one with the ✕; the **What will be sent as background** disclosure shows the exact text.
- **New conversation** discards the messages and keeps the background.
- **💾 Save as entity** opens a dialog: you enter a **title** (pre-filled from the first question) and tick the **projects** the conversation should belong to — the ones the background entities belong to are offered. An entity is created with a Markdown transcript of the conversation, `mentions` links to the background entities and `partOf` links to the ticked projects. Without that the conversation is **not stored anywhere** — it lives only until you close the page, so the database doesn't grow.

A saved conversation can be **picked as background material for another chat**. Its content (the transcript) is then attached to the first question of the new chat, so the model knows what you discussed. It is not a continuation of the same conversation, though: it is a new chat into which the transcript enters as background, and **the content of the original source entities is not sent with it** — tick them again if you want those too.

Secured entities never make it into the background material (the app says so when the chat opens) and `~~~private` blocks are cut out of the content.

The model has a default; the **Model** field in settings can override it when needed. The **Verify connection** button tests the setup. The feature lives in the application only — the generated offline viewer does not contain it, and the key never reaches an export, the GitHub sync or the static viewer.

## Data sync with GitHub or GitLab

In Settings → **Repository sync**, choose the service — **GitHub** or **GitLab** (gitlab.com as well as a self-hosted server) — and the target repository. The **☁ Sync** button (`Alt+Shift+S`) saves the current state (JSON) as a commit. Everything else works the same on both services: autosave, merging with other people's work (`Alt+Shift+M`), the guard against overwriting data that was never loaded, attachments, hard reload, the `?id=` link and the entity link.

- **GitHub:** Personal Access Token (fine-grained, “Contents – read & write”), owner, repository, branch, file path.
- **GitLab:** server (`gitlab.com`, `git.company.com`, `http://…` for an unencrypted server), **group** (may contain subgroups, e.g. `company/team`), **project**, branch (empty = the project's default branch) and path. The token (Personal Access Token with the `api` scope, at least Developer role) belongs **to a specific server** — every GitLab server has its own.

The **Fill in from a file address** field parses an address copied from the browser (`https://github.com/…/blob/main/pim.json` as well as `https://gitlab.com/…/-/blob/main/pim.json`) and fills in everything else.

The **GitLab tokens** section holds tokens for every server you work with (including the `glpath`/`glpngpath` attributes, which may point somewhere other than the database). Tokens are stored in the browser only (localStorage), never in the data, an export or the address. A hard reload keeps them.

A **`?id=` link** to a database on GitLab contains `server/group/project/-/path/file.json`. When the browser has no token for that server (or a wrong one), PIM offers a dialog to enter it — just like for a private GitHub repository.

A self-hosted GitLab server must allow browser access (CORS) from the address PIM is opened from; otherwise PIM reports “the server is unreachable (network or CORS)”.

There's also a **static viewer** — generates a standalone HTML file with your entities in read-only mode, suitable for sharing.

### Saving individual files to a repository — `ghpath`, `ghpngpath`, `glpath`, `glpngpath`

Besides syncing the whole database, PIM can save **a specific file to a specific location** in any repository on GitHub or GitLab. Custom entity attributes do this — two for GitHub, two for GitLab:

| Attribute | What it saves | Where the button is |
|---|---|---|
| `ghpath` | the expanded entity body (directives, placeholders and counters are evaluated just like in export) | **☁ Save to GitHub** below the entity body |
| `ghpngpath` | the rendered **diagram PNG** (entities with the Diagram aspect only) | **☁ Save PNG to GitHub** in the diagram toolbar |

The value is a path of the form `owner/repo/path/file.ext` — the first two segments are the owner and the repository, the rest is the path within it. For example `egdilna/uilab/website.md` or `egdilna/uilab/img/architecture.png`.

Files are written to the `main` branch and an **existing file is overwritten** (PIM looks up its SHA itself); if the file does not exist yet, it is created. The same GitHub token as for sync is used.

On **GitLab** the attributes are `glpath` (entity body, **☁ Save to GitLab** button) and `glpngpath` (diagram PNG, **☁ Save PNG to GitLab**). The value has the form:

```
[server/]group/…/project/-/path/file.ext
```

- `/-/` separates the project from the path (as in GitLab web addresses) — the group may have any number of subgroups.
- The server can be omitted, meaning `gitlab.com`: `egdilna/web/-/content/page.md`.
- A file address from the browser can be pasted as is, e.g. `https://git.company.com/team/docs/-/blob/dev/guide.md` — the branch is taken from it. Otherwise the project's default branch is used.

The token is picked by server from the **GitLab tokens** section, and **it does not matter where the database itself lives** — the database can be on GitHub while the entity body is saved to GitLab (even to a different server than the database). An existing file is overwritten, a missing one is created.

**Export to a repository — `ghexportpath`, `glexportpath`.** The path has the same form as `ghpath` / `glpath`, but what is saved there is not the bare body but the **entity export in Markdown** — exactly the file **📥 Download MD** would produce, including what you ticked in the dialog (attributes, links, comments…) and with wiki links turned into a bold name. The **🖨 Export / print** dialog then shows **☁ Save MD to GitHub** or **☁ Save MD to GitLab** (both for an entity with both attributes). An existing file is overwritten, a missing one is created.

The attributes are independent: an entity can have any of them or all at once — each button saves a different file to a different location.

### Entity text in a file — `sourcemd`, `sourceread`

An entity's text (body) does not have to be stored in the database. Add one of these attributes to the entity:

| Attribute | What it does |
|---|---|
| `sourcemd` | The entity text is **stored in a Markdown file** on GitHub or GitLab instead of the database. You edit it in PIM as usual (editor, revisions, spell checker, AI), and the file can be edited elsewhere too, e.g. in VS Code. |
| `sourceread` | The entity text is **only loaded** from any Markdown file — GitHub, GitLab or any public address. It is read-only. |

**The value** is the file's address. PIM works out the provider and the token from it:

- GitHub: the short form `owner/repo/path/file.md` (the repository's default branch) or the file's browser address, e.g. `https://github.com/egdilna/nastroje/blob/main/pim/README.md` (the branch is taken from it). `raw.githubusercontent.com` works too.
- GitLab: the same form as `glpath` — anything with `/-/`, e.g. `https://git.company.com/team/docs/-/blob/main/guide.md`. The token is taken per server from GitLab tokens.
- `sourceread` only: any other `https://…` address is fetched as a public file without a token.

**How `sourcemd` behaves:**

- **Moving text into a file.** Fill in `sourcemd` on an entity that already has text and save. On the next save to GitHub / GitLab the file is created with the entity text and the text leaves the database. From then on it comes from the file.
- **Attaching an existing file.** If the entity text is empty (or the same as the file), it takes over the file content. If the text differs, nothing is overwritten and the entity detail reports a **conflict** with the choice **Take text from file** or **Overwrite file with entity text**.
- **Saving.** Changed text is committed to the file together with the automatic database save. The file receives exactly what is in the editor, including `{{include:…}}`, statuses and other PIM commands — they are evaluated only when displayed, as before.
- **File changed elsewhere.** If the file was changed elsewhere and you have not changed the text in PIM, PIM takes the new version (checked when the detail opens, at most once a minute). If both changed, nothing is overwritten, a conflict is reported and your text stays in the database until you choose.
- **Moving text back to the database.** Delete the `sourcemd` attribute and save. The text is saved back to the database; the file in the repository stays as it is.

**How `sourceread` behaves:** the text is loaded when the database loads and when the detail opens (at most once a minute). In edit mode the text field is read-only and tasks in it cannot be ticked. The text is not saved to the database. If an entity has both `sourcemd` and `sourceread`, `sourcemd` wins.

**Data safety.** Text is left out of the database **only when it is certain to be in the file**. If the file cannot be read or written (missing token, network, file does not exist), the text stays in the database as before and the entity detail says what happened above the content, with a **↻ Load again** button. Such an entity always shows a line with a link to the file above its content.

Some limits:

- The attributes do not apply to encrypted entities (Secured aspect).
- Some websites do not let a browser fetch their files from another page (CORS). GitHub, GitLab and most static sites allow it; elsewhere loading fails and the detail reports it.
- A self-hosted GitLab server must allow browser access, as with `glpath`.
- Exports, the offline viewer and packages contain the entity text normally, because they work with what is loaded in the app.

### Wiki links in exports: bold title, aspects in italics

Output you send to someone else contains **no internal links**: no wiki link
`[[Entity]]`, no link by id, no link from a status chip. In Markdown it would be
meaningless syntax, and in Word or an email a dead link to `#` that the recipient has to
clear out by hand.

Instead of the link you get the **entity title in bold** followed by its **aspects in
parentheses in italics**, separated by commas — the same thing the link shows on screen:

| In the entity | In the output |
|---|---|
| `[[Target entity]]` | **Target entity** (*Project, Task*) |
| `[[Target entity\|other label]]` | **other label** (*Project, Task*) |
| `[[id:abc-123]]` | **that entity's title** (*its aspects*) |
| a link to an entity with no aspects | **Title** (no parentheses — nothing to put there) |
| a link to an entity that does not exist | **Title** (no parentheses) |
| `{{status:Entity}}` | the whole chip as text, with type and status |
| `#42` | `#42` (it is text, not a link) |

It is the same in **every format**: Kopírovat MD, Stáhnout MD, Kopírovat formátované, the
formatted body copy, Tisk/PDF and the **Word export (DOCX)** — which used to render links
as plain italics and had no aspects at all.

One exception in the formatting: in **comments on the print path** the parentheses are set
without bold and italics (`Target entity (Project, Task)`), because the text is only
printed there and the markers would stay visible.

What does **not** change: external links (`http`) and footnote links — those work for the
recipient. `[[…]]` inside a code block is kept, because it is an example. And **"Kopírovat
zdroj těla" keeps the links** — that one is for pasting back into PIM.

### Two people on one file

PIM expects several people to work on the same file. **The whole file is not
overwritten** — a save also sends GitHub the version you started from. If someone else
saved in the meantime, GitHub rejects the write and PIM **merges** it: it downloads their
version, compares it with yours and with the original, and saves the result.

Merging happens field by field, so two people really only meet where they touched the
same thing:

| Situation | Result |
|---|---|
| each a different entity | both are kept |
| each a different attribute of the same entity | both are kept |
| each a different link on the same entity | both are kept — a link is identified by the *relation type + target* pair |
| each a different comment, tag, aspect, annotation, attachment | both are kept |
| each a different row of the same database | both are kept |
| both added an entity | both are kept |
| the other deleted, you did not touch it | the deletion stands |
| the other deleted, you edited | the entity **is kept** and you are told |
| **both changed the same field differently** | the one who saves wins — and it is reported |

A clash and a revived entity are reported in a **banner that does not disappear on its
own**, listing which entities and fields are affected. The other value is not lost — it
is in the commit history on GitHub.

Two notes on entity numbers: `numericId` is handed out as highest + 1, so two people
working offline get the same number. Because `#42` is link syntax in text, **the entities
that arrived from the other person are renumbered during the merge** — your numbers stay,
so the references in your unfinished text keep working. The renumbering is reported.

Entity content (the Markdown body, any long text) is merged as a single field: if both
changed it, the one who saves wins and it is reported. **PIM cannot do simultaneous
typing into one text** — that would need a server.

#### Other people's changes arrive by themselves

PIM keeps an eye on whether a foreign commit touched the file — one cheap query, not a
download of the data. It asks **every 20 seconds** while you are working and **once every
two minutes** when things are quiet. In the background (another tab) it does not ask at
all. When someone has saved, PIM **merges it by itself and asks nothing**.

There is no reason to ask: a merge never takes away work in progress, it only adds. And
when you have nothing in progress, their version is taken over directly — no clash can
arise there.

| Situation | What happens |
|---|---|
| nothing in progress, the other saved | **their version is taken over, silently** |
| you have work in progress, the other touched something else | **merged, silently** |
| you both touched the same field | merged, your version wins — and a **banner appears** |
| the other deleted, you edited | the entity is kept — and a **banner appears** |
| you have a dialog open | it waits until you close it |
| you are editing | it merges, but the screen is not redrawn — you keep your cursor; whatever you type next is saved |
| the other person changed the body or title of the entity you have open (and you did not touch them) | their change is filled straight into the editor so your next keystroke does not overwrite it |
| the other person deleted the entity you have open | the entity stays — and **a bar is shown** |
| the window is in the background | nothing; it merges when you come back |
| there is **a different file** at that path (not one entity in common) | **no merge**, and it is written into the status line |

The rows marked *silently* really print nothing — the only trace is a short tone and the
title of the **↻ Sloučit** (Merge) button, which says when the last merge happened.
Information you cannot act on should not interrupt the work.

#### The ↻ Sloučit button

In the header next to **☁ Sync** it downloads other people's changes and joins them with
yours — **it does not save**. Shortcut **`Alt+Shift+M`** (`Alt+M` works too), the same
letter as in DKM; it is in the command palette as well. Work
in progress is kept, only what the others did in the meantime is added to it. When there
is nothing new, it says so and does nothing.

#### Autosave and collaboration

All the delays in one place:

| What | How long |
|---|---|
| from the last change to the upload (autosave) | **4 s** (configurable, min. 1) |
| check whether someone saved — while working | **20 s** |
| check whether someone saved — idle (90 s without input) | **120 s** |
| window in the background | no checks at all |
| rejected write → merge and retry | immediately, at most 3 attempts |

So in the worst case the others see your work within ~25 seconds (4 s to upload + 20 s
until their check), or within ~2 minutes if their machine is idle.

Autosave waits **4 seconds** after the last change (15 before) — that is how long the
others do not see your work. **If you change something while an upload is already running**
(which can take tens of seconds on a large base), that change goes out in the next write
right after it finishes — it ends up in the file even though it did not make it into the
snapshot being sent. The interval can be changed in Settings. **Autosave does not
run while a detail is being edited**: the upload happens only after the editing ends, so
half-written text never reaches the file. Autosave resolves a conflict on its own and
does not switch itself off.

### Overwrite protection

Until the data in a window has actually been loaded from GitHub, the application
**uploads nothing** — not even attachments. Without that safeguard a single failed
load (leaving the window empty) was enough for autosave to overwrite the whole
file with that emptiness.

What happens:

- **Autosave** stops and writes the reason into the status line: *"There is a file
  on GitHub that was never loaded in this window."* **Load from GitHub** (File
  menu) resolves it.
- **A manual upload** asks whether to really overwrite the file's contents with
  the data from this window. Confirm and it uploads — that is the path to take
  after, say, importing a JSON from disk.
- When the file **does not exist** on GitHub yet, there is nothing to lose and the
  first upload goes through without asking.

### A standalone entity window, and several windows at once

The **Standalone window** button (🪟) in an entity's detail opens the same entity
in a new window without navigation, usable side by side with the main window. It
is a full second instance of the application — the entity can be edited there too.

**The data comes from the window that opened it, not from the network.** The new
window asks the original one for a copy of the database held in memory, so opening
it downloads nothing and works offline. GitHub is used only when the original
window is unavailable — typically when you copy the standalone window's link and
open it elsewhere or later. Decrypted contents of secured entities are not handed
over: the new window asks for the password itself.

**The two windows then stay in step.** After a change in one window the other
picks the data up on its own within about two seconds and says so in the status
line. A window that is in the middle of editing (detail in edit mode, or an open
section editor) never overwrites work in progress — it shows a bar with a **Take
over data** button instead, so you decide.

Two limits worth knowing:

- Synchronization does **not merge** concurrent changes. If both windows change
  something within the same second, the later change wins.
- Windows only talk to each other inside one browser and over the **same project**
  (the same `?id=` parameter). Two different databases never get mixed.

## FAQ

**Where is my data?** Permanently, only in the file on GitHub. In the browser it
lives in the window's memory; `localStorage` keeps the settings (including the
GitHub configuration), the token and the scratchpad — not the data. That is why
closing a window without saving to GitHub loses the changes.

**Can I have multiple separate databases?** Yes, via the URL parameter `?id=NAME`. Each ID has its own storage.

**How do I back up?** Tools → Export → JSON. Or enable GitHub sync.

**The sounds are short and graded by what happened:**

| What happened | How it sounds |
|---|---|
| an upload to GitHub starts | **two quick low ticks** |
| **saved to GitHub** | **three rising tones, higher and louder** — "done, it is out there" |
| other people's changes arrived (sync) | two rising tones, quietly |
| saved locally (entity, attribute) | one short tone |
| something failed | two falling tones |
| a completed task | a fanfare (the only longer one) |

The start of an upload and a successful save differ in **four things at once** — number of
tones, direction, pitch and timbre — so you can tell whether it is still being sent or
already out, even at a low volume. **All these sounds play at full volume**; turn them down
with the system volume, or switch them off entirely in Settings → Audio feedback.

**Progress messages are not announced.** "Nahrávám na GitHub…" and "Uloženo na GitHub
(1.8 MB)" stay visible in the bubble at the bottom, but a screen reader does not read
them — with autosave every four seconds that would be unbearably chatty and there is
nothing to act on. **Errors are still announced**, those you do need to know about.

**Can others see my Secured notes?** No. Their content is AES-GCM encrypted with a password that's stored nowhere. Without the password, no one can recover the plain text.

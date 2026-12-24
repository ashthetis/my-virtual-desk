# My Virtual Desk

One browser page that holds your whole study or work setup: a Pomodoro timer, music, web pages, tasks and notes, in any layout you like.

**[Open the live site](https://ashthetis.github.io/my-virtual-desk/)**

![Demo: opening the Kubernetes docs, playing a video, starting the timer, then dragging and resizing panels](docs/demo.gif)

There are two ways to use it:

- **Website:** a single HTML file with no install, build step, account or server.
- **Mac app:** the same desk, but every panel is a real browser. Sites that refuse to load on the website, like Hello Interview and YouTube's main site, open right inside it. [Set up the Mac app](#mac-app).

## Panels

| Panel | What it does |
|---|---|
| **Pomodoro** | Work and break timer with sound, notifications and a session count. **Float** keeps it on top of other windows in Chrome and Edge. |
| **Web page** | Type a name (`k8s`), an address, or search words. Select **New tab** to keep several pages in one panel. |
| **Video or music** | Paste a YouTube or Spotify link, or type words to search YouTube |
| **Tasks** | A simple checklist |
| **Notes** | Plain text, saved as you type |
| **Clock** | Time and date |

## Use it

1. Open the [live site](https://ashthetis.github.io/my-virtual-desk/).
2. Select **Add panel** to add what you need.
3. Drag a panel by its top bar. Drop it on another panel's edge to dock it there, or in the middle to swap the two.
4. Drag the gaps between panels to resize them.
5. Select **+ Layout** to keep separate setups, such as one for study and one for work. Double-click a layout's name to rename it.

Your layouts, notes and tasks stay in your own browser and are not sent to this project. To move them to another computer, use **Options → Download backup**, then **Restore backup** there.

## Host your own copy

1. Fork this repo.
2. In your fork, go to **Settings → Pages**.
3. Choose **Deploy from a branch**, then `main` and `/ (root)`, and save.
4. Open `https://<your-username>.github.io/my-virtual-desk/` after a minute or so.

To run it on your computer:

```bash
git clone https://github.com/ashthetis/my-virtual-desk.git
cd my-virtual-desk
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Use this rather than double-clicking `index.html`, because YouTube will not play in a page opened as a file (error 153).

## Mac app

You need [Node.js](https://nodejs.org) 22.12 or later.

```bash
git clone https://github.com/ashthetis/my-virtual-desk.git
cd my-virtual-desk/desktop
npm install
npm start
```

To make an app you can keep in your Dock:

```bash
npm run build
open dist/*/
```

Drag **My Virtual Desk** into your Applications folder.

- Links that open a new tab become a tab in the same panel.
- The video panel is YouTube itself, so you can search and browse in place.
- Sign-ins are kept between sessions, separately from your normal browser.
- To bring over a desk from the website, use **Options → Download backup** there and **Restore backup** in the app.

The app loads the same `index.html` as the website, so a change there updates both. The Mac-only code is in `desktop/`.

## How it works

Everything lives in `index.html`. One state object describes the page, and the page is drawn from it.

```mermaid
flowchart LR
    You([You]) -->|click, drag, type| UI[Top bar and panels]
    UI -->|change| State[(State<br/>layouts, panels, theme)]
    State -->|save| Store[(Browser<br/>localStorage)]
    Store -->|load on open| State
    State --> Render["render()<br/>creates missing panels"]
    Render --> Layout["layout()<br/>sizes and positions them"]
    Layout --> UI
    Worker[Web Worker<br/>every 0.5 s] --> Tick["tick()<br/>timer and clock"]
    Tick --> UI
```

### Layouts are trees

Each layout is a tree. A split divides its space into two, and each leaf is one panel. The starting layout looks like this:

```mermaid
flowchart TD
    A{{Split left / right}} --> W[Web page]
    A --> B{{Split top / bottom}}
    B --> C{{Split left / right}}
    B --> V[Video or music]
    C --> P[Pomodoro]
    C --> T[Tasks]
```

Resizing changes a split's ratio, and dragging moves a leaf. Panels are only repositioned, never moved in the page itself, so your video keeps playing while you rearrange.

### What happens when you type in the address bar

```mermaid
flowchart TD
    In([You type something]) --> N{Known name?<br/>google, k8s, neetcode}
    N -->|yes| URL[Use its address]
    N -->|no| A{Looks like<br/>a web address?}
    A -->|yes| URL
    A -->|no| G[Search Google]
    URL --> M{YouTube video or<br/>Spotify link?}
    G --> Frame
    M -->|yes| Play[Play it in the panel]
    M -->|no| B{Known to block<br/>embedding?}
    B -->|yes| Win[Open a window<br/>over the panel]
    B -->|no| Frame[Show it in the panel]
```

### The Pomodoro cycle

```mermaid
stateDiagram-v2
    [*] --> Work
    Work --> ShortBreak: time is up
    Work --> LongBreak: every 4th session
    ShortBreak --> Work: time is up
    LongBreak --> Work: time is up
```

The timer stores the time it should end, rather than counting down, so it stays accurate when the tab is in the background or the page reloads.

## Make it yours

All of these are in `index.html`.

- **Add a shortcut name:** add a line to `NAMES`, such as `jira: 'https://yourteam.atlassian.net/',`
- **Mark a site that won't embed:** add its domain to `BLOCKED`, and it will open in a window instead.
- **Change the colors:** edit the variables under `:root` at the top.
- **Add a new kind of panel:** add an entry to `TYPES` and write its build function. For example, a water counter:

```js
// inside TYPES
water: { name: 'Water', hint: 'Glasses today', data: () => ({ glasses: 0 }), build: buildWater },

// next to the other build functions
function buildWater({ body, data }) {
  const button = el('button', { onclick: () => { data.glasses++; draw(); save(); } });
  const draw = () => { button.textContent = data.glasses + ' glasses. Add one'; };
  body.append(button);
  draw();
}
```

It then appears under **Add panel**, and anything in `data` is saved for you.

## Known limits

The first two apply to the website only.

- **Some sites can't be shown in a panel.** YouTube's main site, Hello Interview, GitHub, LeetCode and others block it for security, and a web page can't override that. They open in a separate window instead.
- **You may look signed out** on sites inside a panel, because browsers limit cookies there.
- **Spotify may not play in the Mac app,** because it lacks the copy protection Spotify's player needs. It works on the website.
- **Google may refuse sign-in in the Mac app,** since it restricts sign-in from apps like this one. Use an email sign-in where a site offers it.
- **Nothing syncs between browsers.** Clearing your browser data also clears your desk, so download a backup now and then.

<sub>The video in the demo is <a href="https://peach.blender.org/">Big Buck Bunny</a>, © Blender Foundation, CC BY 3.0. The page is the <a href="https://kubernetes.io/docs/home/">Kubernetes documentation</a>, CC BY 4.0.</sub>

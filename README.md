# NextMark

A free, offline-capable app for doing something better than scrolling. No NextMark account, no server, no paid services. Your data stays in your browser on each device.

## 1. Put it online (free, one time)

An app needs an `https://` address before a phone can install it. Opening `index.html` as a file will not install or work offline.

Unzip `NextMark.zip` first.

### Option A: GitHub Pages (recommended for keeping it)
1. On a computer, make a free account at github.com.
2. Create a new **public** repository called `donext`.
3. Choose **Add file > Upload files**, then drag in everything *inside* the unzipped folder (including the `js` and `icons` folders). Commit.
4. Go to **Settings > Pages**. Under *Build and deployment*, choose **Deploy from a branch**, branch `main`, folder `/ (root)`. Save.
5. After a few minutes your address appears there: `https://YOURNAME.github.io/donext/`

The app code is public, but your tasks and habits are not in it. They stay on your device.

### Option B: Netlify Drop (quickest)
1. Go to https://app.netlify.com/drop and drag in the unzipped folder.
2. Sign up (free) to claim the site. Unclaimed sites are password protected.
3. New free accounts make projects private by default. Choose **Make public**, or your phone will not be able to open it.

## 2. Install on your Galaxy S23+
**Chrome:** open your address, tap **⋮**, then **Add to Home screen** (or **Install app**), then **Install**.
**Samsung Internet:** open your address, tap the install icon in the address bar, or menu **☰ > Add page to > Home screen**.

Open it once while online. After that it works offline. These steps were not tested on a physical Samsung phone, and menu names can differ slightly between versions.

**Computer:** open the address in Chrome or Edge and use the install icon in the address bar.

## 3. Reminders and notifications
- In NextMark, tap the bell, then **Allow notifications**. If you blocked them: phone **Settings > Apps > NextMark (or your browser) > Notifications**.
- **NextMark can only ring while it is running.** Android may pause it in the background, and a closed web app has no dependable way to wake itself without a push server.
- Anything missed appears when you next open the app.
- For important things, tap **Calendar** on a reminder to add it to Google Calendar, or download an `.ics` file. Check the event's notification before saving. Editing the reminder in NextMark later does not change the calendar copy.
- The activity timer has the same limit. Set your phone's Clock timer when it matters.

## 4. Connect Google Calendar (optional, free)
Do this after the app is online. It is easiest on a computer.

1. Open https://console.cloud.google.com/ and create a project.
2. Search for **Google Calendar API** and choose **Enable**.
3. Open **Google Auth Platform**. Fill in **Branding**, choose **External**, and under **Audience** add your Gmail address as a test user.
4. Under **Clients**, create a client of type **Web application**.
5. Under **Authorized JavaScript origins** add your site's origin only, with no folder or trailing slash, for example `https://YOURNAME.github.io`. The Calendar screen in NextMark shows the exact value.
6. Copy the client ID. In NextMark open **⋯ > Calendar**, paste it, **Save**, then **Connect my calendar**.

Do not paste a client secret anywhere. Google may warn that the app is unverified, because it is your own unpublished project. A school or work account may block this.

- NextMark reads the calendars that are ticked in Google Calendar (7 days back, 60 ahead) and adds new events to your main one. Edit or delete events in Google Calendar.
- Google sign-in lasts about an hour. After that, tap **Refresh**. Saved events stay visible offline.
- Samsung Calendar events appear only if they are saved to your Google account.
- Without this setup, **Add event** still opens a filled-in Google Calendar page.

## Productivity score
Out of 100 for the day: tasks due 50, habits 30, activity minutes 20 (full marks at 30 minutes). If there are no tasks or no habits that day, the remaining parts are scaled up. Tap the score for the last 7 days. Deleting a task also removes it from past scores.

## Using Samsung Calendar
Samsung Calendar has no connection a web app can use directly. Two ways to work with it:

- **Two-way through Google (recommended):** add your Google account to the phone, show that calendar in Samsung Calendar, and save new events to it. Then connect Google Calendar as above. Events kept only under "My calendar" or your Samsung account are not visible to NextMark.
- **Add only, no setup:** in NextMark choose **Add event > Save for Samsung Calendar (file)**, open the file and pick Samsung Calendar.

## Task status
Not started, On track, In progress (no due date), Behind, Overdue, Finished. Tap **Start**, then **Update** to set how far you are (or tick the steps). "Behind" means the time left is shorter than the work left, or your progress trails the share of time already used.

## XP and widgets
**Free:** activity generator, productivity score, upcoming tasks, task overview, weekly calendar, habit streak, goal progress, schedule, reminders, daily motivation, prayer tracker, Quran pages, dhikr counter, daily quests.

**Unlocked with XP:** progress ring 40, mood tracker 100, top 3 priorities 175, countdown 275, quick note 400, focus timer 550, weekly chart 750, water tracker 1000, activity of the day 60, badges 130, saved for later 220, month map 330, reading tracker 475, sleep log 650. My garden and quick pick are free. The plant grows as your level rises.

**Earning XP:** task 10 to 16, habit check-in 5, activity 1 a minute (5 to 60), milestone 20, mood 3, daily quests 10 to 25, all habits of the day (two or more) 20. XP for worship is off unless you turn it on in Settings. A level is 100 XP. Unlocks are permanent.

The prayer tracker is a checklist only; it does not calculate prayer times.

Use **Arrange and resize** at the bottom of Home to drag, move, resize or hide widgets.

## Activities
331 activities with a Faith section, without music, cards or dice, and leaving out drawing or sculpting living beings. If you see one you consider doubtful, tap **Not interested**, and check any religious question with someone knowledgeable.

## Updating from an earlier version
Replace **all** files on your site with the new ones, including the new `fonts` folder. Close and reopen the app twice. Your data is kept. Back up first to be safe.

## 5. Your data
- Saved automatically in IndexedDB.
- Phone and computer sync only after you set up section 7. Without it, move data with **Settings > Back up everything** and **Restore from backup**.
- Before this version first changes your data, it keeps an untouched copy (**Settings > Download the automatic safety copy**). It also keeps one before each restore.
- Clearing browser or site data erases it. Back up now and then.
- Changing to a different web address starts empty, so back up first.

## 6. How recommendations work
Activities longer than your time, above your energy, in the wrong place, or marked *Not interested* are never suggested (unless you tap the button to add 15 minutes). The rest are scored on the kind of thing you want, mood, goals, your ratings and favorite categories, then lowered if you did or saw them recently. Matching tasks are shown beneath the activity.

Goal matching uses words in the goal's name and description plus its category, so clear names work best ("Learn graphic design").

## 7. Sync between phone and computer (optional, free)
This uses a hidden app folder in **your own** Google Drive. There is no NextMark server and no paid service. Both devices must open the **same web address**.

1. Put the app online (section 1).
2. At https://console.cloud.google.com/ create a project (or reuse your calendar project).
3. Enable the **Google Drive API**.
4. In **Google Auth Platform**: fill in Branding, choose **External**, and add your Gmail under **Audience > Test users**.
5. Under **Clients** create a **Web application** client. Add your site's origin (for example `https://YOURNAME.github.io`) under **Authorized JavaScript origins**.
6. On the device that already has your data: **⋯ > Sync devices**, paste the client ID, **Save**, **Turn on sync**, choose your Google account.
7. Do step 6 on the other device with the same account.

- It syncs when you open the app, about 20 seconds after a change, when you come back online, and when you tap **Sync now**.
- Google sign-in lasts about an hour. After that, tap **Sync now**. Changes are saved on the device meanwhile. It is not instant, live sync.
- If both devices change the same item, the most recently used device wins. If both rewrite one note, both versions are kept.
- Synced: tasks, notes, habits, goals, XP, quests, achievements, focus and activity history, reminders, widgets, settings, imported calendar files, plan, and trackers. Not synced: a running timer, notification permission, and Google Calendar events (connect the calendar on each device).
- The sign-in and Drive steps were tested with a stand-in for Google, **not against a real Google account**. Back up before turning it on.

## 8. Changing the app later
Upload the changed files **and** raise `VERSION` in `sw.js` (for example `donext-v17`). Close and reopen the app twice to get the update. Your data is kept.

| File | Contents |
|---|---|
| `index.html`, `styles.css` | Page and design |
| `js/activities.js` | 331 activities |
| `js/engine.js` | Recommendations, streaks, goals, recurrence |
| `js/tasks.js`, `reminders.js`, `habits.js`, `discover.js`, `app.js` | Screens |
| `js/home.js`, `widgets.js`, `calendar.js` | Home, widgets, XP, task status and calendar |
| `js/core.js`, `db.js`, `shell.js` | Saving and shared parts |
| `sw.js`, `manifest.webmanifest`, `icons/` | Install and offline support |

To run it on a computer for testing: `python3 -m http.server` in this folder, then open http://localhost:8000.

## Timers, quests and widgets
- **Activity timer**: start from an activity (**Start**) or a task (**Start the task timer**). Pause, resume, reset, change the time, add 5 minutes, or stop and save. A floating pill shows the time left on other pages. When time is up you are asked how it went.
- **Focus timer**: 5, 10, 15 or your own hours and minutes, favorites, a preferred length (Settings), history and total.
- Both work from timestamps, so the time stays right after switching apps, locking the phone or reopening. The alert can only sound while NextMark is still running. For a guaranteed alarm, also use the Clock app.
- **Daily quests** tick by themselves, or tap the circle to complete or undo. XP counts once per quest per day. They reset at midnight, local time.
- **Widgets**: hold to drag, then drag the corner, pinch, or tap S, M, L to resize. Add all, Reset layout and layout presets are in the Widgets panel.
- **Muslim activities** are hidden until you switch them on at the top of Discover.

# What changed in this version

- Version 53.
- Focus timer quick times are now 1, 2, 3 and 4 hours.
- Goals: measure by steps, a number, days, or your own percent. Big and small steps, and an on-track check.
- New "Organize my Home" button that removes gaps (with Undo).

---

# Previous version

- Version 52. Check it at the bottom of Settings.
- Focus timer goes past one hour: keep turning the ring, or tap a quick time.
- More medium and high energy activities, and your energy level now counts much more.
- Notes: pictures side by side, and a trash button to delete a whole note (with Undo).
- Fixed: a picture could vanish if the screen redrew while you were choosing it.
- Planner: make your own plan, and drag items to reorder them.
- Widgets: drag to move, pull the corner to set height and width.
- Tasks: one tap on the circle marks it done.
- New pastel habit colors that are easy to tell apart.

---

# Previous version

- All six colors are now pastel.

---

# Previous version

- I'm Bored now offers three everyday things to choose from, such as cleaning your desk, homework or a walk. "Not for me" hides one for good.

---

# Previous version

- Five plants to choose from for the focus timer.
- Today's tasks: line icons, soft colors and clearer cards with Edit, plus + Task and + Event at the top.

---

# Previous version

- Focus timer: drag the dial to pick a time, then watch a plant grow while you focus. Favorites and history are one tap away.
- Today's tasks (Show all): Morning, Afternoon, Evening and Any time blocks, with one open at a time.

---

# Previous version

- Fixed: adding a photo to a note removed the photo and any words after it.
- Add a profile picture in More > Settings > You. It shows at the top of Home.
- "Today's schedule" is gone. Daily planner stays, and takes its place on Home if you had the schedule there.

---

# Previous version

- New colors: Blue, Green and Yellow (More > Settings > Appearance).
- Fixed: photos and text in Notes could be lost after choosing a photo or leaving the app for a moment.
- Home has shortcuts to Calendar, Notes, Planner and Focus.
- Calendar is compact: dots on days, the list underneath. The + button no longer covers Sync calendar.
- Long messages wrap instead of running off the screen.
- Dates from other years show the year.
- The level bar shows progress to the next level.
- New users see a calm Home. XP, quests, badges and the garden appear after 3 finished tasks or habit check-ins, or when Widgets is opened.
- Badge and day-complete pop-ups are now a small banner at the top.

---

# Previous version

- **Notes:** "Aa Text" now opens text styles (title, heading, bold, italic, underline, bullets). Add copied pictures or photos, resize them and move them up or down. Bigger toolbar.
- **Calendar:** bigger, with larger words that wrap instead of being cut off. The page scrolls.
- **Productivity score:** tasks and habits only.
- **Today:** shorter on Home, with "Show all" opening a full page.

Update every synced device before editing notes.

---

# Previous version

## New screens
- **Tasks:** date strip, swipeable "In progress" cards, filters and status labels. Tap a card for timer, progress and edit; tap its label to mark it done. Drag-to-reorder was removed (tasks are sorted by date and time); swiping still works.
- **Calendar:** month grid and the chosen day on one screen, with tasks, events and reminders.
- **Notes:** thumbnail grid, checklists (tick, drag to reorder, untick all), note colors and sharing.
- **Badges:** new medal artwork and collection screen.

Update every synced device before editing notes: an older copy of the app does not know about checklists and can drop them.

---

# Earlier changes

## Easier Google sign-in (for publishing)

Put your own Google client ID once in `js/config.js`. Users then see only a “Sign in with Google” button for Calendar and sync. Your web address must be listed as an authorized JavaScript origin for that ID, and both the Calendar API and Drive API must be enabled. Until Google verifies the app, users see a warning and the number of users is limited.

## Cleanup for publishing

- Shorter welcome screen: pick interests, Muslim activities on or off, optional name
- New “Today” card on Home with one-tap timers (to get the calmer Home on an existing setup, use Reset layout)
- Tasks filters moved behind a Filter button; shorter task cards
- Menu grouped into Plan, Do, My progress and App
- Shorter reminders note; Google setup folded under Advanced
- Privacy policy page (add your contact email in privacy.html before publishing)

## Latest update

- Tasks use the timer by default, with a one-tap ▶ button on each task (untouched older tasks switch over too)
- 41 more activities
- “Choose what I like” button on Discover

## Bugs fixed
1. **Daily quest circles seeming dead on a phone.** Pressing one for about half a second opened "Arrange" mode instead of ticking it, and then every widget button stayed off until you tapped Done. Tick and counter buttons now stay buttons.
2. A finished task timer had "Also mark the task done" already ticked. It now asks and leaves the box empty.
3. Time spent on a task was lost when its timer was replaced by another one.
4. A reminder could not mark its task complete or check in its habit.
5. Scroll jumping after add or hide: **I could not reproduce this** in a phone-sized browser. I added a guard that holds the page height while redrawing. If it still happens, tell me which screen and button.

## Already there before (checked, kept)
Start, pause, resume, reset, stop and custom time on both timers; floating timer pill; focus favorites, history, total and finish animation; quest undo, details and once-a-day XP; drag, resize, S/M/L, Add all, Reset layout and saved layout; widget categories, search, preview, suggested, recent and next reward; backup and restore.

## New
- Task tracking: slider, timer, steps, or amount (pages, questions, drawers)
- Quick Notes page: search, categories, pin, favorites, sorting, autosave
- Daily planner: suggests a day around fixed events, with breaks. Accept, reject or edit: rename, retime, change length, remove, add your own items. Finds another time for unfinished tasks
- Achievements: 21 badges in five tiers, celebration, collection page
- Garden page: flowers, decorations, backgrounds and four moving effects earned from real progress
- Weekly insights with charts, from recorded data only
- Sync between devices through your own Google Drive (needs setup, see README section 7)
- Calendar file (.ics) import and full export
- Like and Dislike on activities, interests, and library filters
- Short introduction for new users (replay: ⋯ > How it works)
- Layout presets, favorite widgets, own greeting, preferred focus length
- Daily quest and focus reminders, snooze length, Dismiss, default task reminder, notification buttons

## Improved
- Task overview shows totals only; Today's schedule shows today only (now, next, breaks); Upcoming shows only later days
- 61 more activities (331 total), 26 energy levels corrected
- Quick Notes and the new Planner and Insights widgets are free. Your old quick note is now the first note
- Backups record their date; restore shows what is inside and keeps a safety copy

## Still not possible, or limited
- At most three badge pop-ups show at once; the rest are in your collection
- **No alerts while the app is closed.** That needs a push server or a native Android app. Add important items to your phone calendar or Clock.
- **Sync is not instant** and asks you to sign in again about hourly. It was not tested with a real Google account.
- Notification buttons, vibration and installing were not tested on a physical Galaxy S23+.
- A task's time is used as its start in the schedule and planner, and as its deadline for "Overdue".
- The planner follows simple rules. It does not use AI.

## External services
None required. Optional and free: a web host (GitHub Pages or Netlify), Google Calendar API, Google Drive API.

## Testing checklist for your phone
- [ ] Back up first (Settings), then update the files; close and reopen twice
- [ ] Your tasks, habits, XP and old quick note are still there
- [ ] Tap, undo and re-tap a daily quest; XP does not pile up
- [ ] Start a task with timer tracking, lock the phone 2 minutes, return
- [ ] Drag and resize a widget; hide one; close and reopen
- [ ] Write a note, close the app at once, reopen
- [ ] Send a test notification (Settings)
- [ ] After sync setup: add a task on the phone, Sync now on both, check the computer

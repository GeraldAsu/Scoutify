#Scoutify : Job Application Tracker

## What this is

A personal web app for logging every job you apply to and tracking which
stage each one is at. It replaces a spreadsheet with something that
actually notices when an application has gone quiet, surfaces upcoming
interview and deadline dates, and keeps notes attached to the right
application instead of buried in a cell. It runs entirely in the
browser, with no server and no account to sign into.

## Who it is for

One persona in version one: Ada, a final-year student applying to 15 to
20 roles at once across LinkedIn, company sites, and referrals. She opens
the app right after submitting an application to log it, in under two
minutes, and again when something changes. She is on a budget Android
phone with limited data, and she uses the app in short, often stressed
bursts, not as a daily habit.

## The problem it solves

Job seekers applying to many roles at once lose track of where each
application actually stands. Two similar roles blur together in memory.
Deadlines get buried in email and expire silently, because nothing
outside the inbox tracks them. A spreadsheet can hold this data, but it
does not surface it: nothing flags a quiet application, nothing
separates a note from forty other rows, and nothing tracks when a row
last changed.

## Technologies and tools used

-HTML, for structure.
- CSS, for layout and the visual design (colors, type, the day-stamp
  signature element on each application card).
- JavaScript, for all app logic: rendering, stage changes, staleness
  detection, upcoming date filtering, and CSV import.
- Web Storage (localStorage), for persistent data. No server, no
  database service, no hosting cost. Every application, stage change,
  note, date, and compensation entry is stored as JSON in the browser.


## Important decisions made

- **No backend, no accounts.** Since one browser is one user, there is
  no login and no multi-device sync. This trades away cross-device
  access for zero hosting cost and zero auth complexity.
- **Data lives in localStorage as JSON, not a relational schema.** The
  earlier Prisma data model (Application, StageEvent, Note,
  ImportantDate, Compensation) was translated into a single JSON
  structure: an array of application objects, each holding its own
  nested notes, dates, and stage history. There is no database engine
  enforcing relationships, so the app's JavaScript enforces them by
  hand.
- **Stages are fixed, not freeform.** Applied, Interviewing, Offer,
  Rejected. Ghosted is a separate flag that can apply at any stage,
  rather than a fifth stage, since going quiet is a status, not a step
  in the process.
- **No automation.** No email parsing, no auto reminders, no outcome
  prediction. The app collects timestamped history in the stored JSON so
  automation becomes possible later without a rebuild, even without a
  server to run it on yet.
- **Reapplying to the same company for the same role continues the
  existing application record.** Reapplying to a different role at a
  company already applied to creates a new, separate record. Company
  name matching is normalized (trimmed, lowercased) in JavaScript before
  comparing, so casing differences don't break this rule.
- **Staleness flags only apply to Applied and Interviewing stage
  applications.** Offer and Rejected applications are excluded, since
  nothing further is expected to happen with them.
- **Passed interview and deadline dates must be explicitly acknowledged.**
  This is what makes the "missed interviews" metric actually measurable,
  instead of an unverifiable claim.
- **The UI is mobile-first, single column, with no dashboard layout.**
  Every application card shows an exact day count, never a vague phrase
  like "recently," matching the app's rule that it never guesses.

## Challenges encountered and how they were solved

- **No relational database means no automatic cascade delete.** Deleting
  an application in a real database would clean up its notes and dates
  automatically. In localStorage, deleting an application meant writing
  explicit JavaScript to remove its nested notes, dates, and stage
  history at the same time, since nothing enforces that relationship for
  you.
- **localStorage has a practical size limit, usually a few megabytes per
  browser.** For one person's own application history this is more than
  enough, but it meant avoiding storing anything large or unbounded,
  like full email threads, in favor of short notes and structured
  fields.
- **No server-side timezone handling.** The "next 7 days" upcoming view
  and the "days since" day stamp both had to be computed directly from
  the browser's local clock in JavaScript, since there is no stored user
  profile or server to hold a timezone setting.
- **CSV import had to be parsed entirely client-side**, with no backend
  to validate rows before they hit storage. Malformed rows are checked
  and skipped in JavaScript before being written to localStorage, with a
  summary shown to the user, so one bad row doesn't block the rest of
  the import.
- **Data does not sync across devices or browsers.** This is a known,
  accepted limitation of the localStorage approach, not a bug. If Ada
  switches phones or clears her browser data, her history does not
  follow her. Worth stating plainly rather than letting it surprise
  someone later.
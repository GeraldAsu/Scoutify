#Scoutify: Job Application Tracker

A simple web app for logging every job you apply to and tracking which stage each one is at. It replaces a spreadsheet with something that actually shows you where things stand: what stage each application is in, what has gone quiet, and what is coming up.

Who it is for?

Anyone applying to multiple jobs at once who is tired of losing track of where each application stands, especially people juggling many applications on their phone.

The problem it solves:

When you apply to a lot of jobs, it's easy to lose track. Two similar roles blur together. A deadline gets buried in an email and expires without you noticing. A spreadsheet can hold this information, but it doesn't do anything with it. This app keeps everything in one place and makes it easy to see at a glance.

Technologies and tools used:

HTML, for the structure of the app.
CSS, for the layout and design.
JavaScript, for all the app's behavior.
Web Storage, to save all your data right in the browser. No account, no server, no setup.

The core app was built with the help of an AI agent, then refined with UX improvements described below.

Important decisions made:

Welcome message and tips for new users. The app felt confusing the first time it opened, with an empty screen and no guidance. Added a short welcome message and a few tips so new users know what to do right away.

A dropdown of well-known companies and roles. Typing company names and job titles by hand leads to typos and inconsistent entries. Added a pre-seeded dropdown so users can pick from a list instead, keeping the data clean and consistent.

A full pass on the UI. Cleaned up spacing, buttons, and layout across the whole app so it feels polished and easy to use, not just functional.

Challenges encountered and how they were solved:

The app felt unclear on first use. Solved by adding a welcome message and short tips for new users.

Manually typed company and role names caused messy, inconsistent data. Solved by adding a pre-seeded dropdown of common companies and roles.

The interface was functional but not pleasant to use. Solved by going through the whole UI and improving the look and feel.
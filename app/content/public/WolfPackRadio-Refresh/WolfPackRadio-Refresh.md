## Overview

Wolf Pack Radio Refresh is a WordPress theme with a React interface for a student radio station. The implementation combines editorial pages, show profiles, a persistent live player, and event discovery while keeping WordPress responsible for content and public hosting.

### Why I built it

I started this project on my own initiative. Nobody instructed me to redesign the website: I saw that it needed a refresh, began building a replacement, and got in contact with the people responsible for the site to work out how it could move forward.

After I built the initial website, I was told that it had to be delivered as a WordPress theme and was encouraged to buy a premade one. I decided to learn how to build a custom WordPress theme instead. That let me keep the interface I had developed, use publicly available React libraries within the theme, and save the radio station the cost of purchasing a premade theme.

This work grew out of my role as Music Director and my interest in improving the station's tools. My [Wolf Pack Radio experience page](/pages/jobs/wolf-pack-radio) connects the website project to my programming, catalog, technical-support, and local-music work, and explains how I adapted the original hosting proposal to ASUN's WordPress requirements.

The station's website is [wolfpackradio.org](https://wolfpackradio.org/). In my experience, the people responsible for publishing changes have been slow to update it, so the live site may not yet reflect the work described here.

The source comes from `PROJECTS/WolfPackRadio-Refresh/` and remains in the existing [ASUN-Tech/WolfPackRadio-Refresh repository](https://github.com/ASUN-Tech/WolfPackRadio-Refresh). No repository or local-folder rename was made, and no separate repository was published under `dave-the-desk`.

**Repository access:** This is not a public repo, as I did not make the repo, and it is for a private organization.

The inspected WordPress implementation is on `feature/y2k-design`, at commit [`770b0f8`](https://github.com/ASUN-Tech/WolfPackRadio-Refresh/tree/770b0f825152ce04ae1323e87ad6bb4ecb6ec1dc). The default `main` branch contains an earlier app. The source links below are pinned to this inspected commit so the two implementations are not confused.

## Architecture

![Wolf Pack Radio architecture: WordPress resolves browser requests and supplies a PHP shell with compiled Vite assets. React reads WordPress REST content and retains one live audio player across supported navigation. Server-side event discovery supplies normalized events; ASUN controls deployment.]({{image}} "vfd-diagram")

[Open the scalable architecture diagram](/project-assets/WolfPackRadio-Refresh/WolfPackRadio-Refresh-architecture.svg)

### Request and content flow

1. A direct request reaches WordPress, which owns the URL, initial HTTP status, editorial permissions, and content.
2. The PHP theme supplies the document shell, route bootstrap, and Vite manifest assets. React mounts inside that shell; it is not a separately hosted frontend.
3. Browser-side WordPress adapters load and map published REST content into presentation models. The interface covers posts, pages, staff, shows, search, and events.
4. Eligible same-origin navigation reads the destination document's route bootstrap and updates History while retaining the React shell. Full requests and refreshes still reach WordPress.
5. The persistent player owns one audio element, playback intent, volume, metadata polling, and bounded reconnect attempts. Its presentation view receives props and callbacks. Radio.co provides stream, metadata, and schedule integrations subject to service approval.

### Editorial and event boundaries

WordPress Editors manage content; ASUN retains Administrator and hosting responsibilities. The theme registers a Show content type with explicit read-only REST fields, while staff profiles use child Pages. Those schema and release decisions remain subject to the repository's approval checklist.

Event discovery runs in PHP under `inc/event-discovery/`. Scheduled ingestion uses server-side source adapters and private WordPress records, then exposes normalized public events through `wpr/v1/events`. React reads that normalized endpoint rather than calling Meta directly. Explicit caption dates and Administrator overrides determine event dates; qualifying undated posts have a limited retention window.

## Development and verification

Vite builds browser assets into the theme's generated `build/` directory. PHP reads its manifest; a missing or invalid build produces a maintenance state rather than broken asset URLs. The `/design` preview uses fixtures and is gated separately from ordinary production builds. This was to seperate the technical from the promotions director, who only needed access to the visual components.

There are also Node unit tests, disposable local WordPress runners, Playwright browser tests, Axe accessibility checks, and staging/crawl configurations. These cover routing, content boundaries, player continuity, and failure behavior. Their presence does not establish a passing production release. This portfolio update does not rerun the WordPress application or contact radio services.

## Languages

The source uses **TypeScript** (including TSX), **PHP**, **CSS**, **HTML**, **Shell**, and **YAML**. 

## Updates

### NoProgressForNow

### December 30, 2026

As of today, the people in charge of Web services at ASUN have still not updated wolfpackradio.org. The last I contacted them, they said everything was good on my end, and that they were so close to uplaoding it. But, that was around November 2026 ;(. Still have ope tho, my assumption would be about mid Janurary as to when we wil see something. Sadly, there is nothing I can do anymore, since I am no longer a student and therefore cannot work at WPR anymore. We'll see tho.
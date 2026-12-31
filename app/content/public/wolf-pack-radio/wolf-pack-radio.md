## What the role meant to me

![Wolf Pack Radio logo]({{image}} "vfd-logo")
Wolf Pack Radio brought together my interest in music, my relationship with the local scene, and my desire to build useful software. As Music Director, I helped turn a collection of recordings, student shows, and creative ideas into programming people could actually listen to. That involved music discovery and curation, catalog maintenance, technical troubleshooting, interviews, documentation, and a substantial website-development project.

The role gave me practical experience with problems that also appear in technology teams: inconsistent source data, disconnected tools, live service failures, unclear ownership, repeatable workflows, and systems that need to remain understandable after their original creator leaves. My job title was Music Director, but a meaningful part of my work involved organizing information, supporting users, and designing or building better ways for the station to operate.

I also wanted WPR to do more. Some ideas became working software or documented processes; others were rejected or could not move forward because the necessary approval and access were outside my control. Both the completed work and the proposals explain what I was trying to accomplish.

## My day-to-day work

### Finding and curating music

I researched music for the station, including local artists and releases, and considered how recordings would fit the station's programming. My own show, **Brain Rot**, reflected my interest in outsider and punk music. The work required listening and judgment, alongside the less visible effort of keeping the collection usable for other people.

For local music, the documented process connected artist research, venue information, release evidence, and the exact recording. It included checking whether an artist or track was already represented, distinguishing different versions, and recording unresolved questions rather than guessing. The goal was to bring local music into the station in a way that other staff could understand and continue.

### Preparing recordings and maintaining the catalog

A usable station library needs more than audio files. I worked with track identity, file organization, embedded metadata, artwork, programming tags, and upload status. The operating records describe a workflow from incoming recordings to a maintained Excel catalog, a synchronized SQLite copy, and the corresponding Radio.co item.

The catalog captured the fields needed to operate the library: name, artist, album, media type, energy, mood, genre, rotation, scheduling pools, file path, and Radio.co status. The workflow connected those records to the actual MP3s rather than treating the spreadsheet as a disconnected list.

In practice, this meant:

- Identifying recordings and resolving missing or inconsistent metadata.
- Checking for duplicates and filename collisions before adding material.
- Listening before assigning programming characteristics.
- Keeping permanent files separate from staging files and supporting artwork.
- Maintaining consistent values across the catalog, local files, and Radio.co.
- Reopening saved items to check that changes persisted.
- Leaving clear status and next steps when work was incomplete.

These were data-quality and reconciliation tasks in a music setting. A track could be successfully uploaded and still be operationally wrong if its title, tags, version, or catalog status did not match.

### Supporting programming and continuity

The tagging system separated **what a recording is** from **when it should be eligible to air**. Energy, mood, genre, and rotation described the music; scheduling pools described its role in morning programming, late-night programming, daytime fallback, or emergency/default rotation.

I drew on database-design principles, including the separation of attributes emphasized in third normal form (3NF), to turn the subjective idea of a song’s “vibe” into a consistent tagging system. I treated vibe as how well a recording fits a particular listening context, especially the time of day and what listeners might be doing.

People experience music differently, so I used likely listening situations as a starting point. In the early morning, for example, someone might be finishing a late study session or winding down after a night out. I imagined calmer recordings—including some folk and indie music—working well in those situations. Genre alone, however, would not tell me whether a particular recording fit.

I therefore separated a track’s characteristics—energy, mood, and genre—from its programming priority and scheduling eligibility. This let me adjust when a song could play without changing how I described the recording itself. The result was a database-inspired classification system, rather than a claim that the tagging structure itself fully satisfied 3NF.

Here is the tagging system I eventually used:

| Field | What it describes | Values or examples | Assignment rule |
|---|---|---|---|
| **Media Type** | What kind of recording the item is. | `type_music`, `type_psa`, `type_bumper`, `type_station_id`, `type_promo`, `type_show` | Exactly one per item. |
| **Energy** | The recording’s perceived intensity. | `energy_1`: quiet/ambient; `energy_2`: relaxed; `energy_3`: moderate; `energy_4`: forceful; `energy_5`: very intense | Exactly one for music; blank for nonmusic. |
| **Mood** | The recording’s dominant emotional or sonic character. | `mood_chill`, `mood_warm`, `mood_upbeat`, `mood_dark`, `mood_aggressive`, `mood_weird` | One dominant mood for music; blank for nonmusic. |
| **Genre** | The broad musical family. | Indie, alternative rock, rock, punk, metal, hip-hop, electronic, pop, R&B, folk, country, jazz, classical, world, or other; stored as tags such as `genre_folk` | One broad genre for music; blank for nonmusic. |
| **Rotation** | The track’s general programming priority. | `rotation_core`: dependable station sound; `rotation_secondary`: supporting catalog; `rotation_new`: new-music focus; `rotation_specialty`: specialty programming | Exactly one for music. Rotation does not determine the time of day. |
| **Scheduling Pools** | Which automated programming slots may select the recording. | Morning, late-night, daytime fallback, emergency/default, and other approved pools | Multiple memberships allowed; stored as a JSON list in SQLite. |

This reflects a systems problem: the station needs a sensible outcome even when a scheduled show or live connection is unavailable. My work included maintaining the information and procedures that support that continuity. The presence of a documented playlist design does not mean every proposed configuration was activated in production.

### Helping DJs and resolving technical problems

I helped DJs troubleshoot broadcast software and equipment during live programming. That meant dealing with a real deadline: the show was happening, and the person using the equipment needed a practical solution.

This required translating between technical behavior and the user's immediate goal, narrowing down problems, and communicating clearly while other work continued. It is directly relevant to application support and engineering: understanding a user's report, isolating a failure, restoring the workflow, and explaining what happened in terms the user can act on.

### Working with people

The station's work depended on DJs, artists, other WPR staff, designers, and university technology staff. I coordinated programming and artist communication while trying to improve the tools those people used.

That gave me experience explaining technical ideas to people with different priorities. A DJ needs a reliable show workflow; an artist needs clear communication and an opportunity to be heard; an editor needs a manageable publishing process; a university technology team needs accessibility, maintainability, and control over production changes.

## Interviews and the local scene

Interview production was an important connection between WPR and the music community. My existing professional profile records **five produced local-band interviews**, and I also worked around interviews with local bands at **the Holland Project**. The work was about making space for musicians and helping the station engage with the scene it covered.

One concrete example of WPR's interview output is **Flamingos in the Tree**:

- **Instagram:** [@flamingosinthetree](https://www.instagram.com/flamingosinthetree/)
- **Official website:** [flamingosinthetreeband.com](https://flamingosinthetreeband.com/)
- **Station archive:** WPR lists *Flamingos in the Tree Interview — The Butterfly Effect*, originally aired March 19, 2025, and published to its podcast feed May 15, 2025. The episode credits **Kara Koshy as host**; this account does not reassign that hosting credit to me. [1][2]

My experience with local interviews helped motivate the larger broadcast-center idea. I wanted the station to have a more capable, repeatable way to present local artists through live audiovisual programming, alongside its radio output.

The additional interviews I wanted to enable were **aspirations involving more local bands**, not a list of confirmed bookings. There were no concrete additional guests or commitments to claim. The missed opportunity was the ability to build out that programming consistently.

## The website: taking some technical initiative

### The problem I wanted to solve

I wanted WPR's website to function as a useful listening and discovery platform: a place to hear the station, find shows, read articles, learn about the staff, and discover local events. I also wanted the station's creative staff to be able to evolve the presentation without turning every visual change into an infrastructure request.

My initial proposal kept WordPress for content management but separated the public interface into a React application. WordPress would continue to manage posts, pages, media, users, and editorial work; React would provide the listener experience; Cloudflare Workers would host the public application; and GitHub would support review and deployment. The proposal also described a separate CMS hostname and a verified migration and rollback process. [3]

### What ASUN rejected

On **October 5, 2026**, ASUN Technology stated that student-media websites had to remain fully on WordPress. It would not accommodate the exact separate-hosted build. Custom themes were possible, provided they were accessible and maintainable by future ASUN Technology staff. The same email recorded an access restriction pending completion of the Web Accessibility Course. [3]

This affected more than a hosting choice. The original vision included greater WPR control over content administration and presentation changes, a separate deployment workflow, and broader infrastructure coordination. Those parts could not proceed as originally proposed.

### How I adapted

The project evolved into a **hybrid WordPress theme with a React interface**, served from the same origin. WordPress remained the public host and owned editorial content, permissions, URLs, and initial request handling. React owned the interactive interface after load. The project used TypeScript and Vite for frontend development and builds, with PHP providing the WordPress shell and integration. [4]

An **October 6, 2026** repository decision record states that I completed the Web Accessibility Course and regained Editor access. It also records approval for compiled React/TypeScript within a custom theme, public WordPress REST reads, eligible same-site navigation, a persistent Radio.co player, and ASUN-managed installation. ASUN retained hosting, Administrator, backup/recovery, and deployment authority. [5]

The lesson was practical: I had to redesign the system around the organization's actual ownership boundaries while preserving the useful parts of the product.

### Persistent playback

A central feature was keeping station audio playing while a listener browsed the site. The implementation kept one audio element mounted in a persistent React shell while eligible internal navigation changed the displayed content.

The player managed playback intent, volume and mute state, Radio.co track metadata, online/offline behavior, and bounded reconnect attempts. Its presentation was separated from the state and integration logic. That separation made the interface easier to change without mixing visual work with playback behavior. [4][6]

This was more than placing a stream link on a page. It required managing state and browser behavior across navigation, asynchronous updates, failures, and user interactions.

### Local-event discovery

The event-discovery module connected the website to another station need: helping listeners find local music events.

The implementation provided a server-side source adapter for Instagram Business Discovery, normalized provider data into a common representation, classified posts using weighted keyword rules, retained diagnostic information, handled duplicates, and exposed selected records through a WordPress REST endpoint. React consumed that normalized endpoint rather than contacting Meta directly. [7]

The design also distinguished a post's publication date from an event's date. Supported explicit dates could be extracted from captions, and administrators could override them. The Events page grouped dated events by their event month and year.

For a data-engineering role, this is a concrete example of ingestion, normalization, classification, deduplication, date interpretation, retention, and API delivery. It also involved protecting server-side credentials and keeping administrative diagnostics separate from public records.

The local verification used mocked provider responses. It demonstrates implementation and test coverage, not a verified live Instagram deployment or measured production traffic.

### Accessibility, testing, and handoff

The website work included responsive layouts, keyboard interaction, focus management, modal behavior, reduced-motion handling, contrast review, and automated accessibility checks. Documentation described the architecture, source organization, installation, local testing, failure behavior, and remaining release gates.

A dated **October 6, 2026** verification record reports 17 Node tests passing, TypeScript and the theme build passing, and 20 Playwright tests passing with two expected environment skips. It also records navigation checks that preserved a single audio element. These are historical local results, not claims that a new test run occurred while this account was written. [6]

Native screen-reader checks, real-device audio behavior, production-representative staging, and ASUN release approval remained separate requirements. The repository's release-readiness record explicitly distinguishes local verification from staging and production approval. [8]

## The Lightsail broadcast center: an idea I wanted to make real

### The purpose

I proposed a centralized broadcast setup using **AWS Lightsail** to help WPR extend beyond its existing radio workflow. The aim was to support a recognizable online presence and make it easier to present interviews and live audiovisual programming across platforms.

My August 31, 2026 design notes described two modes. [9]

| Mode | Intended behavior | Purpose |
| --- | --- | --- |
| Station-information mode | Use Radio.co information to show track or show details, DJ/artist information, artwork, and visuals on YouTube and Twitch, without ordinary station audio on those video streams. | Give the station a visual presence while keeping regular radio listening on Radio.co. |
| Live-broadcast mode | Accept live audiovisual input, send audiovisual output to YouTube and Twitch, and route audio to Radio.co. | Support interviews and live programming across radio and video destinations. |

The sketches connected Radio.co, its API, a normalization stage, OBS, broadcast outputs, and a WPR dashboard that would control the operating mode. Earlier design discussions developed possible service boundaries and failure handling. These were design materials, not proof of an installed or continuously operating service.

### Why it mattered creatively

I wanted infrastructure that would make local interviews and live sessions easier to repeat. Instead of treating each event as an isolated technical setup, the station could have had a reusable production workflow and a consistent visual identity.

The opportunity was to give more local bands a platform, build on relationships around venues such as the Holland Project, and connect radio listeners with visual coverage. I was interested in the programming that the system would enable as much as the server itself.

### What happened

As I described in December 2026, the broadcast-center plan and broader local-interview ambitions could not move forward because ASUN leadership did not allow them to proceed. That was disappointing because it limited what I hoped WPR could offer local artists.

The available material does not establish a detailed written reason for rejecting this specific proposal. The WordPress-hosting rule documented for the website should not automatically be treated as the reason the broadcast center was rejected.

I can describe the concept, architecture work, and intended benefits. I cannot claim a production Lightsail broadcast deployment, completed simulcasts, audience growth from the system, or booked interviews that did not exist.

### How the proposal relates to technology work

The proposal required thinking about multiple output destinations, API data, media processing, mode changes, a control interface, service ownership, and failure isolation. That is relevant systems-design experience even though the production rollout was not approved.

Its career value is the ability to connect a user need to a technical design and explain dependencies and tradeoffs. It should be presented as **proposal and architecture work**, with implementation and deployment status stated separately.

## Preserving the station's recordings

I also worked on the station's archive and file organization. The records describe a semester-and-show structure, separation of finished episodes from DAW project material, metadata standards, artwork handling, duplicate decisions, and exception tracking. [10]

One Radio.co organization summary records **326 MP3 files**, including **304 show episodes**, and approximately **20.5 GB** of preserved files. It explicitly says those files were not copied or moved onto the archive hard drive as part of that particular pass. A separate July 29, 2026 final audit describes completion of an archive-import batch and records unresolved recordings rather than inventing their identities. These are separate operations and should not be added together as a single migration total. [10]

The engineering connection is data preservation: keep useful identity, avoid overwriting different content, verify conversions, preserve exceptions, and maintain a record of what changed. That work demanded the same care that matters in a data migration.

## Making the work maintainable after I left

I documented collection, metadata preparation, cataloging, tagging, scheduling, uploads, and verification in operating guides and a Music Director transfer handbook. [11]

The handoff aimed to teach the next person how to recognize a completed stage and what to do when something was ambiguous. A recording was not finished merely because a tool displayed a success message. The local file, catalog record, saved metadata, programming tags, and remote item needed to agree.

The accessible operational records describe an Excel-authoritative catalog with a synchronized SQLite copy. Separate handoff discussions emphasized keeping the successor's workflow approachable and centered on an Excel work folder. Those are related needs: the tooling can be structured, while the person inheriting it still needs clear, usable instructions.

This is relevant to engineering because maintainability includes people. A system is easier to support when its responsibilities, completion conditions, exceptions, and recovery steps are explicit.

## What was completed, adapted, or left unrealized

| Work or idea | Status supported by the records | What it demonstrates |
| --- | --- | --- |
| Music discovery, catalog work, tagging, uploads, and DJ support | Operational responsibilities, with documented procedures and completed work records. | Data quality, user support, consistency, and execution. |
| Local-band interviews | Completed interview work; Flamingos in the Tree is a named WPR example. Additional Holland Project interviews are part of my account, without an invented guest list. | Communication, production coordination, and community relationships. |
| Archive organization and import work | Separate documented organization and import passes, with exceptions retained. | Migration discipline, metadata design, and preservation. |
| Original separate-hosted React/WordPress architecture | Exact proposal rejected by ASUN on October 5, 2026. | Architecture planning and stakeholder negotiation. |
| Greater WPR infrastructure and deployment control | Could not proceed as originally requested; ASUN retained production authority. | Working within ownership and permission constraints. |
| WordPress-hosted React theme | Implemented and locally verified; production release not established by the reviewed records. | Full-stack development, adaptation, testing, and documentation. |
| Event discovery | Implemented with local mocked integration proof; live provider setup and release remained gated. | Data ingestion, classification, deduplication, and API boundaries. |
| Lightsail broadcast center | Proposed and designed; reported rejected/not allowed to proceed. | Systems design and translating creative goals into technical requirements. |
| Expanded live interviews through that center | Aspirational local-band programming, without concrete additional bookings. | Product thinking and identifying opportunities beyond the existing workflow. |

## How I would explain this experience for a technical role

> At Wolf Pack Radio, I combined operational responsibility with software development. As Music Director, I maintained music metadata and programming workflows, helped DJs resolve live technical problems, and contributed to local-band interviews. I also developed a WordPress/React website with a persistent audio player and an event-discovery pipeline. When the original hosting proposal was rejected, I adapted the architecture to fit the university's WordPress and deployment constraints. The experience taught me to build around real users, verify data across tools, document systems for handoff, and distinguish a working implementation from an approved production release.

### Connections to specific engineering work

| Experience | Transferable technical skill | Relevant role context |
| --- | --- | --- |
| Connecting files, Excel records, SQLite, and Radio.co | Data modeling, validation, reconciliation, and consistent state across systems. | Data engineering and backend systems. |
| Event-source normalization and classification | Ingestion pipelines, provider adapters, deduplication, date handling, and diagnostics. | Data platforms and integration engineering. |
| WordPress/PHP shell with React/TypeScript UI | Clear frontend/backend responsibilities and API contracts. | Full-stack and backend application development. |
| Persistent playback and reconnect behavior | State management, asynchronous work, resource lifecycle, and failure handling. | Application and platform engineering. |
| Live DJ troubleshooting | Problem isolation, user communication, and service restoration. | Technical support, implementation engineering, and operational software teams. |
| Archive work and exception records | Careful migration, identity preservation, verification, and traceability. | Data infrastructure and storage-related work. |
| Reworking the website after rejection | Adapting a design to hosting, access, accessibility, and ownership constraints. | Engineering in an existing organization. |
| Broadcast-center proposal | Requirements analysis, architecture, integration planning, and communicating tradeoffs. | Systems design, with proposal status made explicit. |
| Transfer handbook and operating guides | Runbooks, onboarding, clear acceptance criteria, and maintainability. | Every engineering team that inherits or operates software. |

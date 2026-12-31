## Overview

I built AI Workout Tracker to connect workout logging, progress feedback, and trainer–client workflows in a mobile and web application. Its source combines Ionic and Angular, a Firebase backend, AI-assisted structured workout entry, and MediaPipe pose analysis. Capacitor provides the native mobile bridge, and the repository also contains a SwiftUI watch application.

**This project led to my internship at ATLAS.** It gave me a concrete fitness application to discuss and a foundation for contributing across mobile interfaces, cloud services, and workout data. At ATLAS, I brought that experience into trainer-facing review tools, video-processing workflows, and workout-history comparisons.

[View the public repository](https://github.com/david-rd-iee/ai-workout-tracker)

## Learning to build—and taking the lead

Before this project, I had never built a web application. Learning Angular, Ionic, and Firebase while building something people could use was a huge learning opportunity: I had to understand how the interface, application logic, and backend fit together rather than learning each piece in isolation.

As the project progressed, I became the most active contributor in terms of pushing code and took on more of a leading role. I grew from learning the stack to helping drive implementation and move the project forward. That combination of technical growth and initiative became part of the foundation I brought to ATLAS.

## Origin and historical context

The source for this article is the existing `PROJECTS/ai-workout-tracker/` repository. It retains its original folder name and public GitHub identity under `david-rd-iee`; this portfolio entry does not create a renamed copy or a new repository under another account.

This account describes the current source at [revision 7261500](https://github.com/david-rd-iee/ai-workout-tracker/tree/7261500136ceb64a7fd60649ead5a20f38084cd8). That source has continued to evolve. Its current trainer, payment, group, and video features should not all be interpreted as features completed before the internship. The connection to the internship is my career history; the implementation details below are grounded in the retained code.

**Historical artifacts:** the repository retains earlier home-page alternatives, including `original-home.html`, `original-home.scss`, `home-html-main-version.html`, and `home-main-version.ts`, alongside older diagrams and documentation. They provide design history rather than an authoritative map of the active application. The current workout-event documentation and shared models are the better starting point for tracing the logging flow. No historical artifacts or runtime data were moved or removed for this portfolio entry.

## Architecture

![AI Workout Tracker architecture: the Ionic and Angular app uses authenticated Firebase functions to save canonical workout events in Firestore. Event triggers derive statistics and summaries. MediaPipe analyzes video on the client and uploads recordings, overlays, and pose data to Cloud Storage with Firestore metadata.]({{image}} "vfd-diagram")

[Open the accessible SVG architecture diagram](/project-assets/ai-workout-tracker/ai-workout-tracker-architecture.svg)

### From conversation to a durable workout record

1. Angular's `WorkoutWorkflowService` coordinates the conversation, session formatting, estimator preparation, and the state displayed by the workout page.
2. `WorkoutChatService` calls Firebase functions. The backend uses OpenAI to turn workout messages into structured session information; an AI response is not itself a saved workout.
3. The authenticated `completeWorkoutEvent` callable normalizes the submitted event, rejects an empty workout, and writes a canonical record at `users/{uid}/workoutEvents/{eventId}`.
4. The callable returns after that record is persisted. `onWorkoutEventCreated` derives user statistics, score aggregates, trainer summaries, chat summaries, and estimator workout logs asynchronously.
5. Workout history reads the canonical events. Shared TypeScript models and adapters connect the frontend and backend representations.

The distinction between saving the event and updating its derived views matters: a successful save does not mean every downstream summary is already refreshed. The source also creates a new document ID for each completion request; this article does not claim that repeated client submissions are automatically deduplicated.

### Video and structured pose data

The client-side `VideoAnalysisService` loads MediaPipe PoseLandmarker, extracts body landmarks, calculates joint-angle information, and renders a pose overlay. Its upload flow compresses the recording, uploads video and overlay assets, writes separate landmark and joint-angle JSON files, and stores a trainer–client analysis record in Firestore.

Cloud Storage holds the larger objects, while Firestore records their identity and references. The implementation explicitly records when an overlay is a fallback rather than a successful pose rendering. These are useful distinctions for a trainer reviewing the result; a present video file is not proof of successful pose analysis.

This repository's browser-side analysis and upload flow is distinct from the later ATLAS backend overlay-processing pipeline described below. Pose geometry and calorie estimates are application features, not evidence of clinical accuracy or validated exercise-form assessment.

### The mathematics behind joint-angle analysis

The pose-analysis code turns three detected landmarks into a joint angle using the dot product. For an elbow, let $A$ be the shoulder, $B$ the elbow, and $C$ the wrist. The two vectors start at the joint:

$$
\begin{aligned}
\mathbf{u} &= (A_x-B_x,\ A_y-B_y) \\
\mathbf{v} &= (C_x-B_x,\ C_y-B_y) \\
c &= \operatorname{clamp}\!\left(\frac{\mathbf{u}\cdot\mathbf{v}}{\|\mathbf{u}\|\,\|\mathbf{v}\|},-1,1\right) \\
\theta_{\mathrm{degrees}} &= \frac{180}{\pi}\arccos(c)
\end{aligned}
$$

The dot product measures how closely the two limb segments align. Dividing by their lengths removes the effect of vector magnitude, and the inverse cosine converts that ratio into an angle. Perpendicular segments give $90^\circ$; a straight joint gives $180^\circ$. Tracking the angle across video frames produces the joint-angle series used by the analysis.

In `VideoAnalysisService.calculateJointAngle()`, the cosine is clamped to $[-1,1]$ to protect against floating-point rounding outside the domain of `acos`. Missing landmarks or zero-length vectors return no angle; valid results are rounded to two decimal places. The calculation uses the landmarks' two-dimensional $x,y$ coordinates, so it describes the projected pose rather than a calibrated three-dimensional anatomical measurement.

**Source:** [Joint-angle calculation and frame metrics](https://github.com/david-rd-iee/ai-workout-tracker/blob/7261500136ceb64a7fd60649ead5a20f38084cd8/src/app/services/video-analysis.service.ts#L560-L649).

### Other application surfaces

The source includes account and trainer relationships, chat, scheduling, leaderboards, group competitions, exercise estimators, Stripe checkout functions, and a native watch app. They show the breadth of the application, but this article focuses on the workout and media data paths rather than claiming every integration has been verified in production.

## What I brought to ATLAS

| Foundation from this project | How I applied it during the internship |
| --- | --- |
| Angular services, Ionic screens, and Capacitor integration | Working within the mobile application's conventions and connecting features to the Angular trainer dashboard. |
| Firebase authentication, records, storage objects, and callable functions | Building authenticated submission workflows with ownership checks, durable metadata, and explicit processing states. |
| Exercise recordings, pose landmarks, overlays, and structured analysis files | Contributing to video submission and review, including an event-driven FFmpeg overlay pipeline and pose-data delivery. |
| Workout sessions, history, summaries, and shared TypeScript contracts | Building a post-workout recap with historical exercise matching, reusable volume calculations, unit conversion, and explicit missing-data states. |
| Coordinating asynchronous frontend and backend operations | Tracking derived assets and synchronizing review messages, thumbnails, and submission records across application surfaces. |

The progression was from building a fitness application to contributing within a shared product architecture. At ATLAS, I worked on how clients submit recordings, how trainers review them, and how workout history becomes useful feedback. That expanded my experience with document modeling, event-driven processing, access validation, and reusable data transformations.

These are transferable engineering skills and related domain experience. This article does not establish that a particular file was copied from this repository into ATLAS or that I authored every subsystem in the current repository.

[Read the ATLAS internship account](/pages/jobs/atlas), including the source-based explanations of overlay processing, pose replay, and workout-review calculations.

## Languages and tooling

**TypeScript, HTML, SCSS, JavaScript, Swift, and Ruby**. TypeScript covers the application and functions; HTML and SCSS provide templates and styling; JavaScript appears in tooling and tests; Swift implements native iOS/watch code; Ruby supports CocoaPods configuration. 

### NoProgressForNow
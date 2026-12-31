## What the role meant to me

![Atlas logo]({{image}} "vfd-logo")
At Atlas, I worked on the systems that connect a client's workout activity to useful feedback for both the client and their trainer. My full-stack work crossed the Ionic/Angular mobile application, the Angular trainer dashboard, and a shared Firebase backend. The most valuable part of that experience was learning how to move, organize, transform, and serve data across those boundaries.

The interface was where people experienced the result, but much of the work happened underneath it: associating uploaded assets with the correct records, enforcing trainer–client access, tracking asynchronous processing, storing pose data, and turning workout history into meaningful comparisons. Those responsibilities strengthened my interest in backend development, cloud services, and data engineering.

React is my main frontend framework, including for this portfolio and Git for Music. Atlas gave me an opportunity to apply the same engineering habits in Angular and Ionic: understand the existing architecture, learn its conventions, separate business logic from presentation, and follow the data through the entire feature. I became productive in a different framework while also learning Firebase's document-oriented data model and cloud execution model.

## My backend and cloud work

### Working across a shared Firebase backend

Atlas's mobile app and trainer dashboard rely on a common backend. My work connected TypeScript application services to Firebase Authentication, Cloud Firestore, Cloud Storage, and Cloud Functions. Each service had a different responsibility, and the feature needed them to agree.

| Technology | Role in the features I worked on | Engineering experience |
| --- | --- | --- |
| Firebase Authentication | Establish the identity of the client or trainer making a request. | Authenticated backend operations and user-specific access. |
| Cloud Firestore | Store submission identity, ownership, processing state, review information, and references to media assets. | NoSQL document modeling, application queries, and state transitions. |
| Cloud Storage | Hold original recordings, pose-data files, overlays, thumbnails, and review artifacts. | Object organization, upload workflows, and derived assets. |
| Cloud Functions | Initialize uploads, react to stored objects, process media, serve submission data, and synchronize review messages. | Callable APIs, event-driven processing, validation, and asynchronous integration. |
| TypeScript and Node.js | Implement backend behavior and data contracts. | Typed application logic and testable service boundaries. |

This was hands-on Firebase cloud development. I worked with the relationship between authentication, database records, object storage, and function execution rather than treating Firebase as a single database connection.

### Modeling the relationship between records and files

A video submission was more than a file upload. It needed an identity, a client, a trainer, a processing state, and references to its associated assets. The submission record linked the workflow together while larger media and pose-data files lived in object storage.

The upload initialization implementation authenticates the caller, validates required fields, checks the trainer–client relationship, creates a Firestore submission record, and returns a resumable upload session. Storage paths connect the client and submission IDs to the corresponding assets.

This work exposed an important data-modeling problem: a database record and its storage objects have related lifecycles, but they are separate resources. A submission can exist before an upload finishes, and one derived asset can still be processing after the original recording is available. Explicit status and asset references make those intermediate states understandable to the application.

## The video analysis and review pipeline

### From exercise recording to structured data

I worked on the workflow that lets clients submit exercise recordings and trainers review them with pose overlays and annotations. It spanned capture and upload on mobile, processing in Firebase, and review in the trainer dashboard.

The mobile capture implementation uses MediaPipe pose landmarks to produce structured information alongside the recording. That includes pose frames and live movement metrics. The original video, skeleton overlay, and pose-data file have related purposes, but they are different representations of the same exercise session.

From a data-engineering perspective, this is a useful example of handling heterogeneous data: video for visual review, structured pose data for replay and analysis, and document metadata for ownership, status, and discovery.

### Event-driven media processing

My Firebase work included an FFmpeg pipeline for removing the solid background from a recorded pose overlay and producing a transparent overlay for review. A second-generation Cloud Storage trigger starts that work when the relevant overlay object is finalized.

The implementation does more than invoke a media command. It checks the submission path and record, tracks processing state in Firestore, distinguishes relevant object generations, and marks processed output so that writing the resulting object does not keep triggering the same transformation. Temporary processing files are handled as part of the workflow.

The trigger also has explicit CPU, memory, concurrency, timeout, and instance settings. That made cloud resource configuration part of the feature: processing a video has different execution needs from returning a small document.

The resulting engineering pattern is broadly useful:

1. Accept and identify an incoming asset.
2. Associate it with a durable application record.
3. Validate whether the event should be processed.
4. Transform the asset asynchronously.
5. Store the derived result and update its state.
6. Make that state available to downstream consumers.

This experience is relevant to event-driven data pipelines, especially where a workflow combines large objects with smaller metadata records.

### Serving pose data and review results

The backend includes a callable that verifies submission access, reads the stored pose-data file, and returns a centered ten-second replay window. It accepts several supported JSON shapes and checks numeric metadata such as frame rate and frame count before building the response.

The smaller response lets review clients request the replay data they need without downloading the full pose file themselves. The current server implementation still reads the stored JSON; this is response windowing rather than a claim of indexed or partial object reads.

I also worked on persisting trainer review artifacts and synchronizing review messages and thumbnails into chat. That connected the review workflow to another application surface while preserving the submission as the shared point of reference.

These tasks combined data delivery, access checks, derived assets, and consistency across records. They gave me practical experience with the problems that occur after the initial ingestion succeeds.

## Turning workout history into useful analytics

### A recap built from existing records

I developed a post-workout review experience that combines streak information, the existing Atlas adherence score, and comparisons with previous exercise performance. The presentation follows a story-style sequence, but its foundation is a data transformation: load source records, resolve comparable history, calculate metrics, and assemble a consistent view model.

The review builder coordinates program, streak, and adherence data. Dedicated services and helpers handle metric selection, exercise-volume calculations, and review-session state. That separation keeps the interface from becoming the place where retrieval, comparison rules, and presentation logic are all mixed together.

The review uses the existing streak and adherence systems. My contribution was to integrate their data into the review journey and build the comparison and presentation flow around it.

### Finding a meaningful historical comparison

A current exercise is only useful to compare with a relevant historical exercise. The implementation uses assigned-program workout history, prefers explicit exercise linkage such as `linkedGroupId`, and falls back to exact normalized exercise names when the linkage is absent.

This is an entity-matching problem in an application setting. The system needs to decide which earlier record represents the same activity before a numerical difference can mean anything. That required attention to identity and matching rules alongside the arithmetic.

### Calculating metrics consistently

The exercise-volume helper centralizes calculations and comparison states. Its implementation handles different exercise representations, including weightlifting and cardio, and converts supported units when comparing results. It also distinguishes a first-time exercise, unavailable data, unchanged performance, and an improvement.

For weightlifting, the calculation aggregates set-level work, using weight and repetitions where those values are available. The helper prefers working sets and falls back to the available sets when no working sets are present. Separate summaries calculate set counts and average repetitions and weight.

These details matter because an attractive metric can still be wrong if the underlying records use different units, lack a usable baseline, or represent different exercises. I worked on the rules that make the comparison useful before presenting it to the client.

### Separating source data from product presentation

The review emphasizes positive progress. That is a presentation rule applied to calculated comparisons, rather than a reason to alter the original workout records. Review-session state is held in memory and cleared when the user exits; the story frames are derived from underlying records rather than stored as a new permanent record for every screen.

This gave me experience building an application analytics layer: preserve source information, calculate reusable results, and select the information appropriate for a particular user experience.

## Mathematical concepts used in the implementation

The equations below describe the Atlas source reviewed for this page. They connect the visible features to the transformations, geometry, and state rules underneath them. As in Git for Music, each section explains the purpose of the calculation and its implementation limits.

### Set aggregation and exercise volume

**Purpose:** reduce set-level workout records to a comparable exercise-volume value.

Let $S$ be the recorded sets and $S_w$ the sets whose type is not `warmup`. The exercise-volume helper selects:

$$
\begin{aligned}
S_w &= \{s\in S:s.\mathrm{setType}\ne\mathrm{warmup}\} \\
S_c &= \begin{cases}S_w,&|S_w|>0\\S,&\text{otherwise}\end{cases} \\
V_s &= r_s\,\widetilde{w}_s \\
V_{\mathrm{dropset}} &= \sum_{d\in D_{\mathrm{valid}}}r_d\,\widetilde{w}_d \\
V_{\mathrm{exercise}} &= \sum_{s\in S_{\mathrm{valid}}}V_s
\end{aligned}
$$

Here $r$ is the repetition count, $\widetilde{w}$ is weight converted to the exercise's selected unit, and $S_{\mathrm{valid}}$ contains the selected sets with usable contributions. Dropsets sum their valid individual drops. A contribution requires positive repetitions and positive, convertible weight. Repetitions prefer `actualReps`, then `targetReps`, then `maxReps`; consequently, missing actual values can fall back to planned values.

Pure bodyweight sets do not receive an invented body mass. If no usable contribution exists, the helper returns an unavailable value rather than presenting zero as a measured result. This is training volume in weight-times-repetitions, not physical work in joules: the calculation does not include displacement or gravity.

**Source:** `atlas/src/app/services/workout-review/exercise-volume.helper.ts`.

### Unit normalization and dimension-aware comparison

**Purpose:** bring compatible measurements onto the same scale before comparing workout history.

$$
\begin{aligned}
w_{\mathrm{lb}} &= 2.2046226218\,w_{\mathrm{kg}} \\
w_{\mathrm{kg}} &= \frac{w_{\mathrm{lb}}}{2.2046226218} \\
d_{\mathrm{m}} &= \begin{cases}d,&\mathrm{meters}\\1000d,&\mathrm{kilometers}\\1609.344d,&\mathrm{miles}\end{cases} \\
t_{\mathrm{s}} &= 60t_{\mathrm{minutes}}
\end{aligned}
$$

Weight conversion applies within the volume calculation and when aligning a previous volume to the current unit. Cardio prefers a positive distance and converts it to meters. If no positive distance exists, it can use duration converted from minutes to seconds. A positive distance with an unknown unit returns unavailable rather than falling through to duration.

The application calls these results “volume,” but a distance, a duration, and a weight-times-repetitions total remain different quantities. The comparison helper returns no aligned value for incompatible dimensions. This is a data-quality boundary: a number is not comparable merely because it is numeric.

**Source:** `atlas/src/app/services/workout-review/exercise-volume.helper.ts`.

### Aggregates, deltas, and positive metric selection

**Purpose:** turn current and historical records into a small set of useful progress indicators.

The dedicated metric selector aggregates repetitions, maximum weight, and volume for each exercise:

$$
\begin{aligned}
R &= \sum_{s\in S}r_s \\
W_{\max} &= \max(0,w_1,\ldots,w_n) \\
V &= \sum_{s\in S}r_sw_s \\
\Delta R &= R_{\mathrm{current}}-R_{\mathrm{previous}} \\
\Delta W &= W_{\max,\mathrm{current}}-W_{\max,\mathrm{previous}} \\
\Delta V &= V_{\mathrm{current}}-V_{\mathrm{previous}} \\
M_+ &= \{m:\Delta m>0\} \\
\mathrm{cards} &= \operatorname{take}_3\!\left(\operatorname{sort}_{\mathrm{priority}}(M_+)\right)
\end{aligned}
$$

Priority is weight, then repetitions, then volume. This is category ordering, not a statistical ranking by effect size. The selector prefers history from the same workout name, falls back to other history for that exercise, and sorts candidate date strings descending. When no positive metric exists, it produces a completion card without inventing a numerical improvement.

There are two related calculation paths. The selector above directly aggregates its supplied weights; it does not perform the volume helper's unit conversion or warmup filtering. The newer exercise-volume comparison helper normalizes volume and distinguishes `first-time`, `unavailable`, `improved`, `same`, and `positive-neutral` states. Its separate average-weight summaries do not convert mixed units before averaging, so normalized volume should not be confused with a guarantee that every summary metric is unit-normalized.

These implementation differences show why reusable, consistent transformation rules matter. Filtering a negative delta from the recap changes the presentation, not the underlying workout record.

**Sources:** `atlas/src/app/services/workout-review/positive-metric-selector.service.ts` and `exercise-volume.helper.ts`.

### Vector geometry and joint-angle measurement

**Purpose:** calculate a live elbow angle from detected pose landmarks.

For shoulder $A$, elbow $B$, and wrist $C$, the capture service uses their two-dimensional image coordinates:

$$
\begin{aligned}
\mathbf{u} &= (A_x-B_x,A_y-B_y) \\
\mathbf{v} &= (C_x-B_x,C_y-B_y) \\
\mathbf{u}\cdot\mathbf{v} &= u_xv_x+u_yv_y \\
\|\mathbf{u}\| &= \sqrt{u_x^2+u_y^2} \\
c &= \operatorname{clamp}\!\left(\frac{\mathbf{u}\cdot\mathbf{v}}{\|\mathbf{u}\|\|\mathbf{v}\|},-1,1\right) \\
\theta_{\mathrm{degrees}} &= \frac{180}{\pi}\arccos(c)
\end{aligned}
$$

Clamping protects `acos` from small floating-point excursions outside its domain. Missing landmarks and zero-length vectors return no angle. The live metric uses right shoulder, elbow, and wrist landmark indices 12, 14, and 16.

Although captured landmarks include a depth coordinate, this calculation uses only $x$ and $y$. It measures the projected image-plane angle, not a calibrated three-dimensional anatomical angle. MediaPipe supplies the landmarks; this formula is the application logic that interprets them.

**Source:** `atlas/src/app/services/video/pose-capture.service.ts`, `_computeAngle()`.

### Hysteresis and repetition counting

**Purpose:** count a bend-and-return cycle without counting every frame as a new repetition.

Let $q_t$ be the current `up` or `down` state and $N_t$ the repetition count. Recording starts in `up` with a count of zero. For a valid measured angle:

$$
\begin{aligned}
q_{t+1} &= \begin{cases}
\mathrm{down},&q_t=\mathrm{up}\land\theta_t<90^\circ\\
\mathrm{up},&q_t=\mathrm{down}\land\theta_t>160^\circ\\
q_t,&\text{otherwise}
\end{cases} \\
N_{t+1} &= N_t+\mathbf{1}\!\left[q_t=\mathrm{down}\land\theta_t>160^\circ\right]
\end{aligned}
$$

The two thresholds create hysteresis: an angle between 90 and 160 degrees preserves the previous state. A repetition is counted only after entering `down` and returning above 160 degrees. Equality at either threshold does not trigger a transition; an unavailable angle leaves state and count unchanged.

This is a deterministic right-elbow counter. It does not establish an exercise-independent repetition detector, a learned form score, or a medical assessment.

**Source:** `atlas/src/app/services/video/pose-capture.service.ts`, `_updateLiveMetrics()`.

### Discrete sampling and centered replay windows

**Purpose:** return approximately ten seconds of pose frames to a review client.

Let $f$ be frames per second, $F$ the resolved frame count, and $K$ the parsed frame array:

$$
\begin{aligned}
W &= \min\!\left(F,\max(1,\operatorname{round}(10f))\right) \\
s &= \operatorname{clamp}\!\left(\operatorname{round}\!\left(\frac{F-W}{2}\right),0,F-W\right) \\
K_{\mathrm{returned}} &= K[s:s+W] \\
T_{\mathrm{nominal}} &= \frac{W}{f}
\end{aligned}
$$

The code uses start index zero when the frame count or window length is nonpositive, or when the window covers the recording. Frame rate comes from the parsed pose file, then submission metadata, with a 30-fps fallback. Frame count similarly prefers file metadata, submission metadata, and finally array length. The slice is end-exclusive, and the returned array can be shorter than $W$ if metadata overstates the actual number of frames.

At 30 fps, a sufficiently long recording yields a nominal 300-frame window. The server still reads and parses the full JSON object; the window bounds the returned payload, not server-side object I/O. The calculation assumes a frame-rate-based timeline rather than resampling irregular frame timestamps.

**Source:** `atlas-firebase/functions/src/video-submissions/get-keypoints-window.ts`.


## Adapting from React to Angular and Ionic

I mainly use React in my own work, including this website and Git for Music. At Atlas, I adapted to Angular's services, dependency injection, components, signals, and the application's RxJS-based data flows. Ionic and Capacitor added mobile concerns such as camera permissions and differences between browser playback and iPhone WebView behavior.

The transferable skill was learning the system's conventions and working within them. I kept data retrieval and business rules in services, used interfaces to describe feature data, and let components focus on displaying that information and handling interaction.

My broader experience follows the same pattern. Stephen Gould gave me experience with Python pipelines, a traditional SQL environment, and data warehousing in the Microsoft ecosystem. Atlas expanded that experience into Firebase, document-oriented storage, and event-driven cloud functions. Git for Music extended it into PostgreSQL and Prisma alongside a React/Next.js application.

That progression reflects how I approach unfamiliar technology: learn the data model and execution model, understand the existing boundaries, and apply sound engineering practices in the tools the project uses.

## Testing, documentation, and maintainability

The Atlas repositories contain unit and integration test files for video-submission operations, overlay processing, frontend review services, and the workout-review journey. The backend processing tests exercise storage and Firestore behavior with controlled dependencies; the feature documentation records historical verification and known environment limitations.

I also maintained feature documentation, shared interfaces, implementation notes, and directory-level descriptions. In a feature spread across mobile, desktop, and backend repositories, that documentation helps the next developer locate the source of a value and understand which layer owns a particular behavior.

For this account, I reviewed the source, documentation, and Git history. I did not run a new application test suite or verify the live production environment.

## How this connects to data engineering

| Atlas work | Data-engineering connection |
| --- | --- |
| Video, overlay, pose-data, and metadata ingestion | Handling multiple data formats and connecting objects to durable records. |
| Cloud Storage triggers and Cloud Functions | Event-driven transformation and asynchronous processing. |
| Submission ownership, paths, and processing states | Data identity, document modeling, and lifecycle tracking. |
| Processed-output markers and generation checks | Guarding against repeated work and processing the wrong object version. |
| Workout-history matching | Resolving comparable entities before calculating metrics. |
| Exercise-volume helpers and unit conversion | Reusable transformations, consistent units, and explicit missing-data behavior. |
| Review messages, thumbnails, and submission artifacts | Keeping related application surfaces synchronized. |
| Shared TypeScript contracts and backend validation | Clear data boundaries and more maintainable integrations. |
| Adapting across Firebase, SQL, and PostgreSQL | Learning different storage and execution models while preserving engineering discipline. |

## How I would explain this experience for a technical role

At Atlas, I developed backend and data-focused features across an Ionic/Angular mobile app, an Angular trainer dashboard, and a shared Firebase backend. My work included authenticated video uploads, Firestore submission records, Cloud Storage assets, Cloud Functions, FFmpeg-based overlay processing, pose-data delivery, and review-message synchronization. I also built a workout recap that combines existing streak and adherence data with historical exercise comparisons and reusable volume calculations. React is my main frontend framework, so Atlas also demonstrates my ability to learn a different stack and contribute across its application and cloud layers.

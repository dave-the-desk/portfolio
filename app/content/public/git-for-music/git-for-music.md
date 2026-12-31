## Overview

I built Git for Music to help musicians collaborate on song demos without losing earlier ideas. Inspired by Google Drive and Git, it combines project organization with a browser-based digital audio workstation (DAW) for recording, uploading, and editing tracks.

Musicians can collaborate in realtime or work asynchronously, explore branches, and revisit previous versions. Original audio stays unchanged, and reverting creates a new version that preserves the project’s history.

## Snakes on Tape

I developed Snakes on Tape as the production version of Git for Music, bringing the platform into a branded application for music collaboration.

[Visit Snakes on Tape](https://staging.snakesontape.studio/login?next=%2F)

## Architecture

The project uses a pnpm monorepo with a Next.js application and shared packages for database access, server logic, and TypeScript contracts. PostgreSQL and Prisma manage application data, while MinIO provides S3-compatible storage for audio assets. Realtime messages carry editing operations and collaboration updates; audio files remain in object storage.

![Git for Music architecture showing the browser, Next.js application, server services, shared contracts, Prisma, PostgreSQL, and MinIO.]({{image}} "vfd-diagram")

[Open the scalable architecture diagram](/project-assets/git-for-music/git-for-music-architecture.svg)

## What I would improve

My next architectural improvement would be to break the main DAW component into smaller pieces with clearer responsibilities. I would keep rendering and user interaction in React components and move more editing behavior into a dedicated folder of TypeScript modules, organized around timeline operations, playback, recording, and collaboration.

That separation would make the editor easier to navigate, let me test more logic independently of the interface, and make future features easier to add.

## Technical reference

This technical reference explains which parts of Git for Music became Snakes on Tape Studio, how the application works, how each repository validates and delivers changes, and which mathematical concepts support the implementation. It is intended for portfolio readers and technical reviewers familiar with basic web development and algebra.

| Document control | Value |
|---|---|
| Status | Source-based reference; hosted deployment status is not independently verified |
| Inspected | 2026-12-30 |
| Public repository | `git-for-music`, checkout `f2ce839` (v1.0.3) |
| Product repository | `snakes-on-tape-studio`, checkout `e83e221`, branch `feat/per-track-tempo-detection-and-correction` |
| Scope | Inherited core, downstream changes, committed CI, documented CD, first-party mathematical algorithms, and delegated codec concepts |
| Evidence boundary | Local source and Git history, including existing uncommitted documentation; no remote infrastructure inspection |

## What moved from Git for Music into Snakes on Tape

Snakes on Tape is a downstream application built on the public Git for Music codebase. It inherited an existing collaboration and audio-editing system, then added product identity, hosted authentication, deployment support, and audio-processing functionality. It is more than a branding change, but it also did not replace the DAW core with an unrelated implementation.

### Inherited subsystems

| Taken from Git for Music | What it does in Snakes on Tape | Main source locations |
|---|---|---|
| pnpm monorepo and package boundaries | Keeps the Next.js application, database, server domain, and shared contracts together | `src/`, `packages/db/`, `packages/server/`, `packages/shared/` |
| Group → project → demo organization | Organizes collaborators and their recordings into workspaces | `src/app/pages/groups/`, `packages/db/prisma/schema.prisma` |
| Browser DAW and editor orchestration | Connects timeline, transport, recording, upload, comments, and history | `src/app/pages/groups/demo/components/daw/DemoDawClient.tsx` |
| Client engines and local state | Handles playback, ingest, export, editing, caching, synchronization, and optimistic state | `src/app/lib/daw/engine/`, `state/`, `utils/`, `rendering/` |
| Non-destructive clip model | Stores source ranges, placement, gain, fades, and source identity instead of overwriting recordings | `utils/segments.ts`, Prisma `TrackVersion` and `Segment` models |
| Version history and branching | Preserves alternate ideas, track-version snapshots, parent relationships, and reverts | `packages/server/app/lib/daw/server/versioning.ts`, `commands/`, `versions/` |
| Durable accepted-operation stream | Orders edits, detects conflicts, supports replay, and reconciles clients after reconnect | Server `command-api.ts`, `commands/`, `conflict-rules.ts`, client `project-sync-engine.ts`, `operation-reducer.ts` |
| Metadata-only realtime collaboration | Sends accepted operations, presence, transport, and version-tree updates without broadcasting audio blobs | `realtime-gateway.ts`, client synchronization engine |
| Storage and processing contracts | Separates uploaded media from database metadata and supplies extension points for derived work | Server `assets/`, `jobs/`, `extensions/`; shared storage and queue contracts |
| Prisma schema and migrations | Persists memberships, permissions, demos, versions, segments, operations, assets, and jobs | `packages/db/prisma/` |
| Typed configuration and product bindings | Gives the downstream a place to bind storage, feature flags, branding, and providers | `packages/shared/src/config/`, `src/app/product/` |
| Regression coverage and five-job CI structure | Validates lint, types, unit behavior, integration behavior, and builds | `.github/workflows/ci.yml`, package scripts and source-adjacent tests |

The inherited surface has downstream modifications; this table describes architectural lineage, not a claim that every current file is byte-identical. Compare the [public baseline][baseline], [downstream divergence record][divergence], and [current schema][schema].

### Release history verified in Git

| Upstream release | Content brought downstream | Integration evidence |
|---|---|---|
| v1.0.0 (`2f6c482`) | Public DAW/server/shared/database baseline, typed configuration, extension points, CI, release boundary | Common baseline recorded in the integration ledger |
| v1.0.1 (`2305215`) | Track identity/name fixes, exclusive solo behavior, removal of unused project placeholders, cross-track clip movement and source provenance, additive migrations, regression tests | Tag merge `b7b7bf8`, downstream integration `82dac79` |
| v1.0.2 (`4ffb248`) | Version-history rail sizing/containment and initial-scroll stability | Tag merge `7810b67`, downstream integration `2547838` |
| v1.0.3 (`f2ce839`) | Canonical persisted-segment normalization across bootstrap, cache, replay, reconnect, history, and rendering; rejection of invalid geometry | Tag merge `118715a`, feature merge `5b1b12b`, dated 2026-08-04 |

Local checks established that v1.0.3 is an ancestor of the inspected downstream `HEAD`, but is **not** an ancestor of local `staging` or `main`. The integration ledger records v1.0.2 on `staging` and v1.0.0 on `main`. A package version of `1.0.3` does not prove that every deployed branch includes v1.0.3.

Downstream reconciliation kept its own theme, Supabase identity checks, source-track waveform lookup, and noise-reduction provenance while accepting upstream behavior fixes. See the [upstream integration ledger][upstream].

### What Snakes on Tape added or replaced

- **Identity:** Supabase Auth replaces upstream application-managed cookie/password authentication. Verified Supabase identity maps to an active application user in PostgreSQL. Application permissions remain application data. Invite lifecycle, account administration, password recovery, and environment-dependent signup policy are downstream concerns.
- **Brand and interface:** Snakes on Tape branding, charcoal/orange design tokens, reusable `ui-*` classes, icons, track-gain controls, and adaptive desktop/tablet/mobile layouts.
- **Hosted deployment:** Railway web/database infrastructure, Cloudflare R2 object storage, Supabase configuration, liveness checks, platform-supplied ports, and deployment documentation.
- **Noise reduction:** A separate worker, durable jobs, compatible-worker readiness, retry/cleanup rules, derived WAV and waveform artifacts, captured-parent version completion, cross-process events, metrics, and acceptance coverage.
- **Additive schema changes:** Supabase identity/user/invite state plus noise-reduction contracts, retry state, and worker claim/readiness metadata. Historical divergence notes listing three auth migrations do not enumerate all later migrations.

The provider surface is an extension mechanism, not evidence of a paid subscription implementation: current product bindings still use no-op analytics and billing providers. Sources: [product bindings][providers], [identity validation][identity], [worker entrypoint][worker-entry], and [schema][schema].

## How the application works

### Workspace and editing flow

1. A user authenticates, then opens a group, project, and demo. The server checks application access and loads the relevant checkout/snapshot.
2. `DemoDawClient` initializes local state. `ProjectSyncEngine` reconciles cached state with server bootstrap and subscribes to server-sent events (SSE).
3. Recording/upload creates an audio asset and track-version metadata. Original media stays in object storage; source ranges and timeline placement stay in PostgreSQL and client state.
4. A clip edit creates a domain operation. The client can show optimistic feedback while the server validates identity, access, input, target state, and relevant concurrent edits.
5. The server durably accepts an operation with an operation sequence. Clients apply accepted operations through the reducer. Timeline and version-history rendering use the resulting local state.
6. On reconnect, the client asks for the operation tail after its last seen sequence. If replay is insufficient, the server requests rebootstrap. Cached/pending changes are reconciled with authoritative state.
7. Playback reads source audio and applies clip/track gain, linear fades, pan, and tempo-relative playback. Export mixes decoded samples and encodes the result as MP3.

Version history is an application-level graph of demo and track versions. It does not mean the app runs Git over audio files or merges compressed audio as text. Revert preserves history by producing a new version. Not every ordinary edit necessarily advances the version head: both CI configurations explicitly disable ordinary-edit head advancement.

See [realtime architecture][realtime], [DAW library reference][daw-reference], [playback][playback], and [export][export].

### Noise-reduction flow

1. The API validates the target clip, access, supported media, configured project scope, capacity, and compatible-worker readiness. It captures immutable source identity/range and the intended parent version.
2. PostgreSQL stores a `PENDING` job. The standalone worker polls and claims eligible work with claim/lease metadata; transient queue transport is not the durable job authority.
3. The worker reads the source. PCM WAV is decoded locally; supported browser-recording containers use the pinned FFmpeg decoder. It selects the requested source range.
4. The DSP removes per-channel DC offset, analyzes overlapping frequency windows, estimates a noise profile, applies smoothed spectral attenuation with transient protection, and reconstructs audio.
5. Attenuation-only RMS and estimated true-peak guards bound the output. The worker writes a derived 24-bit WAV and waveform peaks, verifies stored output, and completes the job transactionally.
6. Successful changed audio creates a child of the captured parent version with source provenance. Eligible followers advance only when they are following that exact parent. Pinned, unrelated, or concurrently moved checkouts remain unchanged.
7. Completion publishes metadata through the Redis-backed realtime bus to web/SSE clients. Durable operations provide recovery if transient delivery is missed. Negligible measured improvement can finish as `COMPLETED_NO_CHANGE` without a new audio version.

Noise reduction does not overwrite the source recording or perform loudness normalization. Bypass uses preserved original-source provenance. Sources: [DSP worker][dsp], [completion][completion], [readiness][readiness], [worker entrypoint][worker-entry], and [realtime architecture][realtime].

## CI/CD in both repositories

### Continuous integration

Both repositories contain one GitHub Actions workflow, `.github/workflows/ci.yml`. Each grants read-only repository-content permission, cancels older runs for the same workflow/ref, uses Ubuntu runners, installs pnpm 10.33.0, selects Node from `.nvmrc` (22.21.1 in both inspected checkouts), and installs from the frozen lockfile with install scripts disabled. Jobs needing Prisma explicitly generate its client.

| Concern | Git for Music | Snakes on Tape |
|---|---|---|
| Push triggers | `main` | `staging`, `main` |
| Pull-request triggers | Pull requests without a target-branch filter | Pull requests targeting `staging` or `main` |
| `lint` — 15 min | `pnpm lint` across web/server/shared/database | Same aggregate command |
| `typecheck` — 20 min | Generate Prisma; `pnpm typecheck` | Same sequence |
| `unit` — 30 min | PostgreSQL 16 + Redis 7 services; Prisma generation; `pnpm test` | Same services; expanded aggregate suite |
| `integration` — 45 min | PostgreSQL + Redis; migrations; MinIO container/bucket/CORS; `pnpm test:integration` | Same service family; migrations; MinIO CORS/infrastructure test; PostgreSQL suite; explicit noise-reduction PostgreSQL/MinIO Vitest integration |
| `build` — 30 min | Production-mode Next.js build after Prisma generation | Same build gate |

These five jobs have no `needs` chain: they can run independently. The build job is a build check, not a deployment job or a published container image. No browser E2E job is declared; Snakes on Tape has a separate `test:e2e` command that this workflow does not invoke.

`pnpm test` differs between repositories. Upstream runs server, web unit, and web interaction suites. Downstream also includes database tests and local-development/tooling checks. Its focused noise-reduction integration sets `REQUIRE_NOISE_REDUCTION_INTEGRATION=1`; the infrastructure step sets `RUN_DOCKER_INTEGRATION_TESTS=1`. Upstream still sets `RUN_INTEGRATION_TESTS=1`; downstream does not use that workflow variable. These declarations describe intended execution, not proof of passing hosted runs.

Sources: [public workflow][public-ci], [product workflow][product-ci], [public scripts][public-package], [product scripts][product-package].

### Git for Music delivery and releases

Stable public releases are tagged from `main`; v1.0.3 is the latest release identified in the inspected source. CI validates the public core for self-hosting and downstream use. The committed workflow does **not** automatically deploy a public service, publish a container, create GitHub releases, or push npm packages.

A Dockerfile and Docker Compose provide build/runtime infrastructure. The upstream Dockerfile still uses Node 20 and a fixed port 3000, whereas its current `.nvmrc` selects Node 22.21.1 for CI. This is a source-level difference, not a tested compatibility failure. Source: [public README][public-readme], [public Dockerfile][public-docker].

### Snakes on Tape delivery and promotion

The documented delivery path is:

```text
Feature/fix branch → pull request → staging → staging validation → main
                                      │                         │
                               Railway staging          Railway production
```

GitHub Actions validates changes. Railway's GitHub integration is the documented CD mechanism; it hosts the full-stack Next.js service, rather than Actions deploying a static frontend. The deployment runbook calls for **Wait for CI** so Railway proceeds only after successful push checks for the deployment branch.

The downstream Dockerfile uses Node 22.21.1, a multi-stage dependency/build/runtime setup, Prisma generation, and build-time public application/Supabase inputs. The runtime binds to `0.0.0.0` and uses the platform's `PORT`. The documented pre-deploy command is `pnpm db:migrate:deploy`; backward-compatible migrations protect the old app revision during rollout. `/api/health` supplies lightweight liveness, which does not establish full database/storage/auth/worker readiness.

Staging and production are intended to have separate PostgreSQL data, storage buckets, Supabase projects, and credentials. The current worker implementation requires a separate process (`pnpm worker:noise-reduction`) and Redis for cross-process event delivery, even though older hosting prose describes an earlier web/database-only alpha topology. Web and worker compatibility/readiness must agree before accepting processing work.

Upstream updates normally enter a `sync/upstream-<version>` branch, are tested through `staging`, and then reach `main`. v1.0.3 was instead imported through a waveform-fix branch and then merged into the audio-enhancements feature branch; it has not reached the inspected local deployment branches.

**Deployment status limitation:** repository notes report historical staging liveness, but retain pending CI-gating, auth reconciliation, upload/playback, reconnect, restart-persistence, and production-promotion checks. This review did not inspect Railway/GitHub settings, fetch remote branch tips, or verify today's running application. Treat the described CD configuration as documented configuration/requirements, not proof that all gates are enabled or production is deployed. See [hosting record][hosting], [deployment runbook][runbook], and [branch workflow][branching].

## Mathematical concepts and equations in Snakes on Tape

The following inventory covers the meaningful first-party mathematical algorithms in the inspected application: audio representation, editing, rendering, playback/export, noise reduction, version graphs, conflict detection, and worker scheduling/metrics. Repeated unit conversions and defensive `min`/`max` operations are grouped by concept. Codec/dependency mathematics is identified separately so it is not attributed to custom application code.

### Sampling, units, and PCM representation

**Purpose:** connect sample indices, media time, channel-interleaved storage, and binary audio.

$$
\begin{aligned}
t_{\mathrm{seconds}} &= \frac{n}{f_s} \\
n &= \left\lfloor\frac{t_{\mathrm{ms}}f_s}{1000}\right\rfloor \quad\text{(start/boundary conversion)} \\
\mathrm{duration}_{\mathrm{ms}} &= \frac{1000\,\mathrm{frameCount}}{f_s} \\
\mathrm{interleavedIndex} &= \mathrm{frame}\cdot\mathrm{channelCount}+\mathrm{channel} \\
\mathrm{frameCount} &= \frac{\mathrm{dataBytes}}{\mathrm{channelCount}\cdot\mathrm{bitDepth}/8} \\
\mathrm{PCMBytesPerSecond} &= f_s\cdot\mathrm{channelCount}\cdot\frac{\mathrm{bitDepth}}{8} \\
x_{\mathrm{float}} &= \frac{\mathrm{signedPCMInteger}}{2^{\mathrm{bitDepth}-1}}
\end{aligned}
$$

$f_s$ is sample rate in Hz. WAV decoding accepts signed 16/24/32-bit PCM at 44.1 or 48 kHz with one or two channels. Derived output uses:

$$
\begin{aligned}
q_{24} &= \operatorname{round}\left(\operatorname{clamp}(x,-1,0.99999988)(2^{23}-1)\right) \\
\mathrm{WAVFileBytes} &= 44+3\,\mathrm{sampleCount}
\end{aligned}
$$

MP3 input conversion clamps to `[−1,1]`, scales negative samples by 32768 and nonnegative samples by 32767, then stores them in `Int16Array` (integer conversion truncates). Output-rate sizing uses `ceil(duration_seconds × fs)` so an export buffer covers the requested duration.

### Affine source/timeline geometry and interval algebra

**Purpose:** cut and place clips without rewriting source audio; reject malformed saved geometry.

$$
\begin{aligned}
D_{\mathrm{clip}} &= \max(0,s_{\mathrm{end}}-s_{\mathrm{start}}) \\
t_{\mathrm{start}} &= \begin{cases}t_{\mathrm{explicit}}, & \text{if supplied} \\ t_{\mathrm{trackOffset}}+s_{\mathrm{start}}, & \text{otherwise}\end{cases} \\
t_{\mathrm{end}} &= t_{\mathrm{start}}+D_{\mathrm{clip}} \\
s(t) &= s_{\mathrm{start}}+(t-t_{\mathrm{start}}) \quad\text{(unit playback rate)}
\end{aligned}
$$

A split at source position `s` yields `[a,s]` and `[s,b]`; the right clip's timeline start shifts by `s−a`. Validity requires `a+1 ms < s < b−1 ms`. Merge requires matching source/track constraints plus source and timeline boundary differences no greater than 2 ms. Crossfade duration must be positive and fit within both clips; its adjacency tolerance is 2 ms.

Conflict detection tests strict overlap of half-open ranges:

$$
\begin{aligned}
[a,b)\text{ overlaps }[c,d) &\iff a<d\;\land\;c<b \\
\mathrm{moveConflictEnvelope} &= [\min(t_{\mathrm{oldStart}},t_{\mathrm{newStart}}),\max(t_{\mathrm{oldEnd}},t_{\mathrm{newEnd}})]
\end{aligned}
$$

The envelope conservatively covers both old and new positions. A missing range is treated conservatively as overlapping. Numeric finiteness and ordered source bounds are prerequisites; invalid persisted clips are quarantined rather than silently becoming full-track audio.

### Linear coordinate transforms, quantization, and waveform envelopes

**Purpose:** map audio time into pixels and summarize large audio arrays for display.

$$
\begin{aligned}
x_{\mathrm{pixels}} &= t_{\mathrm{ms}}\frac{80}{1000} \\
t_{\mathrm{ms}} &= \frac{x_{\mathrm{pixels}}}{80/1000} \\
\mathrm{clipLeft} &= \operatorname{round}(0.08\,t_{\mathrm{start,ms}}) \\
\mathrm{clipWidth} &= \max(12,\operatorname{round}(0.08\,D_{\mathrm{ms}})) \\
\mathrm{bucketMin} &= \min\{x:\text{samples visited in bucket, across channels}\} \\
\mathrm{bucketMax} &= \max\{x:\text{samples visited in bucket, across channels}\}
\end{aligned}
$$

The current timeline scale is 80 pixels/second. Minimum visual widths make short clips selectable; they do not extend the audio itself. Temporary recording previews use an 8-pixel visual minimum and a 120-pixel hit-area minimum.

Waveform windows are 10 ms. Browser waveform generation uses `start=floor(bucket×0.01×fs)` and `end=floor((bucket+1)×0.01×fs)`, with stride `max(1,floor(sampleSpan/256))`. That is a sampled visual envelope and can miss extrema. The worker instead uses `framesPerWindow=max(1,floor(fs×0.01))`, scans every interleaved sample, and persists peaks from the exact derived WAV.

### Tempo, musical grids, rounding, and modular arithmetic

**Purpose:** position edits on beats/bars and label the ruler.

For BPM `B` and time-signature numerator `m`:

$$
\begin{aligned}
T_{\mathrm{beat}} &= \frac{60}{B} \\
T_{\mathrm{bar}} &= m\frac{60}{B} \\
T_{\mathrm{grid}} &\in \left\{T_{\mathrm{bar}},\frac{60}{B},\frac{30}{B},\frac{15}{B}\right\} \\
t_{\mathrm{snapped,ms}} &= \max\left(0,\operatorname{round}\left(\frac{t_{\mathrm{raw,ms}}/1000}{T_{\mathrm{grid}}}\right)T_{\mathrm{grid}}\cdot1000\right) \\
i_{\mathrm{beat}} &= \left\lfloor\frac{t_{\mathrm{seconds}}}{T_{\mathrm{beat}}}\right\rfloor \\
\mathrm{barNumber} &= \left\lfloor\frac{i_{\mathrm{beat}}}{m}\right\rfloor+1 \\
\mathrm{beatInBar} &= (i_{\mathrm{beat}}\bmod m)+1 \\
t_{\mathrm{beat}}(i) &= i\frac{60}{B}
\end{aligned}
$$

These are the code's actual conventions: bar duration uses the numerator; it does not rescale by the time-signature denominator. BPM validation accepts finite values from 20 through 300, with 100 BPM as the default.

### Tempo ratios, time scaling, and interpolation

**Purpose:** audition/export recordings relative to a local tempo and warn about large proposed corrections.

$$
\begin{aligned}
r &= \operatorname{clamp}\left(\frac{B_{\mathrm{local}}}{B_{\mathrm{recorded}}},0.25,4\right) \\
D_{\mathrm{output}} &= \frac{D_{\mathrm{source}}}{r} \\
t_{\mathrm{sourceElapsed,ms}} &= r\,t_{\mathrm{outputElapsed,ms}} \\
u &= (t_{\mathrm{sourceStart,ms}}+t_{\mathrm{sourceElapsed,ms}})\frac{f_{s,\mathrm{source}}}{1000} \\
j &= \lfloor u\rfloor, \qquad a=u-j \\
x_{\mathrm{interpolated}} &= x[j]+(x[j+1]-x[j])a \\
\Delta r &= \frac{B_{\mathrm{target}}}{B_{\mathrm{source}}}-1 \\
\mathrm{warn} &\iff |\Delta r|>0.25
\end{aligned}
$$

Export performs the shown linear interpolation. Browser playback sets `AudioBufferSourceNode.playbackRate`; changing this rate also changes pitch. This is not an installed pitch-preserving elastic time-stretch algorithm. The warning formula exists in the shared tempo product contract even though the complete detect-and-conform workflow is pending.

### Logarithmic gain, linear fades, and superposition

**Purpose:** turn dB controls into sample amplitudes and mix clips/tracks.

$$
\begin{aligned}
g_{\mathrm{linear}} &= 10^{g_{\mathrm{dB}}/20} \\
g_{\mathrm{dB}} &= 20\log_{10}(g_{\mathrm{linear}}) \quad(g_{\mathrm{linear}}>0) \\
f_{\mathrm{in}}(t) &= \min(1,t/F_i) \quad(F_i>0) \\
f_{\mathrm{out}}(t) &= \min(1,\max(0,(D-t)/F_o)) \quad(F_o>0) \\
e(t) &= \operatorname{clamp}(f_{\mathrm{in}}(t)f_{\mathrm{out}}(t),0,1) \\
y[n] &= \sum_{\mathrm{tracks/clips}}x_{\mathrm{source}}[n]\,g_{\mathrm{track}}\,g_{\mathrm{clip}}\,e
\end{aligned}
$$

A missing/zero fade contributes 1. $F_i$ and $F_o$ include the corresponding ordinary fade plus crossfade duration. Overlapping fades multiply. Current playback/export use linear fades even when curve metadata is preserved; an equal-power crossfade must not be claimed as implemented. Muted clips/tracks and non-solo tracks during solo playback are omitted from the audible set.

### Trigonometric constant-power pan

**Purpose:** distribute export samples between left/right channels.

$$
\begin{aligned}
p &= \operatorname{clamp}(\mathrm{pan},-1,1) \\
\theta &= \frac{(p+1)\pi}{4} \\
g_L &= \cos\theta, \qquad g_R=\sin\theta \\
g_L^2+g_R^2 &= 1 \\
L[n] &\mathrel{+}= x_L[n]\,g\,g_L \\
R[n] &\mathrel{+}= x_R[n]\,g\,g_R
\end{aligned}
$$

Mono uses the same source array for both channels. Export applies this channel weighting directly; live playback delegates panning to `StereoPannerNode`. The identity describes the pan gains, not a guarantee that arbitrary stereo material retains identical perceived loudness. 

### Means, DC removal, RMS energy, and peak detection

**Purpose:** center the signal, measure level, select noise windows, detect impulses, and reject silent/unsafe input.

$$
\begin{aligned}
\mu_c &= \frac{1}{F}\sum_n x_c[n] \\
x_{\mathrm{centered},c}[n] &= x_c[n]-\mu_c \\
\operatorname{RMS}(x) &= \sqrt{\frac{\sum_i x[i]^2}{\max(1,\mathrm{sampleCount})}} \\
\mathrm{peak} &= \max_i |x[i]|
\end{aligned}
$$

DC removal is per channel. Frame RMS combines valid samples across channels. Input RMS below `10^−5` is rejected as silent; later output validation rejects RMS below `10^−6`, non-finite samples, or clipping. This is an energy measure, not LUFS or a psychoacoustic loudness model.


### Complex numbers, Fourier analysis, and windowing

**Purpose:** locate noise by frequency while preserving the signal's complex phase.

The worker uses a radix-2 FFT with $N=1024$, hop $H=256$ (75% overlap), and a half-sample-shifted square-root Hann window:

$$
\begin{aligned}
w[n] &= \sqrt{0.5-0.5\cos\left(\frac{2\pi(n+0.5)}{N}\right)} \\
X_{m,c}[k] &= \sum_{n=0}^{N-1}x_c[mH+n]w[n]e^{-i2\pi kn/N} \\
x_{m,c}[n] &= \frac{1}{N}\sum_{k=0}^{N-1}Y_{m,c}[k]e^{+i2\pi kn/N} \\
f(k) &= \frac{kf_s}{N} \\
P_m[k] &= \frac{1}{C}\sum_c\left(\operatorname{Re}(X_{m,c}[k])^2+\operatorname{Im}(X_{m,c}[k])^2\right)
\end{aligned}
$$

The indexing formula describes each window relative to its start; actual starts begin at `−N+H` with zero padding and advance by `H` to cover edges. FFT butterflies implement the transform in approximately `O(N log N)` arithmetic rather than the direct `O(N²)` sum. `C` is channel count. One linked gain is applied to both stereo channels so suppression decisions do not independently pull the stereo image left/right.

### Order statistics and noise-profile estimation

**Purpose:** estimate stationary background noise from quieter complete windows without an explicit user-selected noise sample.

The percentile function sorts values and selects an index, without interpolation:

$$
\begin{aligned}
Q_p(v) &= \begin{cases}\operatorname{sorted}(v)[\lfloor(|v|-1)p\rfloor], & |v|>0 \\ 0, & |v|=0\end{cases} \\
T &= Q_{0.30}(\mathrm{completeFrameRMS}) \\
\mathrm{noiseFrames} &= \{m:\operatorname{RMS}_m\leq T\} \\
\mathrm{signalFrames} &= \{m:\operatorname{RMS}_m>1.5T\} \\
P_{\mathrm{noise}}[k] &= Q_{0.80}(\{P_m[k]:m\in\mathrm{profileFrames}\}) \\
\mathrm{noiseFrameRMS} &= Q_{0.80}(\{\operatorname{RMS}_m:m\in\mathrm{profileFrames}\})
\end{aligned}
$$

Profile frames normally equal selected noise frames, with a first-complete-frame fallback. Padded edge windows do not participate in profile selection. A low-percentile frame is only a heuristic noise candidate: this is not a learned classifier or a guarantee that quiet musical content contains no signal.

### Spectral subtraction, bounded gain, and transient protection

**Purpose:** attenuate estimated noise while limiting complete spectral holes and preserving isolated attacks.

$$
\begin{aligned}
P_{\mathrm{residual},m}[k] &= \max(0,P_m[k]-2P_{\mathrm{noise}}[k]) \\
g_{\mathrm{raw},m}[k] &= \operatorname{clamp}\left(\sqrt{\frac{P_{\mathrm{residual},m}[k]}{\max(\varepsilon,P_m[k])}},g_{\min},1\right)
\end{aligned}
$$

Current $g_{\min}=0.04$; the retained legacy algorithm uses `0.12`. The oversubtraction multiplier is 2 in both configurations. The square root converts a power ratio into an amplitude multiplier. The public request contract fixes strength at 0.6; this is not a free runtime tuning knob in the shown DSP equation.

For each window:

$$
\begin{aligned}
T_{\mathrm{impulse}} &= \max(0.05,2.5\,\mathrm{frameRMS}) \\
N_{\mathrm{impulsive}} &= \#\{x:\text{valid sample with }|x|>T_{\mathrm{impulse}}\} \\
\mathrm{transient} &\iff \mathrm{peak}>\max(0.05,2.5\,\mathrm{frameRMS},8\,\mathrm{noiseFrameRMS}) \\
&\qquad\land\;N_{\mathrm{impulsive}}\leq4\,\mathrm{channelCount}
\end{aligned}
$$

Transient windows use gain 1 rather than the suppression formula. This is deterministic threshold logic, not source separation.

### Spatial smoothing and asymmetric temporal filtering

**Purpose:** reduce isolated frequency-bin changes and rapid gain modulation (“musical noise”).

$$
\begin{aligned}
f_m[k] &= 0.05g_{\mathrm{raw},m}[k-1]+0.90g_{\mathrm{raw},m}[k]+0.05g_{\mathrm{raw},m}[k+1] \\
\alpha &= \begin{cases}0.8, & f_m[k]<g_{\mathrm{previous}}[k] \\ 0.35, & \text{otherwise}\end{cases} \\
g_m[k] &= (1-\alpha)g_{\mathrm{previous}}[k]+\alpha f_m[k] \\
Y_{m,c}[k] &= g_m[\min(k,N-k)]X_{m,c}[k]
\end{aligned}
$$

Neighbor indices clamp at the frequency boundaries. Previous gains start at `g_min`. Transient frames bypass smoothing with gain 1. The folded index preserves mirrored gains across positive/negative frequencies, and multiplication scales both real and imaginary components without rotating phase.

### Weighted overlap-add reconstruction and RMS attenuation guard

**Purpose:** reconstruct continuous audio from overlapping filtered windows without gain modulation from window overlap.

$$
\begin{aligned}
y_c[t] &= \frac{\sum_m\operatorname{IFFT}(Y_{m,c})[t-\mathrm{start}_m]w[t-\mathrm{start}_m]}{\max(\varepsilon,\sum_m w[t-\mathrm{start}_m]^2)} \\
a_{\mathrm{RMS}} &= \min\left(1,\frac{\operatorname{RMS}(\mathrm{centeredInput})}{\operatorname{RMS}(\mathrm{reconstructedOutput})}\right) \\
y &\leftarrow a_{\mathrm{RMS}}y
\end{aligned}
$$

The RMS scale is applied only when reconstructed output exceeds positive centered-input RMS. The reconstruction denominator accumulates squared windows because both analysis and synthesis apply the window. This guard can attenuate but never boost a quiet recording.

### Windowed-sinc interpolation and estimated true peak

**Purpose:** estimate inter-sample overshoot and apply a −1 dBTP ceiling.

$$
\begin{aligned}
\operatorname{sinc}(d) &= \begin{cases}\dfrac{\sin(\pi d)}{\pi d}, & d\ne0 \\ 1, & d=0\end{cases} \\
W(d) &= \begin{cases}0.42+0.5\cos(\pi d/8)+0.08\cos(2\pi d/8), & |d|<8 \\ 0, & \text{otherwise}\end{cases} \\
h(d) &= \operatorname{sinc}(d)W(d) \\
\hat{x}(p) &= \frac{\sum_q x[q]h(p-q)}{\sum_q h(p-q)} \\
p &\in \{n,n+\tfrac14,n+\tfrac12,n+\tfrac34\} \\
P &= \max_{\mathrm{channels,positions}}|\hat{x}(p)| \\
\mathrm{ceiling} &= 10^{-1/20}\approx0.89125 \\
\mathrm{attenuation} &= \min(1,\mathrm{ceiling}/P) \\
\mathrm{peak}_{\mathrm{dBTP}} &= \begin{cases}20\log_{10}(P), & P>0 \\ -\infty, & P=0\end{cases}
\end{aligned}
$$

The implementation uses 16 candidate taps per phase with radius 8, skips unavailable boundary samples, and normalizes when the coefficient sum is nonzero. It scales output only above the ceiling, then remeasures. This is the repository's deterministic 4× windowed-sinc estimate; it is not evidence of independently certified true-peak metering.

### Mid/side stereo metrics and noise-reduction effectiveness

**Purpose:** report noise reduction and check whether processing substantially changes stereo width.

$$
\begin{aligned}
\mathrm{mid}[n] &= \frac{L[n]+R[n]}{2} \\
\mathrm{side}[n] &= \frac{L[n]-R[n]}{2} \\
\mathrm{width} &= \sqrt{\frac{\sum_n\mathrm{side}[n]^2}{\max(\varepsilon,\sum_n\mathrm{mid}[n]^2)}} \\
\mathrm{widthChangePercent} &= 100\frac{|\mathrm{width}_{\mathrm{out}}-\mathrm{width}_{\mathrm{in}}|}{\max(\varepsilon,\mathrm{width}_{\mathrm{in}})} \\
\mathrm{noiseReduction}_{\mathrm{dB}} &= 20\log_{10}\left(\frac{\mathrm{RMS}_{\mathrm{noise,in}}}{\max(\varepsilon,\mathrm{RMS}_{\mathrm{noise,out}})}\right)
\end{aligned}
$$

Width uses selected signal-window centers (or all frames if no signal selection exists). Mono reports zero width change. Noise RMS uses the union of 256-frame center regions belonging to selected noise windows and includes all channels. If input noise RMS is below `10^−5`, reduction is reported as 0 rather than an unstable ratio. Finite reduction at or below 0.5 dB is classified as no change by the [shared contract][noise-contract]. These metrics are not a complete perceptual-quality score; width can be numerically unstable for nearly zero mid energy.

### Graph theory, deterministic ordering, and version layout

**Purpose:** preserve version ancestry and draw branches/merges.

The model is a directed ancestry graph $G=(V,E)$, with an edge `(parent,child)` for each parent relationship. The schema supports multiple parents; layout chooses a primary parent to position nodes while drawing all available parent edges. Versions sort by `(createdAt, operationSeq, id)` for deterministic presentation.

$$
\begin{aligned}
\mathrm{subtreeWidth}(v) &= \begin{cases}1, & \text{for a leaf} \\ \sum_{u\in\mathrm{children}(v)}\mathrm{subtreeWidth}(u), & \text{otherwise}\end{cases} \\
\mathrm{column}(v) &= \mathrm{startColumn}(v)+\frac{\mathrm{subtreeWidth}(v)-1}{2} \\
\mathrm{row}(\mathrm{child}) &= \mathrm{row}(\mathrm{parent})+1 \\
x(v) &= p_x+(\mathrm{column}(v)-\mathrm{minimumColumn})\Delta x \\
y(v) &= p_y+\mathrm{row}(v)\Delta y
\end{aligned}
$$

A recursion-stack guard contains malformed cycles during width measurement. Density scaling shrinks larger graphs:

$$
\begin{aligned}
\mathrm{density} &= \operatorname{clamp}(1-0.10\max(0,\mathrm{rows}-4)-0.04\max(0,\mathrm{columns}-4),0.62,1) \\
\mathrm{scale} &= 0.66\,\mathrm{density} \\
w_{\mathrm{node}}=h_{\mathrm{node}} &= \operatorname{round}(300\,\mathrm{scale}) \\
\Delta x &= \max(\operatorname{round}(260\,\mathrm{scale}),\operatorname{round}(1.34w_{\mathrm{node}})) \\
\Delta y &= \max(\operatorname{round}(228\,\mathrm{scale}),\operatorname{round}(1.26h_{\mathrm{node}})) \\
p_x &= \max(\operatorname{round}(30\,\mathrm{scale}),\operatorname{round}(0.20w_{\mathrm{node}})) \\
p_y &= \max(\operatorname{round}(30\,\mathrm{scale}),\operatorname{round}(0.18h_{\mathrm{node}})) \\
w_{\mathrm{graph}} &= 2p_x+(\mathrm{columns}-1)\Delta x+w_{\mathrm{node}} \\
h_{\mathrm{graph}} &= 2p_y+\mathrm{rows}\,\Delta y+h_{\mathrm{node}}
\end{aligned}
$$

Edge routing uses node centers with an intermediate `mid_y=(from_y+to_y)/2`. The helper's column-color formula is `hue=(47×column+28) mod 360`; visible downstream styling can override those colors.

### State transitions, ordered replay, sets, and idempotence

**Purpose:** ensure that collaborators converge on accepted state and retries do not create duplicate durable results.

$$
\begin{aligned}
S_{i+1} &= \operatorname{reducer}(S_i,\mathrm{acceptedOperation}_{i+1}) \\
\mathrm{reconnectTail} &= \{o:o.\mathrm{sequence}>\mathrm{lastSeenSequence}\} \\
\mathrm{conflictingFields} &= \operatorname{fields}(o_A)\cap\operatorname{fields}(o_B)
\end{aligned}
$$

These equations summarize the reducer/replay model rather than claim a general-purpose CRDT or mathematically proven conflict-free merge. Field intersections, track/segment identity, strict interval overlap, payload signatures, and version context determine conflicts. Sets also deduplicate parent IDs. Completion checks make repeated delivery resolve to the existing result rather than append another version; follower advancement is conditional on exact parent identity.

### Exponential backoff, bounded scheduling, leases, and ratios

**Purpose:** retry transient failures, bound resource use, and measure worker behavior.

For the retry helper's zero-based argument `a`:

$$
\begin{aligned}
\mathrm{nextAttempt} &= \max(0,a)+1 \\
\mathrm{retryDelay}_{\mathrm{ms}} &= 1000\cdot2^{\max(0,\mathrm{nextAttempt}-1)} \\
\mathrm{deadLetter} &\iff \mathrm{nextAttempt}\geq3 \\
\mathrm{retryAt} &= \mathrm{now}+\mathrm{retryDelay} \\
\mathrm{stale} &\iff \mathrm{now}-\mathrm{lastUpdate}\geq15\text{ minutes} \\
\mathrm{lifetimeExceeded} &\iff \mathrm{now}-\mathrm{firstProcessing}\geq15\text{ minutes}
\end{aligned}
$$

The persisted-worker caller separately checks the stored attempt count and supplies `max(0,attempt−1)`, allowing 1-second and 2-second waits after the first two failed claims; the third claim exhausts the budget. A retry scheduled beyond the lifetime budget is also rejected. Each processing attempt has a five-minute timeout. Readiness/claim leases use expiry comparisons; a heartbeat does not make a failed dependency healthy.

Admission rejects new jobs when active user jobs are at least 1 or active project jobs are at least 2. Eligible failed outputs have a 24-hour retention interval before cleanup, while referenced derived assets are protected.

$$
\begin{aligned}
\mathrm{realTimeFactor} &= \frac{\mathrm{clipDuration}}{\mathrm{processingDuration}} \\
\mathrm{prometheusProcessingRatio} &= \frac{\mathrm{processingDuration}}{\mathrm{clipDuration}} \\
\mathrm{outputInputRatio} &= \frac{\mathrm{outputBytes}}{\mathrm{inputBytes}} \\
\mathrm{queueAge}_{\mathrm{ms}} &= \max(0,\mathrm{now}-\mathrm{oldestEligibleCreatedAt}) \\
\mathrm{progress} &= \operatorname{clamp}(\operatorname{round}(\mathrm{progress}),1,99)\quad\text{(while processing)}
\end{aligned}
$$

The first two ratios are reciprocals with opposite interpretations: larger real-time factor means faster processing; smaller Prometheus ratio means faster processing. The helpers guard zero denominators as implemented.

### Hashing and defensive numerical validation

**Purpose:** identify immutable media, verify stored bytes, and reject invalid input.

$$
\begin{aligned}
\mathrm{assetChecksum} &= \operatorname{SHA256}(\mathrm{encodedOutputBytes}) \\
\mathrm{validNumericGeometry} &\iff \bigwedge_{v\in\mathrm{requiredCoordinates}}\operatorname{finite}(v)
\end{aligned}
$$

SHA-256 is called through Node's established crypto library; the application does not implement its compression function or perform cryptanalysis. Request signatures/tokens and constant-time comparisons are security-library uses. PCM clamping, source-bound validation, denominator guards, and finite-value checks are part of the mathematical trust boundary, not optional display cleanup. 

### Mathematics delegated to audio dependencies

**Purpose:** compress exported audio and decode browser recordings without building custom codecs.

The export engine calls vendored **lamejs** for stereo MP3 at 192 kbps. This dependency contains filter-bank/MDCT transforms, FFT-based psychoacoustic analysis, nonlinear quantization, bit allocation, and Huffman coding. Representative equations visible in the bundled implementation are:

$$
\begin{aligned}
\mathrm{quantizerPreparation} &= \sqrt{|X|\sqrt{|X|}}=|X|^{3/4} \\
\mathrm{reconstructionLookup}[i] &= i^{4/3} \\
\mathrm{powerFromDB} &= 10^{\mathrm{dB}/10}
\end{aligned}
$$

Its absolute-threshold-of-hearing function uses frequency `f` in kHz (clamped to at least 0.1) and curve parameter `v`:

$$
\begin{aligned}
\operatorname{ATH}(f,v) &= 3.640f^{-0.8}-6.800e^{-0.6(f-3.4)^2} \\
&\quad+6.000e^{-0.15(f-8.7)^2}+(0.6+0.04v)\cdot0.001f^4
\end{aligned}
$$

That curve guides perceptual masking/quantization inside the encoder; it is not the application's noise-reduction classifier. Huffman coding assigns variable-length bit patterns to quantized symbols; the application calls the encoder rather than constructing those code tables. FFmpeg handles container/codec decoding for supported recorded media, and Web Audio handles browser decoding/playback. Their entire internal arithmetic is outside this first-party algorithm inventory. 

### Planned concepts are not installed algorithms

The source includes timing/key metadata, generic operation names, tempo-ratio warning helpers, and characterization seams. Those alone do not establish a working automatic analyzer or correction worker. Current branch documents explicitly mark durable tempo analysis/correction and key analysis/pitch correction **Pending**.

Therefore onset-envelope/autocorrelation beat detection, chroma/key-template correlation, semitone-to-frequency pitch shifting, beat-map warping, and pitch-preserving elastic stretching are not presented above as implemented features.

## Updates

### December 30, 2026

I don't want to lable this project as done, as I do intend to still use it relatively soon. I still have plans to modify the organization, as I put allot of more logic stuff in the DAW component. This was also my first big project in react, so I definetly know allot of things I could've done better. I think I will aim for sometime in Januray 2027 to go through the app with codex and refactor some of the files and features for scalability.

I read the book "Designing Data-Intensive Applications" by Martin Kleppmann while designing this application, but looking back to the file structure, there was allot more I could've done to seperate the interactive and application layer, though I think I did pretty good at seperating the Client and Server logic as a whole. 

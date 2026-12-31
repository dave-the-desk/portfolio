# From Git for Music to Snakes on Tape: architecture, delivery, and mathematics

This technical reference explains which parts of Git for Music became Snakes on Tape Studio, how the application works, how each repository validates and delivers changes, and which mathematical concepts support the implementation. It is intended for portfolio readers and technical reviewers familiar with basic web development and algebra.

| Document control | Value |
|---|---|
| Status | Source-based reference; hosted deployment status is not independently verified |
| Inspected | 2026-12-30 |
| Public repository | `git-for-music`, checkout `f2ce839` (v1.0.3) |
| Product repository | `snakes-on-tape-studio`, checkout `e83e221`, branch `feat/per-track-tempo-detection-and-correction` |
| Scope | Inherited core, downstream changes, committed CI, documented CD, first-party mathematical algorithms, and delegated codec concepts |
| Evidence boundary | Local source and Git history, including existing uncommitted documentation; no remote infrastructure inspection |

Source paths below are relative to the named repository unless linked explicitly. Equations use plain-text mathematical notation so they remain readable without a LaTeX renderer. `Σ` means sum, `ε` means a small positive numerical guard, and `clamp(x,a,b) = min(b,max(a,x))`.

## 1. What moved from Git for Music into Snakes on Tape

Snakes on Tape is a downstream application built on the public Git for Music codebase. It inherited an existing collaboration and audio-editing system, then added product identity, hosted authentication, deployment support, and audio-processing functionality. It is more than a branding change, but it also did not replace the DAW core with an unrelated implementation.

### 1.1 Inherited subsystems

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

### 1.2 Release history verified in Git

| Upstream release | Content brought downstream | Integration evidence |
|---|---|---|
| v1.0.0 (`2f6c482`) | Public DAW/server/shared/database baseline, typed configuration, extension points, CI, release boundary | Common baseline recorded in the integration ledger |
| v1.0.1 (`2305215`) | Track identity/name fixes, exclusive solo behavior, removal of unused project placeholders, cross-track clip movement and source provenance, additive migrations, regression tests | Tag merge `b7b7bf8`, downstream integration `82dac79` |
| v1.0.2 (`4ffb248`) | Version-history rail sizing/containment and initial-scroll stability | Tag merge `7810b67`, downstream integration `2547838` |
| v1.0.3 (`f2ce839`) | Canonical persisted-segment normalization across bootstrap, cache, replay, reconnect, history, and rendering; rejection of invalid geometry | Tag merge `118715a`, feature merge `5b1b12b`, dated 2026-08-04 |

Local checks established that v1.0.3 is an ancestor of the inspected downstream `HEAD`, but is **not** an ancestor of local `staging` or `main`. The integration ledger records v1.0.2 on `staging` and v1.0.0 on `main`. A package version of `1.0.3` does not prove that every deployed branch includes v1.0.3.

Downstream reconciliation kept its own theme, Supabase identity checks, source-track waveform lookup, and noise-reduction provenance while accepting upstream behavior fixes. See the [upstream integration ledger][upstream].

### 1.3 What Snakes on Tape added or replaced

- **Identity:** Supabase Auth replaces upstream application-managed cookie/password authentication. Verified Supabase identity maps to an active application user in PostgreSQL. Application permissions remain application data. Invite lifecycle, account administration, password recovery, and environment-dependent signup policy are downstream concerns.
- **Brand and interface:** Snakes on Tape branding, charcoal/orange design tokens, reusable `ui-*` classes, icons, track-gain controls, and adaptive desktop/tablet/mobile layouts.
- **Hosted deployment:** Railway web/database infrastructure, Cloudflare R2 object storage, Supabase configuration, liveness checks, platform-supplied ports, and deployment documentation.
- **Noise reduction:** A separate worker, durable jobs, compatible-worker readiness, retry/cleanup rules, derived WAV and waveform artifacts, captured-parent version completion, cross-process events, metrics, and acceptance coverage.
- **Additive schema changes:** Supabase identity/user/invite state plus noise-reduction contracts, retry state, and worker claim/readiness metadata. Historical divergence notes listing three auth migrations do not enumerate all later migrations.

The provider surface is an extension mechanism, not evidence of a paid subscription implementation: current product bindings still use no-op analytics and billing providers. Sources: [product bindings][providers], [identity validation][identity], [worker entrypoint][worker-entry], and [schema][schema].

## 2. How the application works

### 2.1 Workspace and editing flow

1. A user authenticates, then opens a group, project, and demo. The server checks application access and loads the relevant checkout/snapshot.
2. `DemoDawClient` initializes local state. `ProjectSyncEngine` reconciles cached state with server bootstrap and subscribes to server-sent events (SSE).
3. Recording/upload creates an audio asset and track-version metadata. Original media stays in object storage; source ranges and timeline placement stay in PostgreSQL and client state.
4. A clip edit creates a domain operation. The client can show optimistic feedback while the server validates identity, access, input, target state, and relevant concurrent edits.
5. The server durably accepts an operation with an operation sequence. Clients apply accepted operations through the reducer. Timeline and version-history rendering use the resulting local state.
6. On reconnect, the client asks for the operation tail after its last seen sequence. If replay is insufficient, the server requests rebootstrap. Cached/pending changes are reconciled with authoritative state.
7. Playback reads source audio and applies clip/track gain, linear fades, pan, and tempo-relative playback. Export mixes decoded samples and encodes the result as MP3.

Version history is an application-level graph of demo and track versions. It does not mean the app runs Git over audio files or merges compressed audio as text. Revert preserves history by producing a new version. Not every ordinary edit necessarily advances the version head: both CI configurations explicitly disable ordinary-edit head advancement.

See [realtime architecture][realtime], [DAW library reference][daw-reference], [playback][playback], and [export][export].

### 2.2 Noise-reduction flow

1. The API validates the target clip, access, supported media, configured project scope, capacity, and compatible-worker readiness. It captures immutable source identity/range and the intended parent version.
2. PostgreSQL stores a `PENDING` job. The standalone worker polls and claims eligible work with claim/lease metadata; transient queue transport is not the durable job authority.
3. The worker reads the source. PCM WAV is decoded locally; supported browser-recording containers use the pinned FFmpeg decoder. It selects the requested source range.
4. The DSP removes per-channel DC offset, analyzes overlapping frequency windows, estimates a noise profile, applies smoothed spectral attenuation with transient protection, and reconstructs audio.
5. Attenuation-only RMS and estimated true-peak guards bound the output. The worker writes a derived 24-bit WAV and waveform peaks, verifies stored output, and completes the job transactionally.
6. Successful changed audio creates a child of the captured parent version with source provenance. Eligible followers advance only when they are following that exact parent. Pinned, unrelated, or concurrently moved checkouts remain unchanged.
7. Completion publishes metadata through the Redis-backed realtime bus to web/SSE clients. Durable operations provide recovery if transient delivery is missed. Negligible measured improvement can finish as `COMPLETED_NO_CHANGE` without a new audio version.

Noise reduction does not overwrite the source recording or perform loudness normalization. Bypass uses preserved original-source provenance. Sources: [DSP worker][dsp], [completion][completion], [readiness][readiness], [worker entrypoint][worker-entry], and [realtime architecture][realtime].

## 3. CI/CD in both repositories

### 3.1 Continuous integration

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

### 3.2 Git for Music delivery and releases

Stable public releases are tagged from `main`; v1.0.3 is the latest release identified in the inspected source. CI validates the public core for self-hosting and downstream use. The committed workflow does **not** automatically deploy a public service, publish a container, create GitHub releases, or push npm packages.

A Dockerfile and Docker Compose provide build/runtime infrastructure. The upstream Dockerfile still uses Node 20 and a fixed port 3000, whereas its current `.nvmrc` selects Node 22.21.1 for CI. This is a source-level difference, not a tested compatibility failure. Source: [public README][public-readme], [public Dockerfile][public-docker].

### 3.3 Snakes on Tape delivery and promotion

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

## 4. Mathematical concepts and equations in Snakes on Tape

The following inventory covers the meaningful first-party mathematical algorithms in the inspected application: audio representation, editing, rendering, playback/export, noise reduction, version graphs, conflict detection, and worker scheduling/metrics. Repeated unit conversions and defensive `min`/`max` operations are grouped by concept. Codec/dependency mathematics is identified separately so it is not attributed to custom application code.

### 4.1 Sampling, units, and PCM representation

**Purpose:** connect sample indices, media time, channel-interleaved storage, and binary audio.

```text
t_seconds = n / fs
n = floor(t_ms × fs / 1000)             (start/boundary conversion)
duration_ms = 1000 × frameCount / fs
interleaved_index = frame × channelCount + channel
frameCount = dataBytes / (channelCount × bitDepth/8)
PCM_bytes_per_second = fs × channelCount × bitDepth/8
x_float = signed_PCM_integer / 2^(bitDepth−1)
```

`fs` is sample rate in Hz. WAV decoding accepts signed 16/24/32-bit PCM at 44.1 or 48 kHz with one or two channels. Derived output uses:

```text
q24 = round(clamp(x, −1, 0.99999988) × (2^23−1))
WAV_file_bytes = 44 + 3 × sampleCount
```

MP3 input conversion clamps to `[−1,1]`, scales negative samples by 32768 and nonnegative samples by 32767, then stores them in `Int16Array` (integer conversion truncates). Output-rate sizing uses `ceil(duration_seconds × fs)` so an export buffer covers the requested duration. Sources: [DSP WAV codec][dsp], [export conversion][export].

### 4.2 Affine source/timeline geometry and interval algebra

**Purpose:** cut and place clips without rewriting source audio; reject malformed saved geometry.

```text
clip_duration = max(0, source_end − source_start)
timeline_start = explicit_start, otherwise track_offset + source_start
timeline_end = timeline_start + clip_duration
source_time_at_t = source_start + (t − timeline_start)   (unit playback rate)
```

A split at source position `s` yields `[a,s]` and `[s,b]`; the right clip's timeline start shifts by `s−a`. Validity requires `a+1 ms < s < b−1 ms`. Merge requires matching source/track constraints plus source and timeline boundary differences no greater than 2 ms. Crossfade duration must be positive and fit within both clips; its adjacency tolerance is 2 ms.

Conflict detection tests strict overlap of half-open ranges:

```text
[a,b) overlaps [c,d) ⇔ a < d AND c < b
move_conflict_envelope = [min(old_start,new_start), max(old_end,new_end)]
```

The envelope conservatively covers both old and new positions. A missing range is treated conservatively as overlapping. Numeric finiteness and ordered source bounds are prerequisites; invalid persisted clips are quarantined rather than silently becoming full-track audio. Sources: [normalizer][normalizer], [segment operations][segments], [conflict rules][conflicts].

### 4.3 Linear coordinate transforms, quantization, and waveform envelopes

**Purpose:** map audio time into pixels and summarize large audio arrays for display.

```text
x_pixels = t_ms × 80/1000
t_ms = x_pixels / (80/1000)
clip_left = round(timeline_start_ms × 0.08)
clip_width = max(12, round(duration_ms × 0.08))
waveform_bucket_min = min(samples visited in bucket, across channels)
waveform_bucket_max = max(samples visited in bucket, across channels)
```

The current timeline scale is 80 pixels/second. Minimum visual widths make short clips selectable; they do not extend the audio itself. Temporary recording previews use an 8-pixel visual minimum and a 120-pixel hit-area minimum.

Waveform windows are 10 ms. Browser waveform generation uses `start=floor(bucket×0.01×fs)` and `end=floor((bucket+1)×0.01×fs)`, with stride `max(1,floor(sampleSpan/256))`. That is a sampled visual envelope and can miss extrema. The worker instead uses `framesPerWindow=max(1,floor(fs×0.01))`, scans every interleaved sample, and persists peaks from the exact derived WAV. Source: [visual renderer][visual], [waveform cache][waveforms], [worker peaks][dsp].

### 4.4 Tempo, musical grids, rounding, and modular arithmetic

**Purpose:** position edits on beats/bars and label the ruler.

For BPM `B` and time-signature numerator `m`:

```text
seconds_per_beat = 60/B
seconds_per_bar = m × 60/B
grid_seconds ∈ {seconds_per_bar, 60/B, 30/B, 15/B}
snapped_ms = max(0, round((raw_ms/1000)/grid_seconds) × grid_seconds × 1000)
beat_index = floor(time_seconds / seconds_per_beat)
bar_number = floor(beat_index/m) + 1
beat_in_bar = (beat_index mod m) + 1
beat_time(i) = i × 60/B
```

These are the code's actual conventions: bar duration uses the numerator; it does not rescale by the time-signature denominator. BPM validation accepts finite values from 20 through 300, with 100 BPM as the default. Source: [timing helpers][timing], [shared tempo contract][tempo].

### 4.5 Tempo ratios, time scaling, and interpolation

**Purpose:** audition/export recordings relative to a local tempo and warn about large proposed corrections.

```text
r = clamp(local_BPM / recorded_BPM, 0.25, 4)
output_clip_duration = source_clip_duration / r
source_elapsed_ms = output_elapsed_ms × r
source_sample_position = (source_start_ms + source_elapsed_ms) × source_fs/1000
j = floor(source_sample_position)
a = source_sample_position − j
interpolated_sample = x[j] + (x[j+1] − x[j]) × a
correction_ratio_change = target_BPM/source_BPM − 1
warn ⇔ abs(correction_ratio_change) > 0.25
```

Export performs the shown linear interpolation. Browser playback sets `AudioBufferSourceNode.playbackRate`; changing this rate also changes pitch. This is not an installed pitch-preserving elastic time-stretch algorithm. The warning formula exists in the shared tempo product contract even though the complete detect-and-conform workflow is pending. Sources: [playback][playback], [export][export], [tempo contract][tempo].

### 4.6 Logarithmic gain, linear fades, and superposition

**Purpose:** turn dB controls into sample amplitudes and mix clips/tracks.

```text
linear_gain = 10^(gain_dB/20)
gain_dB = 20 log10(linear_gain)          (positive gain)
fade_in(t) = min(1,t/Fi)                (Fi > 0)
fade_out(t) = min(1,max(0,(D−t)/Fo))     (Fo > 0)
envelope(t) = clamp(fade_in(t) × fade_out(t),0,1)
y[n] = Σ_tracks/clips x_source[n] × track_gain × clip_gain × envelope
```

A missing/zero fade contributes 1. `Fi` and `Fo` include the corresponding ordinary fade plus crossfade duration. Overlapping fades multiply. Current playback/export use linear fades even when curve metadata is preserved; an equal-power crossfade must not be claimed as implemented. Muted clips/tracks and non-solo tracks during solo playback are omitted from the audible set. Sources: [playback][playback], [export][export], [gain control][gain].

### 4.7 Trigonometric constant-power pan

**Purpose:** distribute export samples between left/right channels.

```text
p = clamp(pan,−1,1)
θ = (p+1)π/4
left_gain = cos(θ)
right_gain = sin(θ)
left_gain² + right_gain² = 1
L[n] += source_left[n] × gain × left_gain
R[n] += source_right[n] × gain × right_gain
```

Mono uses the same source array for both channels. Export applies this channel weighting directly; live playback delegates panning to `StereoPannerNode`. The identity describes the pan gains, not a guarantee that arbitrary stereo material retains identical perceived loudness. Source: [export][export], [playback][playback].

### 4.8 Means, DC removal, RMS energy, and peak detection

**Purpose:** center the signal, measure level, select noise windows, detect impulses, and reject silent/unsafe input.

```text
μ_c = (1/F) Σ_n x_c[n]
x_centered,c[n] = x_c[n] − μ_c
RMS(x) = sqrt(Σ_i x[i]² / max(1,sampleCount))
peak = max_i abs(x[i])
```

DC removal is per channel. Frame RMS combines valid samples across channels. Input RMS below `10^−5` is rejected as silent; later output validation rejects RMS below `10^−6`, non-finite samples, or clipping. This is an energy measure, not LUFS or a psychoacoustic loudness model. Source for sections 4.8–4.15: [noise-reduction DSP worker][dsp].

### 4.9 Complex numbers, Fourier analysis, and windowing

**Purpose:** locate noise by frequency while preserving the signal's complex phase.

The worker uses a radix-2 FFT with `N=1024`, hop `H=256` (75% overlap), and a half-sample-shifted square-root Hann window:

```text
w[n] = sqrt(0.5 − 0.5 cos(2π(n+0.5)/N))
X_m,c[k] = Σ_(n=0..N−1) x_c[mH+n] w[n] exp(−i2πkn/N)
x_m,c[n] = (1/N) Σ_(k=0..N−1) Y_m,c[k] exp(+i2πkn/N)
frequency(k) = k fs/N
linked_power_m[k] = (1/C) Σ_c (Re(X_m,c[k])² + Im(X_m,c[k])²)
```

The indexing formula describes each window relative to its start; actual starts begin at `−N+H` with zero padding and advance by `H` to cover edges. FFT butterflies implement the transform in approximately `O(N log N)` arithmetic rather than the direct `O(N²)` sum. `C` is channel count. One linked gain is applied to both stereo channels so suppression decisions do not independently pull the stereo image left/right.

### 4.10 Order statistics and noise-profile estimation

**Purpose:** estimate stationary background noise from quieter complete windows without an explicit user-selected noise sample.

The percentile function sorts values and selects an index, without interpolation:

```text
Q_p(v) = sorted(v)[floor((length(v)−1) × p)]   (0 for an empty input)
T = Q_0.30(complete_frame_RMS)
noise_frames = {m : RMS_m ≤ T}
signal_frames = {m : RMS_m > 1.5T}
noise_power[k] = Q_0.80({linked_power_m[k] : m in profile_frames})
noise_frame_RMS = Q_0.80({RMS_m : m in profile_frames})
```

Profile frames normally equal selected noise frames, with a first-complete-frame fallback. Padded edge windows do not participate in profile selection. A low-percentile frame is only a heuristic noise candidate: this is not a learned classifier or a guarantee that quiet musical content contains no signal.

### 4.11 Spectral subtraction, bounded gain, and transient protection

**Purpose:** attenuate estimated noise while limiting complete spectral holes and preserving isolated attacks.

```text
residual_power_m[k] = max(0, linked_power_m[k] − 2 × noise_power[k])
g_raw,m[k] = clamp(sqrt(residual_power_m[k]/max(ε,linked_power_m[k])), g_min, 1)
```

Current `g_min=0.04`; the retained legacy algorithm uses `0.12`. The oversubtraction multiplier is 2 in both configurations. The square root converts a power ratio into an amplitude multiplier. The public request contract fixes strength at 0.6; this is not a free runtime tuning knob in the shown DSP equation.

For each window:

```text
impulse_threshold = max(0.05, 2.5 × frame_RMS)
impulsive_count = count(valid samples with abs(x) > impulse_threshold)
transient ⇔ peak > max(0.05,2.5×frame_RMS,8×noise_frame_RMS)
            AND impulsive_count ≤ 4×channelCount
```

Transient windows use gain 1 rather than the suppression formula. This is deterministic threshold logic, not source separation.

### 4.12 Spatial smoothing and asymmetric temporal filtering

**Purpose:** reduce isolated frequency-bin changes and rapid gain modulation (“musical noise”).

```text
f_m[k] = 0.05 g_raw,m[k−1] + 0.90 g_raw,m[k] + 0.05 g_raw,m[k+1]
α = 0.8 if f_m[k] < g_previous[k], otherwise 0.35
g_m[k] = (1−α) g_previous[k] + α f_m[k]
Y_m,c[k] = g_m[min(k,N−k)] × X_m,c[k]
```

Neighbor indices clamp at the frequency boundaries. Previous gains start at `g_min`. Transient frames bypass smoothing with gain 1. The folded index preserves mirrored gains across positive/negative frequencies, and multiplication scales both real and imaginary components without rotating phase.

### 4.13 Weighted overlap-add reconstruction and RMS attenuation guard

**Purpose:** reconstruct continuous audio from overlapping filtered windows without gain modulation from window overlap.

```text
y_c[t] = Σ_m (IFFT(Y_m,c)[t−start_m] × w[t−start_m])
         / max(ε, Σ_m w[t−start_m]²)
a_RMS = min(1, RMS(centered_input)/RMS(reconstructed_output))
y ← a_RMS × y
```

The RMS scale is applied only when reconstructed output exceeds positive centered-input RMS. The reconstruction denominator accumulates squared windows because both analysis and synthesis apply the window. This guard can attenuate but never boost a quiet recording.

### 4.14 Windowed-sinc interpolation and estimated true peak

**Purpose:** estimate inter-sample overshoot and apply a −1 dBTP ceiling.

```text
sinc(d) = sin(πd)/(πd), with sinc(0)=1
W(d) = 0.42 + 0.5 cos(πd/8) + 0.08 cos(2πd/8), for abs(d)<8; otherwise 0
h(d) = sinc(d) × W(d)
x_hat(p) = Σ_q x[q] h(p−q) / Σ_q h(p−q)
p ∈ {n, n+1/4, n+1/2, n+3/4}
P = max_channels,positions abs(x_hat(p))
ceiling = 10^(−1/20) ≈ 0.89125
attenuation = min(1,ceiling/P)
peak_dBTP = 20 log10(P), or −∞ at zero
```

The implementation uses 16 candidate taps per phase with radius 8, skips unavailable boundary samples, and normalizes when the coefficient sum is nonzero. It scales output only above the ceiling, then remeasures. This is the repository's deterministic 4× windowed-sinc estimate; it is not evidence of independently certified true-peak metering.

### 4.15 Mid/side stereo metrics and noise-reduction effectiveness

**Purpose:** report noise reduction and check whether processing substantially changes stereo width.

```text
mid[n] = (L[n]+R[n])/2
side[n] = (L[n]−R[n])/2
width = sqrt(Σ side[n]² / max(ε,Σ mid[n]²))
width_change_percent = 100 × abs(width_out−width_in)/max(ε,width_in)
noise_reduction_dB = 20 log10(RMS_noise_in/max(ε,RMS_noise_out))
```

Width uses selected signal-window centers (or all frames if no signal selection exists). Mono reports zero width change. Noise RMS uses the union of 256-frame center regions belonging to selected noise windows and includes all channels. If input noise RMS is below `10^−5`, reduction is reported as 0 rather than an unstable ratio. Finite reduction at or below 0.5 dB is classified as no change by the [shared contract][noise-contract]. These metrics are not a complete perceptual-quality score; width can be numerically unstable for nearly zero mid energy.

### 4.16 Graph theory, deterministic ordering, and version layout

**Purpose:** preserve version ancestry and draw branches/merges.

The model is a directed ancestry graph `G=(V,E)`, with an edge `(parent,child)` for each parent relationship. The schema supports multiple parents; layout chooses a primary parent to position nodes while drawing all available parent edges. Versions sort by `(createdAt, operationSeq, id)` for deterministic presentation.

```text
subtree_width(v) = 1                                  for a leaf
subtree_width(v) = Σ_child subtree_width(child)         otherwise
column(v) = start_column(v) + (subtree_width(v)−1)/2
row(child) = row(parent)+1
x(v) = padding_x + (column(v)−minimum_column) × x_gap
y(v) = padding_y + row(v) × y_gap
```

A recursion-stack guard contains malformed cycles during width measurement. Density scaling shrinks larger graphs:

```text
density = clamp(1−0.10 max(0,rows−4)−0.04 max(0,columns−4),0.62,1)
scale = 0.66 × density
node_width = node_height = round(300×scale)
x_gap = max(round(260×scale),round(1.34×node_width))
y_gap = max(round(228×scale),round(1.26×node_height))
padding_x = max(round(30×scale),round(0.20×node_width))
padding_y = max(round(30×scale),round(0.18×node_height))
graph_width = 2×padding_x + (columns−1)×x_gap + node_width
graph_height = 2×padding_y + rows×y_gap + node_height
```

Edge routing uses node centers with an intermediate `mid_y=(from_y+to_y)/2`. The helper's column-color formula is `hue=(47×column+28) mod 360`; visible downstream styling can override those colors. Sources: [version layout][graph], [version model][schema].

### 4.17 State transitions, ordered replay, sets, and idempotence

**Purpose:** ensure that collaborators converge on accepted state and retries do not create duplicate durable results.

```text
S_(i+1) = reducer(S_i, accepted_operation_(i+1))
reconnect_tail = {operation : operation.sequence > last_seen_sequence}
conflicting_fields = fields(operation_A) ∩ fields(operation_B)
```

These equations summarize the reducer/replay model rather than claim a general-purpose CRDT or mathematically proven conflict-free merge. Field intersections, track/segment identity, strict interval overlap, payload signatures, and version context determine conflicts. Sets also deduplicate parent IDs. Completion checks make repeated delivery resolve to the existing result rather than append another version; follower advancement is conditional on exact parent identity. Sources: [realtime architecture][realtime], [conflict rules][conflicts], [completion][completion], [operation reducer][reducer].

### 4.18 Exponential backoff, bounded scheduling, leases, and ratios

**Purpose:** retry transient failures, bound resource use, and measure worker behavior.

For the retry helper's zero-based argument `a`:

```text
next_attempt = max(0,a)+1
retry_delay_ms = 1000 × 2^(max(0,next_attempt−1))
dead_letter ⇔ next_attempt ≥ 3
retry_at = now + retry_delay
stale ⇔ now−last_update ≥ 15 minutes
lifetime_exceeded ⇔ now−first_processing ≥ 15 minutes
```

The persisted-worker caller separately checks the stored attempt count and supplies `max(0,attempt−1)`, allowing 1-second and 2-second waits after the first two failed claims; the third claim exhausts the budget. A retry scheduled beyond the lifetime budget is also rejected. Each processing attempt has a five-minute timeout. Readiness/claim leases use expiry comparisons; a heartbeat does not make a failed dependency healthy.

Admission rejects new jobs when active user jobs are at least 1 or active project jobs are at least 2. Eligible failed outputs have a 24-hour retention interval before cleanup, while referenced derived assets are protected.

```text
realTimeFactor = clip_duration/processing_duration
prometheus_processing_ratio = processing_duration/clip_duration
output_input_ratio = output_bytes/input_bytes
queue_age_ms = max(0,now−oldest_eligible_created_at)
progress = clamp(round(progress),1,99)   (while processing)
```

The first two ratios are reciprocals with opposite interpretations: larger real-time factor means faster processing; smaller Prometheus ratio means faster processing. The helpers guard zero denominators as implemented. Sources: [retry/capacity helpers][operations], [worker persistence][worker-prisma], [telemetry][telemetry], [readiness][readiness].

### 4.19 Hashing and defensive numerical validation

**Purpose:** identify immutable media, verify stored bytes, and reject invalid input.

```text
asset_checksum = SHA256(encoded_output_bytes)
valid_numeric_geometry ⇔ finite(value) for every required coordinate
```

SHA-256 is called through Node's established crypto library; the application does not implement its compression function or perform cryptanalysis. Request signatures/tokens and constant-time comparisons are security-library uses. PCM clamping, source-bound validation, denominator guards, and finite-value checks are part of the mathematical trust boundary, not optional display cleanup. Sources: [DSP worker][dsp], [normalizer][normalizer], [worker operations][operations].

### 4.20 Mathematics delegated to audio dependencies

**Purpose:** compress exported audio and decode browser recordings without building custom codecs.

The export engine calls vendored **lamejs** for stereo MP3 at 192 kbps. This dependency contains filter-bank/MDCT transforms, FFT-based psychoacoustic analysis, nonlinear quantization, bit allocation, and Huffman coding. Representative equations visible in the bundled implementation are:

```text
quantizer_preparation = sqrt(abs(X) × sqrt(abs(X))) = abs(X)^(3/4)
reconstruction_lookup[i] = i^(4/3)
power_from_dB = 10^(dB/10)
```

Its absolute-threshold-of-hearing function uses frequency `f` in kHz (clamped to at least 0.1) and curve parameter `v`:

```text
ATH(f,v) = 3.640 f^(−0.8)
           − 6.800 exp(−0.6(f−3.4)²)
           + 6.000 exp(−0.15(f−8.7)²)
           + (0.6+0.04v) × 0.001 f^4
```

That curve guides perceptual masking/quantization inside the encoder; it is not the application's noise-reduction classifier. Huffman coding assigns variable-length bit patterns to quantized symbols; the application calls the encoder rather than constructing those code tables. FFmpeg handles container/codec decoding for supported recorded media, and Web Audio handles browser decoding/playback. Their entire internal arithmetic is outside this first-party algorithm inventory. Source: [vendored encoder][lame], [export call site][export], [recording decoder][dsp].

### 4.21 Planned concepts are not installed algorithms

The source includes timing/key metadata, generic operation names, tempo-ratio warning helpers, and characterization seams. Those alone do not establish a working automatic analyzer or correction worker. Current branch documents explicitly mark durable tempo analysis/correction and key analysis/pitch correction **Pending**.

Therefore onset-envelope/autocorrelation beat detection, chroma/key-template correlation, semitone-to-frequency pitch shifting, beat-map warping, and pitch-preserving elastic stretching are not presented above as implemented features. See [tempo implementation status][tempo-plan] and [key implementation status][key-plan].

## 5. Verification, limitations, and maintenance

**Passed — local evidence review:** inspected both CI workflows and package scripts, Dockerfiles, source modules cited above, version/schema contracts, and upstream release history. Ran the required Git merge-log, ancestry, release-log, and release-diff checks. v1.0.3 ancestry returned success for downstream `HEAD` and nonzero for local `staging` and `main`.

**Passed — document checks:** all 41 local Markdown links resolve, code fences are balanced, and whitespace checks passed, including a direct check of this new untracked file.

**Not invoked:** application tests, new audio renders, listening tests, live browser tests, remote CI queries, infrastructure changes, and deployment. This is a documentation-only change; source-adjacent tests are cited as coverage locations, not claimed as freshly passing results. Existing unrelated working-tree changes were left intact.

**Limitations:** “all mathematical concepts” here means a source-traceable inventory of meaningful first-party algorithms plus identified delegated codec concepts, not every integer offset, CSS dimension, codec table entry, or mathematical operation inside external runtimes. Algorithms in proposed feature documents are separated from installed code. Historical hosting notes can lag the standalone-worker/Redis implementation; live service settings remain unverified.

**Portfolio integration:** this is a standalone Markdown reference next to the [existing portfolio overview](git-for-music.md). The current portfolio loader reads only `<slug>/<slug>.md`; this additional document is not automatically rendered as a separate website page. No route or renderer changes are required for the requested file deliverable.

Update this reference when upstream tags are promoted, processing algorithms/constants change, tempo/key features become implemented, CI jobs change, or deployment evidence supersedes the historical notes. Maintain source links and recheck Git ancestry before updating release claims.

## Source references

The links below resolve into the local sibling repositories. They support review from this workspace; private repository links will not be accessible to visitors reading an exported copy.

[baseline]: ../../../../../../git-for-music/docs/architecture/public-repo-baseline.md
[upstream]: ../../../../../../snakes-on-tape-studio/docs/UPSTREAM.md
[divergence]: ../../../../../../snakes-on-tape-studio/docs/architecture/downstream-divergence.md
[schema]: ../../../../../../snakes-on-tape-studio/packages/db/prisma/schema.prisma
[providers]: ../../../../../../snakes-on-tape-studio/src/app/product/providers.ts
[identity]: ../../../../../../snakes-on-tape-studio/src/lib/auth/current-user.ts
[daw-reference]: ../../../../../../snakes-on-tape-studio/src/app/lib/daw/README.md
[realtime]: ../../../../../../snakes-on-tape-studio/docs/architecture/daw-realtime-sync.md
[public-ci]: ../../../../../../git-for-music/.github/workflows/ci.yml
[product-ci]: ../../../../../../snakes-on-tape-studio/.github/workflows/ci.yml
[public-package]: ../../../../../../git-for-music/package.json
[product-package]: ../../../../../../snakes-on-tape-studio/package.json
[public-readme]: ../../../../../../git-for-music/README.md
[public-docker]: ../../../../../../git-for-music/src/Dockerfile
[hosting]: ../../../../../../snakes-on-tape-studio/docs/architecture/hosting-and-deployment.md
[runbook]: ../../../../../../snakes-on-tape-studio/docs/guides/railway-r2-deployment.md
[branching]: ../../../../../../snakes-on-tape-studio/docs/01_PROTOCOLS/repository-branching-workflow.md
[dsp]: ../../../../../../snakes-on-tape-studio/packages/server/app/lib/daw/server/jobs/noise-reduction-worker.ts
[worker-entry]: ../../../../../../snakes-on-tape-studio/packages/server/app/worker/noise-reduction-worker.ts
[completion]: ../../../../../../snakes-on-tape-studio/packages/server/app/lib/daw/server/jobs/noise-reduction-completion-prisma.ts
[readiness]: ../../../../../../snakes-on-tape-studio/packages/server/app/lib/daw/server/jobs/noise-reduction-worker-readiness.ts
[playback]: ../../../../../../snakes-on-tape-studio/src/app/lib/daw/engine/playback-engine.ts
[export]: ../../../../../../snakes-on-tape-studio/src/app/lib/daw/engine/export-engine.ts
[normalizer]: ../../../../../../snakes-on-tape-studio/src/app/lib/daw/state/local-segment-normalizer.ts
[segments]: ../../../../../../snakes-on-tape-studio/src/app/lib/daw/utils/segments.ts
[conflicts]: ../../../../../../snakes-on-tape-studio/packages/server/app/lib/daw/server/conflict-rules.ts
[visual]: ../../../../../../snakes-on-tape-studio/src/app/lib/daw/rendering/visual-renderer.ts
[waveforms]: ../../../../../../snakes-on-tape-studio/src/app/lib/daw/engine/waveform-cache.ts
[timing]: ../../../../../../snakes-on-tape-studio/src/app/lib/daw/utils/timing.ts
[tempo]: ../../../../../../snakes-on-tape-studio/packages/shared/src/tempo.ts
[gain]: ../../../../../../snakes-on-tape-studio/src/app/pages/groups/demo/components/daw/TrackGainControl.tsx
[noise-contract]: ../../../../../../snakes-on-tape-studio/packages/shared/src/noise-reduction.ts
[graph]: ../../../../../../snakes-on-tape-studio/src/app/pages/groups/demo/components/daw/version-tree-layout.ts
[reducer]: ../../../../../../snakes-on-tape-studio/src/app/lib/daw/state/operation-reducer.ts
[operations]: ../../../../../../snakes-on-tape-studio/packages/server/app/lib/daw/server/jobs/noise-reduction-operations.ts
[worker-prisma]: ../../../../../../snakes-on-tape-studio/packages/server/app/lib/daw/server/jobs/noise-reduction-worker-prisma.ts
[telemetry]: ../../../../../../snakes-on-tape-studio/packages/server/app/lib/daw/server/jobs/noise-reduction-telemetry.ts
[lame]: ../../../../../../snakes-on-tape-studio/src/public/vendor/lamejs/lame.all.js
[tempo-plan]: ../../../../../../snakes-on-tape-studio/docs/60_BRANCHES/audio-enhancements/per-track-tempo-detection-and-correction.md
[key-plan]: ../../../../../../snakes-on-tape-studio/docs/60_BRANCHES/audio-enhancements/per-track-key-detection-and-correction.md

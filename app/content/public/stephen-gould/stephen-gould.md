## What the role meant to me

![Stephen Gould logo]({{image}} "vfd-logo")
At Stephen Gould, I built an end-to-end data warehouse for company sales and internal business data. The work involved Python, PySpark, relational schema design, and ingestion pipelines within the Microsoft Fabric and Power BI ecosystem. The solution was organized around seven databases.

The most interesting part of the role was the engineering underneath the reports: understanding individual data sources, defining how their information should be represented, and creating a repeatable way to bring that information into the database management system. I had to independently research unfamiliar implementation problems and turn them into working software within the company's existing environment.

This experience helped establish my interest in data engineering. I enjoyed building the system that makes information available for analysis, especially the connections between source data, transformation logic, database structure, and recurring updates.

## Building the warehouse

### From individual sources to a shared data system

The warehouse brought company sales and internal data into a structured environment. My work included defining database schemas with Python and building the pipelines that moved source data into the warehouse.

A source's format does not automatically provide the structure needed downstream. The integration work involved deciding how incoming data should fit the destination model and expressing that relationship in code. That connected database design to the practical work of extracting, transforming, and loading records.

| Area | My work | Connection to data engineering |
| --- | --- | --- |
| Data modeling | Defined database schemas for the warehouse. | Structuring data for consistent storage and downstream use. |
| Source integration | Built Python/PySpark ingestion and transformation logic. | Connecting individual sources to a destination data model. |
| Recurring updates | Created an update method to bring data from each individual source into the DBMS every night. | Maintaining a useful dataset beyond the initial load. |
| Platform adaptation | Worked within the Microsoft Fabric and Power BI environment. | Delivering within an organization's existing infrastructure. |
| Independent problem solving | Researched unfamiliar implementation issues and developed solutions. | Learning new tools while resolving integration problems. |

### Making the warehouse update every night

The initial load was only part of the problem. I also created an update method that brought data from each individual source into the DBMS every night. That made the warehouse a recurring data workflow rather than a one-time collection of imported records.

The nightly process needed to connect each source to its transformation and destination. Thinking about the system at that level helped me separate the responsibilities: obtaining source data, preparing it for the database, and applying the update.

A nightly refresh also changes what “finished” means. The goal extends beyond successfully importing a dataset once: the system needs a repeatable method for incorporating the next day's source data. Building that method was one of the clearest connections between this internship and the data engineering work I want to pursue.

## Mathematical concepts behind the data workflow

These equations explain the structure of the warehouse and nightly refresh described above. They are conceptual models of the work, rather than a reconstruction of private company code. The available records do not establish whether the implementation used full replacements, incremental merges, change-data capture, or a particular scheduling mechanism.

### Source transformations as function composition

**Purpose:** describe how each source becomes data suitable for the warehouse.

Let $S_i^{(n)}$ represent source $i$ as read during nightly run $n$. Let $E_i$ extract its data, $T_i$ transform it into the destination representation, and $L_i$ prepare the database load:

$$
\begin{aligned}
P_i &= L_i\circ T_i\circ E_i \\
B_i^{(n)} &= P_i\!\left(S_i^{(n)}\right)
\end{aligned}
$$

The function composition reads from right to left: extract, transform, then load. $B_i^{(n)}$ represents the resulting load contribution from one source for one run. Each source can have its own extraction and transformation behavior while following the same overall pipeline structure.

This is the mathematical connection to modular integration code: a shared destination does not require every source to have the same input format or processing rules.

### Nightly refresh as a state transition

**Purpose:** describe how recurring source updates produce the next warehouse state.

Let $D^{(n)}$ be the warehouse state before a run, $m$ the number of participating sources, and $U$ the update operation:

$$
D^{(n+1)}=U\!\left(D^{(n)},B_1^{(n)},\ldots,B_m^{(n)}\right)
$$

The important relationship is that the next database state depends on the previous state and the data prepared from the individual sources. This notation leaves the actual write strategy open: it does not imply append-only loading, an upsert, or an atomic transaction spanning every source.

The seven databases describe the organization of the solution. They do not establish the number of upstream sources, so $m$ remains a separate quantity.

### Source coverage and refresh completion

**Purpose:** explain why completion needs to be considered across the entire source set.

Let $c_i^{(n)}$ equal 1 when source $i$ has been successfully applied for run $n$, and 0 otherwise. For $m>0$:

$$
\begin{aligned}
\mathrm{coverage}^{(n)} &= \frac{1}{m}\sum_{i=1}^{m}c_i^{(n)} \\
\mathrm{complete}^{(n)} &\iff \bigwedge_{i=1}^{m}\left(c_i^{(n)}=1\right)
\end{aligned}
$$

A job starting on schedule and every source completing are different events. This model expresses the completion condition implied by updating all individual sources. It is an explanatory model, not a claim that I implemented this exact metric or a monitoring dashboard.

### Refresh cadence and data freshness

**Purpose:** distinguish a nightly schedule from continuously current data.

Let $\tau_i$ be the last successful load time for source $i$. The age of that source's last successful load at time $t$ is:

$$
\begin{aligned}
A_i(t) &= t-\tau_i \\
A_{\mathrm{oldest}}(t) &= \max_{1\leq i\leq m}A_i(t)
\end{aligned}
$$

For an idealized schedule with interval $H$, immediate source availability, and instantaneous successful loads, $0\leq A_i(t)<H$. With nightly processing, $H$ is approximately one day. Actual availability also depends on source publication times, job duration, and failed or delayed runs.

These equations describe load age, not the age of every business event in the source. A recently loaded source can itself contain delayed information. The nightly method was a batch-update workflow; its schedule alone does not establish a real-time system or a guaranteed freshness service level.

## What I learned about the systems I prefer to build

### Why I would choose a more customizable architecture

I found the data engineering work more satisfying than working within Power BI's broader platform experience. Given the architectural choice, I would have preferred a custom cloud-hosted system with more direct control over the database, ingestion services, scheduling, and execution environment, rather than running PySpark within Microsoft's managed environment.

Microsoft Fabric and Power BI already provide cloud and managed capabilities. My preference is about the level of control: I like being able to define how components fit together, inspect their behavior, and change individual parts of the system when the requirements change.

I tend to prefer explicit code and lower-level abstractions, particularly around data movement, persistence, and background processing. That does not mean implementing every component from scratch. It means choosing established tools and libraries while retaining clear ownership of the application logic and the boundaries between services.

### Delivering within the available platform

That architectural preference did not prevent me from building useful software in the environment the company used. I learned the tools, designed the warehouse structures, implemented source-to-database pipelines, and created the nightly update method.

The experience gave me both a stronger technical preference and evidence of adaptability. I can work productively with managed platforms, understand the constraints they introduce, and still deliver the underlying data functionality. When I have more architectural freedom, I gravitate toward systems where the behavior is explicit and the components can be customized independently.

If I revisited a similar problem with that freedom, I would evaluate a relational database, separately deployable ingestion code, an explicit scheduler, and per-source operational visibility. That is how I would approach a future design; it is not a description of additional infrastructure deployed during this internship.

## How this connects to my later work

Stephen Gould gave me experience with relational data and recurring ingestion in the Microsoft ecosystem. At Atlas, I adapted to Firebase, document-oriented storage, and event-driven cloud functions. In Git for Music, I worked with PostgreSQL, Prisma, object storage, and application-owned backend services.

The tools changed, but the recurring questions stayed useful: where does the data come from, how should it be represented, what updates it, and how does another part of the system consume it? That is the continuity behind my interest in backend systems and data engineering.

## How I would explain this experience for a technical role

At Stephen Gould, I built a sales and internal-data warehouse within the Microsoft Fabric and Power BI ecosystem, using Python and PySpark for source integration and database preparation. I defined schemas, organized the solution around seven databases, and created a nightly update method that brought data from each individual source into the DBMS. The role strengthened my interest in data engineering and demonstrated my ability to deliver within an existing platform. It also clarified my preference for customizable cloud systems with explicit control over ingestion, storage, scheduling, and backend behavior.

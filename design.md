# GYM MANAGEMENT SYSTEM — MASTER FRONTEND BUILD STANDARD
## Kinetic Obsidian Design System · Engineering, UX, Code Quality & Continuous Testing Rules

**Document type:** Mandatory project instructions for the coding agent  
**Project:** Gym Management System frontend  
**Primary stack:** React + Vite + React Router + Tailwind CSS (use the versions already installed unless a change is justified)  
**Design references:** `DESIGN.md` and `kinetic_obsidian_palette.md`  
**Functional reference:** `Gym_Frontend_Pages_Requirements.pdf`  
**Priority:** Treat this document as the project's build contract. Read it before changing code.

---

# 1. Mission and non-negotiable principles

Build a complete, production-minded Gym Management System frontend that feels like a carefully art-directed, professionally engineered product—not a generic template or a collection of generated-looking dashboard screens.

The result must be:

1. **Functionally faithful:** follow the supplied frontend requirements and backend API contract. Do not invent business rules, endpoints, fields, statuses, roles, or capabilities.
2. **Visually intentional:** apply Kinetic Obsidian consistently, with purposeful hierarchy, restrained accent usage, realistic content density, and page-specific composition.
3. **Human-centered:** optimize for the real tasks of members, trainers, and administrators. Prioritize clarity, speed, error prevention, and predictable interaction over decoration.
4. **Maintainable:** use clear components, sensible file boundaries, readable names, and documented non-obvious logic.
5. **Tested continuously:** after every meaningful implementation unit, run the relevant checks, fix regressions immediately, and keep the project runnable.
6. **Honest about completion:** never claim a page, API integration, test, or workflow is complete unless it has actually been implemented and verified.

Do not attempt to disguise authorship or make claims about who wrote the code. The objective is a distinctive, polished, coherent product with no generic or careless design patterns.

## 1.1 Mandatory workflow

For every task:

1. Inspect the current project and the exact files involved.
2. Read the relevant functional requirements and design tokens.
3. State a short implementation plan before making broad changes.
4. Implement the smallest coherent unit.
5. Run formatting/lint/type/build checks that exist in the project.
6. Run or add relevant automated tests.
7. Start the app and inspect the changed screen in a browser when browser tooling is available.
8. Check responsive layouts and interaction states.
9. Fix all regressions caused by the change.
10. Summarize files changed, behavior delivered, checks actually run, and any remaining issue.

**Never batch a large number of unverified changes.** Do not build ten pages and only test at the end. Work in small vertical slices.

## 1.2 Do not damage existing work

- Inspect `package.json`, lockfile, Vite config, Tailwind config, entry points, router, and existing components before editing.
- Preserve the existing package manager and lockfile. Do not create a second lockfile.
- Do not replace existing configuration wholesale when a small compatible change is enough.
- Do not delete, rename, or move files unless required and explained.
- Do not overwrite a working implementation just to match a preferred personal structure.
- Avoid adding dependencies when native platform features or existing packages are sufficient.
- Before changing a dependency, explain why it is needed and check compatibility with the installed React/Vite/Tailwind versions.
- Never put secrets, private keys, or real credentials in source control.

---

# 2. Source-of-truth hierarchy and conflict handling

Use this precedence order:

1. **Functional behavior:** `Gym_Frontend_Pages_Requirements.pdf` and the backend's actual API contract.
2. **Exact design tokens:** `kinetic_obsidian_palette.md`.
3. **Visual direction and component guidance:** `DESIGN.md`.
4. **This document:** implementation discipline, quality gates, and clarifications where the source files are silent.

If a backend response or supplied assignment contradicts a design assumption, preserve the real contract and report the conflict. Do not silently invent a compromise.

## 2.1 Known design-file inconsistency

The two design references contain overlapping but not perfectly identical token values. For example, the YAML front matter in `DESIGN.md` includes a white `primary` token and a `primary-container` value, while its prose describes Electric Lime as the primary accent. The palette reference explicitly defines `#D4FF00` as the Kinetic Volt primary.

**Resolution:** use `kinetic_obsidian_palette.md` as the exact implementation source for color values and CSS variables. Use `DESIGN.md` for the brand personality, typography intent, density, layout, shape, and component direction. Do not mix competing hex values ad hoc. If a token genuinely needs to be added, define it once in the central theme and document why.

## 2.2 Functional requirements are not optional

- Implement the required pages, routes, roles, fields, actions, filters, API usage, validation, pagination, sorting, and error states from the requirements PDF.
- Do not omit a requirement because it is inconvenient to design.
- Do not invent a feature to make a dashboard look fuller.
- If a requirement is ambiguous or marked as an open question, isolate it and document it. Do not present a guess as confirmed behavior.
- Use the exact API route, HTTP method, request shape, response shape, enum values, and business rule supplied by the backend/requirements.
- Keep the API's 0-based pagination convention where specified. Convert page numbering only in the presentation layer when needed.
- Respect role boundaries: Guest, Member, Trainer, and Admin must not see or invoke unauthorized functions.
- A frontend guard improves UX; it does not replace backend authorization.

---

# 3. Product identity and visual direction

## 3.1 Brand character

Kinetic Obsidian is a focused, technical, high-performance gym operations interface. It should feel:

- Athletic, precise, disciplined, and operational.
- Dark and structured without becoming a wall of black cards.
- Data-dense where the task needs it, calm where the user needs to read or decide.
- Confident through typography, alignment, spacing, and information hierarchy—not through constant neon, glow, gradients, or animation.
- Designed for gym operators, trainers, and members who need to understand the current state quickly.

Avoid turning the product into a cyberpunk game HUD. It is a real management application, not a sci-fi control panel.

## 3.2 Palette tokens

Use these exact tokens as the central palette. Define them centrally as CSS custom properties and map them into Tailwind according to the installed Tailwind version.

### Brand

| Token | Value | Intended use |
|---|---|---|
| `--color-primary` | `#D4FF00` | Main brand accent; primary CTA; selected/active state where appropriate |
| `--color-primary-hover` | `#BCE600` | Hover state for primary actions only |
| `--color-primary-dim` | `rgba(212, 255, 0, 0.12)` | Quiet selected/active surface |
| `--color-on-primary` | `#0B0E13` | Text/icons on Volt surfaces |

### Surfaces

| Token | Value | Intended use |
|---|---|---|
| `--surface-ground` | `#0B0E13` | Deepest app background / persistent sidebar |
| `--surface-base` | `#111319` | Main page canvas |
| `--surface-card-low` | `#191C21` | Table wraps, panel backgrounds |
| `--surface-card-mid` | `#20232A` | Standard cards and KPI panels |
| `--surface-card-high` | `#2B2E36` | Dialogs, elevated panels, nested surfaces |
| `--surface-bright` | `#36393F` | Menus, popovers, floating controls |

### Borders

| Token | Value | Intended use |
|---|---|---|
| `--border-subtle` | `#1E222A` | Quiet separators |
| `--border-default` | `#2D323C` | Standard card/input boundary |
| `--border-strong` | `#3F4552` | Active/hover boundary when needed |
| `--border-accent` | `rgba(212, 255, 0, 0.4)` | Selected/focused accent boundary |

### Text

| Token | Value | Intended use |
|---|---|---|
| `--text-high` | `#FFFFFF` | Page titles and key values |
| `--text-default` | `#E1E4EC` | Main content |
| `--text-muted` | `#949AA8` | Supporting copy and metadata |
| `--text-faint` | `#5C6270` | Low-priority metadata only; never use for essential text |

### Semantic status colors

| Meaning | Value | Use |
|---|---|---|
| Success | `#22C55E` | Confirmed/successful state |
| Warning | `#F59E0B` | Pending, caution, near-capacity |
| Danger | `#EF4444` | Destructive action, cancellation, error |
| Info | `#38BDF8` | Informational category or link |
| Neutral | `#94A3B8` | Inactive/historical state |

Use status color with a label and/or icon. Never communicate status by color alone.

### Session lifecycle mapping

Use the actual backend enum values. The design references describe these visual meanings:

- `BOOKED`: sky blue / informational.
- `CONFIRMED`: lime / verified.
- `COMPLETED`: slate / historical.
- `CANCELLED`: red / cancelled.
- `NO_SHOW`: amber / warning discrepancy.

Do not silently rename or merge backend enum values. Verify the actual enum spelling/casing before coding. A completed session and a confirmed session must not look identical.

## 3.3 Palette usage discipline

- Lime is a deliberate signal, not a background color for half the interface.
- Use lime for the main action, selected navigation, a meaningful active indicator, or an important metric—not every icon, heading, border, and badge simultaneously.
- Amber is for caution and operational attention, not generic decoration.
- Cyan/sky is informational, not a second primary brand color.
- Red is reserved for destructive or error states.
- Most of the interface should be built from the neutral surface scale.
- Do not introduce purple/blue gradients, random pastel accents, or a new color family without a real product reason.
- Avoid large areas of pure white. Use the specified text hierarchy.

## 3.4 Typography

Use the type system defined in `DESIGN.md`:

- **Space Grotesk:** headlines and page titles.
- **Hanken Grotesk:** body text, controls, labels, and general UI.
- **JetBrains Mono:** timestamps, IDs, currency/financial figures, compact telemetry, and technical metadata only.

Do not use monospace for every paragraph or every label. It is a purposeful data typeface.

Suggested scale:

| Style | Font | Size / line height | Weight |
|---|---|---|---|
| Headline XL | Space Grotesk | 44 / 52 px desktop; 32 / 38 px mobile | 700 |
| Headline LG | Space Grotesk | 32 / 40 px desktop; 26 / 32 px mobile | 600 |
| Headline MD | Space Grotesk | 22 / 28 px | 600 |
| Headline SM | Space Grotesk | 18 / 24 px | 600 |
| Body LG | Hanken Grotesk | 16 / 24 px | 400 |
| Body MD | Hanken Grotesk | 14 / 20 px | 400 |
| Body SM | Hanken Grotesk | 12 / 16 px | 400 |
| Label LG | JetBrains Mono | 14 / 18 px | 600 |
| Label MD | JetBrains Mono | 12 / 16 px | 500 |
| Label SM | JetBrains Mono | 10 / 14 px | 600 |
| Data display | JetBrains Mono | 28 / 32 px | 700 |

Typography rules:

- Use sentence case for normal headings and navigation.
- Use uppercase sparingly for compact technical labels/statuses.
- Do not make every heading oversized.
- Keep body copy readable and avoid long lines.
- Do not use arbitrary font sizes throughout the app; extend the central type scale only when justified.
- Load fonts efficiently; avoid blocking rendering unnecessarily. Include sensible fallback fonts.

## 3.5 Shape, spacing, and borders

Use the compact geometry described by the design reference:

- Controls: generally 4px radius.
- Cards: generally 8px radius.
- Outer panels/modals: generally 12px radius.
- Full pill: only for compact status chips and small counters where it makes semantic sense.
- Do not make every input, card, button, and panel a pill.
- Use the spacing scale consistently: 2, 4, 8, 12, 20, 32, 48px as appropriate.
- Do not invent one-off gaps (e.g. 17px, 23px, 37px) without a layout reason.
- Use 1px borders to establish boundaries. Do not put heavy shadows around every element.
- Prefer surface contrast, alignment, and whitespace over decorative borders.

---

# 4. Layout and responsive behavior

## 4.1 Main breakpoints

Follow the supplied design reference:

- **Desktop:** 1280px and wider; 12-column grid, 24px gutters, 32px outer margins.
- **Tablet:** 768px–1279px; 8-column grid, 16px gutters, 24px outer margins.
- **Mobile:** below 768px; 4-column grid, 12px gutters, 16px outer margins.

Use responsive CSS/Tailwind utilities rather than fixed desktop dimensions. Check intermediate widths, not only the three breakpoint endpoints.

## 4.2 Authenticated application shell

- Provide a consistent shell for Member, Trainer, and Admin while allowing role-specific navigation.
- Desktop sidebar target width: approximately 260px; a compact 64px rail may be used only where it improves a real workflow and remains understandable.
- Main content must have a clear max-width/available-width strategy and not stretch dense tables across an unusably wide canvas.
- Top bar should contain only useful global controls: page context, user/account controls, and notifications/search only if requirements support them.
- Avoid a floating glass panel on every screen. A restrained translucent header may be used only when it improves scrolling context.
- The mobile shell must replace the desktop sidebar with a clear, accessible navigation pattern. Do not simply shrink the desktop sidebar until labels collide.

## 4.3 Page composition

Do not force every page into the same template.

Choose the layout according to the task:

- Data management: page heading + primary action + filter row + table + pagination.
- Profile/details: identity summary + grouped information sections + relevant actions.
- Scheduling: date controls + availability/slot grid + clear selected state + confirmation.
- Dashboard: a small number of useful summary metrics + the next operational tasks + a relevant activity list.
- Forms: concise introduction + logical field groups + inline validation + explicit submit/cancel actions.
- Empty state: explain why there is no data and offer a relevant next step only if one exists.

Use asymmetric layout only when it improves hierarchy. Do not create asymmetry just to avoid a symmetrical look.

## 4.4 Data density

- Make important information scannable.
- Avoid huge empty hero sections in operational dashboards.
- Avoid compressing everything into tiny text and 32px controls.
- Keep important content visible above the fold when practical.
- For tables, preserve essential columns and allow secondary information to move into row details or responsive cards on smaller screens.
- Use horizontal scrolling only when necessary, and make it obvious and usable.

---

# 5. Anti-generic / anti-"AI slop" design quality gate

The following patterns are not automatically wrong in every context, but they are prohibited when used without a clear functional or brand reason. The design must demonstrate intent rather than blindly combine popular UI trends.

## 5.1 Avoid these visual clichés

- Generic centered hero with a huge vague slogan, one paragraph, two buttons, and a gradient blob.
- Repeating exactly three equal feature cards with a generic icon, heading, and paragraph on every landing page.
- The same symmetrical 3-column card grid on every screen.
- Every content block wrapped in a card with a border, shadow, and rounded corners.
- Purple-to-blue gradients, gradient text, rainbow accents, random radial glows, and decorative neon orbs.
- Glassmorphism applied to the header, sidebar, cards, tables, dialogs, and dropdowns all at once.
- Huge soft shadows on every panel.
- Excessive border radii and pill-shaped controls everywhere.
- Decorative background grids, dot patterns, blobs, floating circles, or noise textures that do not support the product's information.
- Fake charts, fake activity feeds, invented member counts, invented revenue, and decorative analytics with no source.
- Random stock imagery or generic gym photos used as filler in admin screens.
- Emoji used as the primary icon system.
- Inconsistent icon packs, mixed outline/filled weights, or arbitrary icon sizes.
- Gradient text for headings.
- Repeated use of the same generic dashboard composition for every role.
- Excessive uppercase text and letter spacing.
- Tiny low-contrast metadata that looks stylish but cannot be read.
- Decorative loading skeletons that remain after data has loaded or mimic fake content too closely.
- Toasts for every tiny interaction when inline feedback is clearer.
- Animations that make the interface feel like a demo rather than a working product.

## 5.2 Better alternatives

| Weak/generic treatment | Better product-minded alternative |
|---|---|
| Generic marketing slogan | Specific value statement tied to gym operations |
| Three identical feature cards | Show the actual workflow, schedule, membership detail, or meaningful product capability |
| Cards around every paragraph | Use section spacing, dividers, grouped rows, and clear typographic hierarchy |
| Gradient background to create depth | Use the Kinetic Obsidian surface scale and disciplined borders |
| Glow around every button | Use a clear primary/secondary/destructive hierarchy |
| Hover effect on every element | Hover only on genuinely interactive elements |
| Generic icon decoration | Use one consistent icon family with accurate meaning |
| Fake chart to fill a dashboard | Use real API-backed metrics or omit the chart |
| Generic “Get Started” copy | Use precise action labels such as “Book a session” or “Save changes” |
| Placeholder lorem ipsum | Use realistic, concise copy based on the actual product and requirements |
| Repeated identical layouts | Compose each page around its user task and information priority |

## 5.3 Copywriting rules

- Use direct, specific labels.
- A button must describe the action: “Save changes”, “Cancel session”, “Add trainer”, “View training record”.
- Avoid empty marketing phrases such as “Unlock your potential”, “Revolutionize your fitness”, “Seamless experience”, “Powerful platform”, “Next-generation solution”, and similar filler.
- Do not use lorem ipsum in finished screens.
- Do not invent claims, testimonials, member statistics, pricing, or performance promises.
- Avoid fake user names like “John Doe” in product screenshots. If demo data is needed, use clearly fictional but plausible data and keep it consistent.
- Ensure empty, error, and success messages explain what happened and what the user can do next.

## 5.4 Purpose test for every visual flourish

Before adding a gradient, glow, shadow, animation, icon, pattern, hover effect, or extra card, ask:

1. What user problem does this solve?
2. Does it communicate state, hierarchy, affordance, or brand identity?
3. Would removing it make the task harder?
4. Is it consistent with the Kinetic Obsidian system?
5. Does it reduce readability, performance, or accessibility?

If there is no clear answer, do not add it.

---

# 6. Interaction and motion rules

## 6.1 Hover

- Hover is only for elements that can actually be interacted with: buttons, links, menu items, selectable rows, and other clear controls.
- Do not add hover effects to static headings, decorative icons, non-interactive cards, paragraphs, or dashboard metrics.
- Do not make a whole card look clickable if only one small action inside it is interactive.
- Hover must not be the only way to discover an action; touch and keyboard users must have equivalent access.
- Keep hover changes subtle: a small surface/border/text change is usually enough.
- Avoid scaling, bouncing, rotating, large glows, or dramatic color shifts on ordinary controls.
- Do not apply `transition-all` globally. Animate only the properties that actually change.
- Do not add pointer cursors to non-interactive elements.

## 6.2 Motion

Motion is optional and must have a purpose.

Allowed when useful:
- Short, subtle menu/dialog transitions.
- A restrained loading indicator.
- A small state transition that helps users understand a change.
- A meaningful status pulse only when the state is genuinely time-sensitive or live.

Avoid:
- Bounce-on-load.
- Constant pulsing on decorative elements.
- Large parallax or scroll-jacking.
- Repeated entrance animations on every dashboard card.
- Animations that delay access to controls or content.
- Infinite loops unless they communicate a real ongoing state.

Respect `prefers-reduced-motion`. Remove or substantially reduce non-essential animation and smooth scrolling when the user requests reduced motion. The interface must remain fully usable without animation.

## 6.3 Interaction states

Every interactive component must define the relevant states:

- Default.
- Hover (pointer devices only).
- Focus-visible (keyboard).
- Active/pressed.
- Disabled.
- Loading/submitting.
- Success.
- Error.
- Selected/current, where relevant.

Do not simulate disabled controls only by reducing opacity; use the actual disabled semantics and explain why an unavailable action is unavailable when necessary.

## 6.4 Forms

- Every input must have a persistent, programmatically associated label.
- Placeholder text is an example, not a replacement for a label.
- Validate at the correct time: on blur or submit as appropriate; avoid shouting errors on every keystroke.
- Show field-specific server errors beside the related field.
- Preserve entered values after recoverable errors.
- Disable duplicate submissions while a request is in progress.
- Show a clear submitting state and a success/failure result.
- Use correct input types, autocomplete values, and keyboard behavior.
- Group related fields logically.
- Do not reset a form after a failed request.
- Destructive or irreversible actions require a confirmation dialog where specified.

## 6.5 Tables, filters, and pagination

- Provide clear loading, empty, error, and populated states.
- Show the current sort direction when sorting is supported.
- Debounce search only where appropriate and avoid stale request races.
- Keep filter values visible and allow users to clear them.
- Validate date ranges (`from <= to`) before sending requests.
- Preserve the required newest-first order where specified.
- Respect 0-based API pagination.
- Keep pagination controls accessible and announce changes where useful.
- Use row actions that are explicit and do not make the whole row unexpectedly clickable.
- Ensure a table remains usable at tablet/mobile sizes.

---

# 7. Accessibility and inclusive UX

Target WCAG 2.2 AA as the baseline, while adopting stronger practices where practical.

Mandatory checks:

- Semantic HTML: use buttons for actions, anchors/links for navigation, headings in a logical order, and real form controls.
- Keyboard: all functionality must work without a mouse.
- Focus: provide a clearly visible `:focus-visible` state with sufficient contrast; never remove the browser outline without a replacement.
- Focus order: logical and predictable; dialogs must manage focus correctly and return focus when closed.
- Labels: inputs, icon-only buttons, and controls must have accessible names.
- Images: meaningful alt text for informative images; empty alt for purely decorative images.
- Color: never use color as the only signal.
- Contrast: check text and controls against their actual surfaces, including muted text and disabled states.
- Dialogs: accessible name, modal semantics, Escape behavior where appropriate, focus trapping, and focus restoration.
- Tables: correct header relationships and accessible labels.
- Status updates: announce important async feedback without making every tiny update disruptive.
- Touch targets: aim for at least 44×44 CSS px for primary touch controls; never fall below WCAG 2.2 AA minimum target sizing requirements without a valid exception.
- Zoom/reflow: check at 200% zoom and narrow viewport widths.
- Reduced motion: respect user preference.
- Do not use `div` or `span` as a fake button.
- Do not use icon-only controls without accessible labels/tooltips where appropriate.

Accessibility is not a finishing pass. Build it into each component.

---

# 8. React architecture and code standards

## 8.1 General React rules

- Use functional components and hooks.
- Keep components focused on one responsibility.
- Extract reusable UI only when there is a real repeated pattern or a clear abstraction.
- Avoid both extremes: giant page components and premature over-componentization.
- Keep business logic out of deeply nested JSX.
- Avoid unnecessary state. Derive values from existing state when possible.
- Use stable keys for mapped elements.
- Avoid mutating React state directly.
- Avoid unnecessary effects; do not use `useEffect` for values that can be calculated during render.
- Clean up subscriptions, timers, and event listeners.
- Handle async request cancellation/races where relevant.
- Do not suppress React warnings without understanding and fixing the cause.
- Do not use array indexes as keys when list identity can change.
- Avoid prop drilling when a small context or a well-scoped composition solves the real problem; do not create global context for every value.

## 8.2 Component boundaries

Suggested responsibility split:

- `pages/`: route-level composition and page data orchestration.
- `layouts/`: shared navigation, shell, and outlet composition by role.
- `components/ui/`: reusable low-level controls.
- `components/common/`: shared product components such as page header, empty state, table, status badge, and dialogs.
- `components/<role>/`: components truly specific to Member, Trainer, or Admin.
- `context/`: app-wide state with a clear owner, such as authentication.
- `hooks/`: reusable stateful behavior.
- `services/`: API client and domain-specific API calls.
- `utils/`: pure helpers with no UI side effects.
- `router/`: route definitions and route guards.

Keep the existing project structure if it already provides equivalent boundaries.

## 8.3 Naming

- Components and component files: PascalCase.
- Hooks: `useSomething`.
- Variables/functions: camelCase.
- Constants: UPPER_SNAKE_CASE only for true constants.
- Use domain terms from the requirements consistently (`Member`, `Trainer`, `Session`, `Membership`, etc.).
- Avoid vague names such as `data2`, `thing`, `temp`, `handleStuff`, or `commonFunction`.

## 8.4 Error handling

- Handle loading, success, empty, and error states explicitly.
- Centralize common API error parsing and authentication handling.
- Do not swallow exceptions silently.
- Do not show raw stack traces or internal implementation details to users.
- Log actionable development information without exposing tokens or personal data.
- Avoid duplicate toast + inline error for the same event unless both serve different purposes.
- If an action fails because of a server-side conflict, re-fetch affected data when the requirements call for it.

## 8.5 Security and privacy

- Never hardcode access tokens, passwords, API secrets, or private credentials.
- Use environment variables for public configuration only; remember Vite-exposed variables are bundled into client code and are not secret.
- Do not trust client-side role checks as authorization.
- Do not store sensitive data unnecessarily in localStorage.
- Avoid rendering untrusted HTML. Do not use `dangerouslySetInnerHTML` unless a reviewed, sanitized use case requires it.
- Do not log authentication tokens or personal data.
- Validate and normalize user input, but rely on the server for authoritative validation.
- Use HTTPS API URLs outside local development.

---

# 9. Code comments and documentation — mandatory standard

The code must be understandable to another developer who did not participate in the implementation.

## 9.1 Comment before each meaningful code block

Add a concise explanatory comment **immediately before each meaningful logical code block** when it helps explain the block's purpose, business rule, side effect, or non-obvious decision.

Examples of blocks that usually deserve a comment:
- A group of imports only when the grouping is not self-evident.
- A component's main responsibility when it is not obvious from its name.
- API calls and request lifecycle handling.
- State initialization with non-obvious derivation.
- Event handlers that enforce a business rule.
- Effects, subscriptions, cleanup, and async cancellation.
- Conditional rendering for role permissions or session lifecycle.
- Data transformation and sorting/filtering.
- Form validation and server error mapping.
- Reusable configuration objects and route guards.
- Complex JSX sections or accessibility behavior.
- Any workaround or non-obvious compatibility decision.

**Do not add meaningless comments** such as:
- `// Import React`
- `// Create a variable`
- `// Return the component`
- `// This is a button`

Comments must explain **why**, **what rule**, or **what effect**, not repeat the syntax.

## 9.2 File-level comments

For files containing meaningful business logic, add a short file-level comment or JSDoc block that states:
- What the file is responsible for.
- Which domain concept it handles.
- Any important assumptions or constraints.

Do not force a file header into trivial one-line constants or tiny presentational components if it adds no information.

## 9.3 JSDoc

Use JSDoc for reusable utilities, hooks, services, and non-trivial functions when the input/output or side effects are not obvious. Document parameters, return values, thrown errors, and important invariants.

## 9.4 Keep comments accurate

- Update comments whenever code behavior changes.
- Remove stale or misleading comments.
- Do not use comments to hide unfinished work.
- Mark unresolved work with `TODO:` only when it has a concrete explanation and, where possible, a linked requirement or issue.
- Never claim a block was tested if it was not.

---

# 10. API integration and business behavior

The supplied functional requirements and backend contract are authoritative.

## 10.1 API client

- Use one shared API client/service layer.
- Centralize base URL configuration, authorization header handling, JSON parsing, and normalized API errors.
- Avoid repeating `fetch` configuration across every page.
- Do not assume every successful response has the same shape; follow the actual API contract.
- Handle empty bodies and non-JSON error responses safely.
- Do not retry non-idempotent requests automatically unless the backend contract explicitly supports safe retries.
- Avoid race conditions when filters/search cause repeated requests.
- Handle 401 centrally according to the required auth flow.
- Handle 403 distinctly from 404 and 409.
- Preserve server validation details when mapping `fieldErrors` to form controls.

## 10.2 Error status behavior

Follow the page-specific requirements. Common meanings include:

- `400`: invalid input/filter/request; show actionable validation feedback.
- `401`: unauthenticated/expired session; follow the specified global authentication redirect/handling.
- `403`: authenticated but not allowed; do not reveal protected data.
- `404`: resource not found; show a proper not-found state with a useful back action where specified.
- `409`: business conflict or invalid state transition; show the server's relevant message and refresh affected data when required.
- `500` / `503`: service failure/unavailable; show a calm retry path where appropriate.

Do not map every error to “Something went wrong”.

## 10.3 Business rules

Examples explicitly described in the supplied requirements include:
- Member session cancellation is available only for eligible statuses and only when more than two hours remain before the session; otherwise show the specified disabled explanation.
- Date filters must enforce `from <= to`.
- A member's active membership is derived from the membership list and the current date where specified; do not assume a dedicated statistics endpoint exists.
- A trainer profile is read-only for the trainer; editing is an admin capability where specified.
- A 409 invalid status transition must surface the server message and refresh the relevant session state.
- Admin behavior must not automatically inherit member-only restrictions unless the requirements/backend confirms it.

These examples are not permission to invent missing behavior. Verify each rule against the page-specific requirement before implementation.

## 10.4 No fake data in production flows

- Do not use hardcoded arrays to make a page appear functional when an API is required.
- Mock data is allowed only for isolated development/test/demo fixtures and must be clearly separated from production services.
- Do not display fabricated KPI numbers, fees, member counts, sessions, or analytics as if they came from the backend.
- When an API is not yet available, show an explicit development placeholder or documented blocked state rather than fake success.

---

# 11. Continuous testing and quality gates

Testing is continuous and mandatory—not a final optional phase.

## 11.1 Before implementation

- Inspect existing scripts in `package.json`.
- Identify the current lint, format, test, and build commands.
- Inspect the app's current baseline. Run the existing checks before major changes when practical.
- Record pre-existing failures so they are not incorrectly attributed to the current task.

## 11.2 After every meaningful change

After implementing a component, page, route, service, or shared behavior:

1. Run the relevant unit/component tests.
2. Run lint and formatting checks if configured.
3. Run a production build at meaningful milestones.
4. Start the dev server and inspect the changed route in a browser when browser tools are available.
5. Check the browser console and network panel for runtime errors, failed requests, warnings, and missing assets.
6. Check keyboard operation and responsive behavior.
7. Fix regressions before moving to the next unit.

Do not wait until all pages are finished.

## 11.3 Recommended test layers

Use existing tools first. If the project has no test setup, propose and add a minimal compatible setup rather than installing a large stack without reason.

- **Unit tests:** pure helpers, validators, formatters, business-rule functions.
- **Component tests:** forms, buttons, dialogs, status badges, filters, tables, loading/empty/error states.
- **Integration tests:** auth context, route guards, API service behavior, role-specific navigation.
- **End-to-end tests:** core journeys for Guest, Member, Trainer, and Admin.
- **Visual/responsive checks:** key screens at desktop, tablet, and mobile widths.
- **Accessibility checks:** keyboard, focus, labels, contrast, dialog behavior, reduced motion.

React Testing Library tests should focus on user-visible behavior rather than internal component implementation. Playwright is appropriate for browser-level journeys and responsive checks when available.

## 11.4 Minimum test scenarios

At minimum, cover:

### App and routing
- App starts without runtime errors.
- Every required route renders the expected page.
- Unknown routes show a useful not-found page.
- Protected routes redirect unauthenticated users correctly.
- Users cannot access another role's protected pages through the UI.
- Refreshing a nested route works in the configured deployment environment.

### Authentication
- Valid login.
- Invalid credentials.
- Loading/submitting state.
- 401/expired session behavior.
- Logout clears the expected client session state.
- Role-based redirect after login.
- Register/forgot/reset flows only if specified and supported.

### Forms
- Required-field validation.
- Invalid format/range validation.
- Server `fieldErrors` mapping.
- Duplicate submit prevention.
- Failed submission preserves entered values.
- Successful submission updates or navigates as required.

### Tables and filters
- Loading state.
- Empty state.
- API error state.
- Search and filters.
- Date range validation.
- Sorting.
- Pagination including 0-based API mapping.
- Row action visibility and eligibility.

### Session workflows
- Correct rendering for every supported lifecycle status.
- Member cancellation eligibility.
- Cancellation disabled within the two-hour cutoff.
- Confirmation dialog behavior.
- 409 conflict response and refresh behavior.
- 404 and 403 behavior.
- Completed session link to training record where specified.

### Responsive and accessibility
- Sidebar/navigation at desktop and mobile.
- Tables at tablet/mobile widths.
- No unintended horizontal page overflow.
- Keyboard-only operation.
- Visible focus.
- Dialog focus and Escape behavior.
- 200% zoom/reflow.
- Reduced-motion preference.

## 11.5 Build/test failure policy

- Never ignore a failing test because “the page looks fine”.
- Never delete or weaken a test just to get a green result.
- Do not change expected behavior without checking the requirement.
- If a failure is unrelated and pre-existing, document the exact failure and evidence.
- If a tool cannot be run in the environment, say so explicitly; do not pretend it passed.
- Do not claim “all tests pass” unless the relevant test command completed successfully.

## 11.6 Browser inspection

For each major page or shared layout, inspect:
- Desktop around 1440px wide.
- Laptop around 1280px.
- Tablet around 900px.
- Mobile around 390px and 360px.
- At least one intermediate width where layout transitions.
- Empty, loading, error, and populated states.
- Long names, long email addresses, large numbers, missing avatars/images, and multi-line labels.

Check for:
- Overlapping text.
- Clipped content.
- Misaligned columns.
- Unintended scrollbars.
- Buttons outside the viewport.
- Sticky headers covering focused elements.
- Modal overflow.
- Broken image/font loading.
- Low contrast and tiny click targets.

---

# 12. Performance and reliability

- Avoid unnecessary re-renders and expensive calculations in render paths.
- Do not add `useMemo`/`useCallback` everywhere; use them when there is a measured or clear referential-stability reason.
- Lazy-load route-level pages when it provides a real benefit and does not complicate the app unnecessarily.
- Optimize images and use appropriate dimensions/formats.
- Avoid huge dependencies for tiny utilities.
- Avoid layout shifts by reserving image/media dimensions.
- Use pagination for large datasets as specified; do not fetch an unbounded list unless the API requires it.
- Debounce search carefully and cancel/ignore stale requests.
- Use loading states that do not cause layout jumps.
- Avoid repeated polling unless live updates are a confirmed requirement.
- Keep bundle size and console warnings under control.

---

# 13. Data formatting and localization

- Use consistent date/time formatting across the app.
- Respect the backend's timezone semantics; do not silently convert local gym time to UTC or vice versa.
- Use a shared formatter for dates, times, and currency.
- Do not hardcode currency symbols or locale assumptions if the requirements/backend specify a different convention.
- Keep numeric data aligned where useful.
- Handle missing/null values intentionally (`—` or a clear empty label), not as `undefined`, `null`, or `NaN`.
- Do not fabricate data when a field is absent.
- Keep UI copy consistent and proofread.
- If Arabic/RTL support is required, implement it deliberately with logical CSS properties and test both directions. Do not assume it is required unless the source says so.

---

# 14. Icons, imagery, and assets

- Use one consistent icon library already present in the project; if none exists, choose one lightweight, consistent library and document the choice.
- Keep icon stroke/fill, size, and alignment consistent.
- Use icons to improve recognition, not to decorate every line.
- Icon-only controls require accessible names.
- Avoid emoji as a replacement for professional UI icons.
- Use real product-relevant imagery only where it adds context (e.g. public-facing gym content), not as filler behind operational data.
- Do not invent logos, partner marks, certifications, or testimonials.
- Use local assets with meaningful filenames.
- Provide alt text and appropriate image fallback behavior.

---

# 15. Routing, authentication, and role boundaries

- Keep route definitions centralized.
- Use nested routes/layouts where they reduce duplication.
- Use `<Outlet />` correctly in shared layouts.
- Implement a clear authentication provider and role guard if the architecture requires them.
- Do not duplicate `BrowserRouter`; mount it once at the application entry point.
- Avoid scattered role checks throughout random JSX. Centralize route authorization and reuse capability helpers where appropriate.
- Redirect unauthorized users predictably.
- Do not treat hiding a navigation item as sufficient authorization.
- Preserve deep links and handle unknown routes.
- Keep route paths aligned with the requirements PDF.

---

# 16. Page implementation protocol

Implement pages in vertical slices. For each page:

1. Read its exact page specification.
2. Confirm role, route, purpose, API endpoints, fields, filters, actions, and page-specific errors.
3. Identify reusable components that already exist.
4. Build the page skeleton and layout.
5. Add the real data flow.
6. Add loading, empty, error, success, and disabled states.
7. Add validation and permissions.
8. Add responsive behavior.
9. Add component/integration tests.
10. Run browser inspection and fix issues.
11. Mark the page complete only when its acceptance checklist passes.

Do not mark a page complete merely because its initial visual layout exists.

## 16.1 Shared components to build once

Build and reuse only when the same behavior is genuinely shared:

- API client and normalized API error.
- Auth provider and role guard.
- DataTable with loading/empty/error/pagination/sort states.
- FilterBar with search/status/date filters.
- StatusBadge for session/membership/plan statuses.
- ConfirmDialog for destructive actions.
- FormField and server-error mapping.
- SlotPicker for date/available-slot selection.
- WeeklySchedule where required.
- Prescription rows editor with required row validation.
- Toast/Banner/EmptyState.
- PageLayout and role-aware authenticated shell.

Avoid building an abstraction with dozens of props that is harder to understand than the pages using it.

---

# 17. Definition of done

A task/page is complete only when all applicable items are true:

- [ ] Requirements were read and implemented accurately.
- [ ] Correct role and route are enforced.
- [ ] API contract is followed; no invented endpoint or payload.
- [ ] Loading, empty, error, and success states are handled.
- [ ] Validation and server errors work.
- [ ] Buttons and links perform the advertised action.
- [ ] No dead controls or fake interactions remain.
- [ ] Responsive behavior is checked.
- [ ] Keyboard and focus behavior are checked.
- [ ] Hover/motion are restrained and purposeful.
- [ ] Comments explain non-obvious logic and business rules.
- [ ] Relevant automated tests exist and pass.
- [ ] Lint/format/build checks pass, or pre-existing failures are documented.
- [ ] Browser console has no new errors or warnings caused by the change.
- [ ] No accidental fake data, placeholder copy, or unfinished debug UI remains.
- [ ] Final report accurately states what was and was not verified.

---

# 18. Required final report after each implementation task

At the end of each task, provide a concise report with:

1. **Implemented:** exact pages/components/behaviors completed.
2. **Files changed:** list of created/modified files.
3. **Tests run:** exact commands and actual results.
4. **Browser checks:** routes and viewport sizes actually inspected.
5. **Known issues:** unresolved requirements, backend blockers, or failures.
6. **Next smallest step:** the next logical implementation unit.

Never report a command as successful if it was not run. Never state that a browser check happened if browser access was unavailable.

---

# 19. Practical command discipline

Before choosing a command, inspect `package.json` and use the scripts that actually exist. Common examples (not assumptions about this repository):

- Development server: `npm run dev`
- Production build: `npm run build`
- Lint: `npm run lint`
- Unit tests: `npm run test`
- End-to-end tests: `npx playwright test`

Do not blindly run commands that are not defined. If a required check is missing, propose the smallest compatible setup and ask before introducing substantial tooling.

---

# 20. External references and standards

These references inform the quality rules in this document. Use official standards/documentation for technical decisions; treat design-critique articles and community pattern lists as heuristic guidance, not absolute laws.

## Accessibility and motion
- W3C — Web Content Accessibility Guidelines (WCAG) 2.2: https://www.w3.org/TR/WCAG22/
- W3C WAI — What's New in WCAG 2.2: https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/
- MDN — `prefers-reduced-motion`: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion

## Testing
- React Testing Library — Guiding principles: https://testing-library.com/docs/react-testing-library/intro/
- Playwright — Introduction: https://playwright.dev/docs/intro
- Playwright — Writing tests and web-first assertions: https://playwright.dev/docs/writing-tests
- Playwright — Best practices: https://playwright.dev/docs/best-practices

## Human-centered visual quality / generic design pattern review
- Illos — AI slop website checklist: https://illos.dev/guides/ai-slop-website-checklist
- Impeccable — UI anti-pattern reference: https://subclaude.com/slop/
- GitHub — AI slop patterns reference: https://github.com/borghei/Claude-Skills/blob/main/engineering/design-auditor/references/ai_slop_patterns.md

The anti-generic design references are diagnostic checklists, not proof that a particular design was made by AI. Do not blindly ban every pattern listed there. Use the purpose test: retain a pattern only when it clearly supports the actual user task and the established brand.

---

# 21. Final instruction to the coding agent

Treat this document, the functional requirements PDF, `DESIGN.md`, and `kinetic_obsidian_palette.md` as active project references.

**Do not rush. Do not generate the entire application in one pass. Do not stop testing until the end. Do not invent data or business behavior. Do not decorate for decoration's sake.**

Build one reliable, coherent slice at a time. Keep the code understandable with useful comments before meaningful logic blocks. After each slice, run the checks, inspect the actual interface, fix the problems, and only then continue.

The quality target is not “looks impressive in one screenshot.” The target is a complete, accessible, responsive, realistic application that remains understandable and reliable as the project grows.
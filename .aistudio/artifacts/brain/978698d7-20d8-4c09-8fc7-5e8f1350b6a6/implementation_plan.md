# Digital Invitation Marketplace & Studio

A modular digital invitation storefront and customization studio where customers browse categorized HTML/CSS/JS invitation templates, place an order via bank transfer with WhatsApp receipt verification, customize text and photos in any language, and share a live invitation link once `canAccess` is enabled in Firebase.

## User Review & Critical Decisions

> [!IMPORTANT]
> The decisions below reflect your preferences from our design check-in. Please review them and click **Proceed** to begin implementation, or request any adjustments before we start building.

- **Aesthetic & Brand Language**: Modern Editorial Luxury palette (warm ivory canvas, parchment surfaces, deep charcoal ink, and brushed antique gold accents) with an English storefront and full Unicode support for Sinhala, Tamil, and English text inside invitation templates.
- **Manual Bank Transfer & `canAccess` Gate**: Checkout displays the template price, bank account details, and a direct WhatsApp receipt button. Submitting an order writes the invitation record to Firestore with `canAccess: false` so you can verify the payment receipt and flip `canAccess` to `true` directly inside the Firebase Console.
- **Clean, Modular & Commented Codebase**: Application UI widgets, store configuration, template engine, and individual HTML/CSS/JS invitation folders are cleanly separated and thoroughly commented so every function and template is easy to read and extend.
- **Starter Template Categories (Recommended Default)**: Four starter HTML/CSS/JS template modules across **Wedding**, **Birthday**, **Celebration**, and **Corporate** categories, structured so dropping in a new template folder and registering it takes only a few lines.

---

## 1. Overview & Core Concept

- **What It Does**: Customers browse curated digital invitations by category, inspect an interactive live preview populated with sample data, sign in with Google, and place a manual bank-transfer order. Once an order exists, customers access their personal dashboard to track activation status (`Pending Verification` vs. `Active`), customize placeholder text and event photos, and copy their unique shareable invitation link.
- **Target Audience**: Event hosts (couples, families, party planners, businesses) purchasing bespoke digital invitations, paired with a streamlined workflow for the studio owner who adds new HTML/CSS/JS templates and approves payments in Firebase.
- **Key Value**: Combines the visual freedom of standalone HTML/CSS/JS invitation designs with instant placeholder binding, multi-language Unicode support, and zero-gateway payment verification via Firebase.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Browse & Filter Storefront**: Visitors land on an editorial showcase featuring a hero highlight, category filter tabs (`All`, `Wedding`, `Birthday`, `Celebration`, `Corporate`), and a 3-column invitation card grid displaying clean template previews, category metadata, and prices.
2. **Live Template Preview & Checkout**: Selecting any card opens a contiguous studio view with a live interactive preview frame (desktop/mobile viewport toggle) alongside a checkout panel showing the price, bank account details (bank name, account number, branch, holder), a one-click copy button, and a WhatsApp receipt link. Signing in with Google and clicking **Confirm Order** creates the user's invitation document in Firestore with `canAccess: false`.
3. **User Panel & Customization Studio**: From the **My Invitations** dashboard, authenticated users see every ordered invitation, its current `canAccess` state, and a customized editor:
   - While `canAccess` is `false`: Users see a clear pending-verification banner with their order reference, bank details, and WhatsApp receipt button, and can prepare draft text/images or preview privately.
   - Once `canAccess` is set to `true` in Firebase: The invitation unlocks for live sharing—users can save text/image edits anytime, open the live invitation URL, and copy the shareable link for guests.
4. **Public Guest Invitation View**: Opening a shareable invitation link renders the standalone HTML/CSS/JS template in an isolated full-viewport frame with all `{{placeholders}}` and uploaded images injected. If `canAccess` is `false`, guests see a polite "Invitation Pending Activation" notice instead of the event page.

### Visual Identity & Theme

- **Aesthetic Direction**: Modern Editorial Luxury inspired by bespoke stationery houses—generous whitespace, fine hairline dividers, single-level card elevation, and unboxed typographic metadata (no pill-badge clutter).
- **Color Palette & Mood** *(60-30-10 Distribution)*:
  - *Canvas (60%)*: Warm Ivory (`--background: #FAF7F2`)
  - *Structural Surfaces (30%)*: Soft Parchment (`--surface: #F2ECE1`), Crisp Paper (`--card: #FFFFFF`), and Hairline Borders (`rgba(28, 25, 23, 0.10)`)
  - *Ink & Typography*: Deep Charcoal (`#1C1917`) and Warm Stone (`#6B635B`)
  - *Primary Accent (10%)*: Brushed Antique Gold (`--primary: #9A6E2B`, hover `#7D571E`) reserved strictly for primary CTAs, active category tabs, and focus rings.
- **Typography & Hierarchy**:
  - *Display & Invitation Headlines*: `Cormorant Garamond` (SemiBold 600) with `text-wrap: balance` to prevent orphan headline words.
  - *Body & Controls*: `Plus Jakarta Sans` (Regular 400 / Medium 500) for crisp legibility at 15px–16px.
  - *Prices & Order References*: Tabular numerals (`tabular-nums`) for clean alignment.
- **Component Styling & Layout**:
  - *Top Bar Contract*: Strict 3-zone single-row header (Studio Wordmark — concise single-line links for `Catalog`, `How It Works`, `My Invitations` — single `Sign In` / Account button).
  - *Homepage Ceiling*: 3 focused sections (Editorial Hero → Category Filter & Featured Grid → How It Works & Payment Guide) plus a clean footer.
- **Interactive Feedback & Motion**: Subtle 2px card lift on hover (`160ms` ease-out), instant clipboard copy confirmations, skeleton loading states while Firestore syncs, and clear inline validation messages.

---

## 3. Key Product Decisions & Trade-Offs

- **Template Engine Using Isolated `iframe` (`srcDoc`) + `{{placeholder}}` Binding**
  - *Chosen Approach*: Each invitation template consists of plain HTML, CSS, and JS strings stored in its own dedicated template folder with a small manifest describing its category, price, default values, editable fields, and image slots. At render time, a tiny commented renderer injects user values (safely escaped for text) and image sources into `{{key}}` placeholders and renders the result inside a sandboxed `iframe`.
  - *Why*: Custom CSS and JavaScript inside any future invitation template will never clash with the storefront's Tailwind styles or React lifecycle, and you can build templates using standard HTML/CSS/JS outside React and drop them straight in.
  - *Alternatives Considered*: Rendering templates directly as React JSX components—rejected because it forces template authors to convert HTML/CSS/JS into React code.

- **Client-Side Image Compression for Zero-Config Image Uploads**
  - *Chosen Approach*: Each template defines image slots (e.g., couple photo, birthday portrait, event banner). Users can either paste an image URL or upload a photo from their device; uploaded photos are automatically resized and compressed in the browser (capped to fit comfortably inside Firestore's document limits) before saving.
  - *Why*: Works immediately with Firestore and Auth without needing external storage buckets or complex CORS setup, while remaining safe and fast.
  - *Alternatives Considered*: Requiring external URLs only (poor user experience) or adding extra cloud bucket provisioning.

- **Database Persistence & `canAccess` Control in Firestore**
  - *Chosen Approach*: Store all purchased invitations in Firestore with `ownerId`, `templateId`, `orderCode`, `canAccess` (default `false`), `details` (text map), and `images` (image map). Security rules ensure owners can read/edit their own draft details and images, **cannot** change `canAccess` from the client, and guests can read an invitation by its public link **only** when `canAccess == true`.
  - *Why*: Directly fulfills your admin workflow—you simply open Firestore in the Firebase Console, find the invitation order, and toggle `canAccess` from `false` to `true`—while preventing users from unlocking their own invitations via browser developer tools.

---

## 4. Technical Architecture & Data Strategy

### System & Modular Architecture

```
┌───────────────────────────────────────────────────────────────────────────┐
│                         Application Shell & Router                        │
│        (Top Bar · Auth Context · Hash/Path Routing · Error Boundary)      │
└──────────────┬───────────────────────────┬───────────────────────┬────────┘
               │                           │                       │
               ▼                           ▼                       ▼
┌──────────────────────────┐ ┌──────────────────────────┐ ┌────────────────┐
│   Storefront & Checkout  │ │      User Dashboard      │ │  Guest Viewer  │
│  · Hero & Category Tabs  │ │  · Purchased Invites     │ │  · Reads link  │
│  · Template Card Grid    │ │  · Pending / Active View │ │  · Checks      │
│  · Live Preview Modal    │ │  · Text & Image Editor   │ │    canAccess   │
│  · Bank & WhatsApp Flow  │ │  · Shareable URL Copy    │ │  · Renders     │
└──────────────┬───────────┘ └──────────────┬───────────┘ │    Template    │
               │                            │             └───────┬────────┘
               └──────────────┬─────────────┘                     │
                              ▼                                   ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                     Modular Core & Template Registry                      │
│  · Store Config (Bank Account, WhatsApp Number, Currency)                 │
│  · Reusable UI Widgets (Navbar, TemplateFrame, ImageUploader, Modal)      │
│  · Template Folders (Wedding / Birthday / Celebration / Corporate)        │
│    └─ Each folder: template HTML + CSS + JS + field/image manifest        │
│  · Placeholder Renderer (Injects text & images safely into HTML/CSS/JS)   │
└─────────────────────────────┬─────────────────────────────────────────────┘
                              │
                              ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                     Firebase Auth & Cloud Firestore                       │
│  · Google Sign-In (auth state gate)                                       │
│  · Firestore Security Rules (enforces owner-only writes, locks canAccess, │
│    and restricts public guest reads to documents where canAccess == true) │
└───────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State

- **Template Registry (Code-Driven Folders)**:
  - Each template module defines: `id`, `name`, `category`, `price`, `currency`, `description`, `previewImage`, `fields` (label, key, type, placeholder, multiline), `imageSlots` (key, label, recommended aspect), `html`, `css`, and `js`.
  - Storefront payment settings (bank name, account number, account holder, branch, WhatsApp number) live in a single top-level configuration file with clear comments.
- **Firestore Collections**:
  - `users/{userId}`: Stores authenticated user profile (`uid`, `displayName`, `email`, `createdAt`).
  - `invitations/{invitationId}`: Stores each purchased invitation:
    - `ownerId`: Owner's Firebase `uid` (immutable)
    - `ownerEmail` / `ownerName`: For easy identification in Firebase Console when checking WhatsApp receipts
    - `orderCode`: Human-friendly reference code (e.g., `INV-4821`) shown in WhatsApp message and Firebase Console
    - `templateId`: Reference to the chosen template folder
    - `templateTitle` & `price`: Snapshot of purchased template info
    - `canAccess`: Boolean (`false` on creation; toggled to `true` by admin in Firebase Console)
    - `details`: Map of `{{placeholder}}` text values (supports English, Sinhala, Tamil, etc.)
    - `images`: Map of compressed image data URLs or external URLs keyed by slot ID
    - `createdAt` / `updatedAt`: Server timestamps

### Interactive Component & State Mapping

- **Category Filter & Search**: Client-side filtering across the template registry updates the visible grid without extra database reads.
- **Preview & Checkout Drawer**: Switching between desktop/mobile widths updates the `TemplateFrame` preview container; submitting the order validates auth, generates an `orderCode`, writes the new `invitations` document with `canAccess: false`, and redirects the user to their dashboard with a WhatsApp receipt link pre-filled with the `orderCode` and template name.
- **Dashboard Editor & Image Uploader**: Selecting an invitation opens a split editor (form controls + image upload/URL slots on the left, live `TemplateFrame` preview updating in real time on the right). Clicking **Save Changes** writes updated `details` and `images` to Firestore via `updateDoc` (never touching `canAccess`).
- **Shareable URL & Access Gate**: The public route loads the requested `invitationId` from Firestore. If `canAccess === true`, it compiles the HTML/CSS/JS with saved `details` and `images` and renders the full-screen interactive invitation. If `canAccess === false` or inaccessible, it displays a refined "Pending Verification" card without leaking private details.

### Security & Firestore Strategy

- **Firestore Security Rules**:
  - Users can only create `invitations` where `ownerId == request.auth.uid` and `canAccess == false`.
  - Users can update `details`, `images`, and `updatedAt` on their own invitations, while rules strictly block clients from modifying `canAccess`, `ownerId`, or `createdAt` (only the Firebase Console / Admin can flip `canAccess` to `true`).
  - Single-document `get` on `invitations/{id}` is permitted when `resource.data.canAccess == true` (so guests with the exact link can view the active invitation) or when `resource.data.ownerId == request.auth.uid` (so owners can see their pending orders). List queries are strictly scoped to `resource.data.ownerId == request.auth.uid`.

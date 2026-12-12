# Sgt.X 孤心俱乐部（SgtX）

A personal indie-collage website and private club space ("Sgt.X 孤心俱乐部") featuring Notion-like block writing, curated photography albums ("缝影"), visitor letters, article comments, fine-grained member visibility controls, and a hidden couple's sanctuary.

## Language

### Brand & Space

**Club**:
The site identity and creative universe named "Sgt.X 孤心俱乐部", always anchored by the fixed header mark `SgtX`.
_Avoid_: Blog, portfolio, platform

**Gatefold Door**:
The full-screen origami-collage entrance curtain ("把这里拉开。") shown on a visitor's first entry in a browser session before revealing the homepage canvas.
_Avoid_: Splash screen, loading page, welcome modal

**Turntable Slot**:
One of the two curated record cards ("今日的唱片" and "本周的唱片") displayed in the homepage `ON THE TURNTABLE` section and editable by the Owner.
_Avoid_: Music player, playlist widget

**Club Placeholder Room**:
One of the four atmosphere-preserving rooms from the reference layout (`音乐室`, `放映室`, `听歌记录`, `艺术工具`) rendered as handmade collage pages reserved for future expansion.
_Avoid_: Dead link, stub route

### People & Access

**Owner**:
The single site administrator (SgtX) with exclusive rights to author articles, manage Fengying Albums, moderate comments and letters, edit Turntable Slots, issue accounts/invites, and grant permissions.
_Avoid_: Admin, superuser, moderator

**Member**:
An authenticated person holding an account created or invited by the Owner, who may belong to zero or more Circles and may hold individual content allowlist grants.
_Avoid_: Registered user, subscriber, customer

**Visitor**:
An unauthenticated guest browsing public content; cannot access private content or management tools, and can only submit Letters or moderated Comments on public Articles.
_Avoid_: Anonymous user, guest account

**Invite Token**:
A single-use, time-limited link issued by the Owner allowing a designated person to activate their Member account and set a password.
_Avoid_: Signup link, referral code

**Circle**:
A named permission group created by the Owner (e.g., 俱乐部成员, 挚友) used to grant visibility to Articles and Fengying Albums in bulk.
_Avoid_: Role, tier, tag

**Visibility Policy**:
The access rule attached to an Article or Fengying Album specifying whether it is public (`public`), restricted to the Owner (`private`), or restricted to selected Circles and/or explicitly allowlisted Members (`restricted`).
_Avoid_: Permission flag, privacy level

### Content & Interaction

**Article**:
A long-form written work authored by the Owner in draft or published state, governed by a Visibility Policy.
_Avoid_: Post, note, blog entry

**Article Block**:
A discrete structural unit inside an Article (heading, paragraph, quote, list, checklist, code block, divider, or image) manipulated via block-editor semantics.
_Avoid_: Rich text chunk, markdown line

**Comment**:
A reader response attached to a specific Article, optionally replying to one top-level Comment; Member comments publish immediately while Visitor comments require Owner approval.
_Avoid_: Reply note, discussion item

**Letter**:
A message submitted by a Visitor or Member through the "来信" stationery form, optionally marked by the sender as eligible for public display, and triaged by the Owner.
_Avoid_: Contact form, feedback, DM

**Letter Wall**:
The public showcase inside the "来信" page displaying Letters approved for public display together with any handwritten-style Owner reply.
_Avoid_: Guestbook, message board

### Photography ("缝影")

**Fengying Album**:
A curated photo collection under the "缝影" section created and managed exclusively by the Owner, governed by its own independent Visibility Policy.
_Avoid_: Gallery folder, image set

**Photo**:
An individual image belonging to a Fengying Album, carrying an optional caption, capture date, and display order, whose underlying media binary inherits the parent album's Visibility Policy.
_Avoid_: Attachment, upload

### Secret Space

**Secret Paper Ball**:
The crumpled paper-ball collage element placed on the homepage that acts as a covert trigger for the Secret Space.
_Avoid_: Hidden button, easter egg link

**Secret Space Pass**:
An independent, explicit capability flag granted only by the Owner to selected accounts (and implicitly held by the Owner) permitting entry to the Secret Space; completely decoupled from Circles.
_Avoid_: VIP role, admin flag

**Secret Space**:
The reserved blank sanctuary exclusively for the Owner and their partner; invisible in behavior to anyone lacking a Secret Space Pass, who instead receive a harmless decoy note when clicking the Secret Paper Ball.
_Avoid_: Private page, lover route

# User Profile Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Wire the Profile page to the profile API (view/edit details, manage avatar).

**Architecture:** `Profile.tsx` owns page-local state (`user`, `countries`, `avatarVersion`), fetched on mount, and passes them to the sidebar and `ProfileDetails`. Every mutating response replaces `user`. No Redux slice changes.

**Tech Stack:** React 19, TypeScript, axios (`src/api/axios.ts`), react-toastify, plain CSS.

**Spec:** `docs/superpowers/specs/2026-12-01-user-profile-design.md` (API: `../server/docs/handoff-user-profile.md`)

## Global Constraints

- Do not modify `src/store/*` (user decision).
- Avatar: types `image/png`, `image/jpeg`, `image/webp`; max `1048576` bytes; copy says "up to 1 MB".
- PATCH sends only changed fields; cleared fields are `null`, never `""`.
- Phone is E.164 (`+` then 7–15 digits); DOB `YYYY-MM-DD`; country sends `code`, shows `name`.
- Email is read-only (API ignores it).
- Avatar image URL: `http://localhost:3000/api/auth/me/avatar?v=${avatarVersion}`, shown only when `user.hasAvatar`.
- Errors: branch on `error.response.data.error.code`; `VALIDATION_ERROR` message is `field: reason; field: reason`.
- No test runner exists in this project: verification is `npx tsc -b`, `npm run lint`, and manual browser checks. No git repo, so no commit steps.

## Review Focus

- Whitespace-only first/last name: send trimmed; if empty, block with a field error rather than sending `""`.
- Save with no real changes (edit then revert): Save stays disabled / sends nothing (API rejects an empty PATCH).
- Same file chosen twice after a failed upload: file input is reset so `onChange` fires again.
- User with `phone/dateOfBirth/country = null`: inputs render empty, country shows a "Select country" placeholder, and saving untouched fields doesn't send them.
- Fetch of `/auth/me` fails (401/network): error state with Retry, no blank crash.

---

### Task 1: API client functions

**Files:** Modify `src/util/http.ts` (append)

**Interfaces:**
- Produces:
  - `interface IUser { userId: number; userName: string; firstName: string; lastName: string; email: string; phone: string | null; dateOfBirth: string | null; country: string | null; hasAvatar: boolean }`
  - `interface ICountry { code: string; name: string }`
  - `type ProfilePatch = Partial<Pick<IUser, "firstName" | "lastName" | "phone" | "dateOfBirth" | "country">>`
  - `fetchMe(): Promise<IUser>`, `fetchCountries(): Promise<ICountry[]>`, `updateProfile(patch: ProfilePatch): Promise<IUser>`, `uploadAvatar(image: string): Promise<IUser>` (PUT `{ image }`), `removeAvatar(): Promise<IUser>`
  - `AVATAR_URL: string` (the avatar endpoint, no query)
  - `getApiError(error: unknown): { code: string; message: string }` — extracts `response.data.error`, falls back to `{ code: "NETWORK_ERROR", message: "Something went wrong. Please try again." }`

- [ ] **Step 1:** Add the types and functions above using the shared `api` instance, following the existing style (no console logging, errors rethrown).
- [ ] **Step 2:** Run `npx tsc -b`. Expected: no errors.

### Task 2: Page-level data loading in Profile.tsx

**Files:** Modify `src/pages/Profile.tsx`

**Interfaces:**
- Consumes: `fetchMe`, `fetchCountries`, `IUser`, `ICountry` (Task 1)
- Produces: `<ProfileDetails user={IUser} countries={ICountry[]} avatarVersion={number} onUserChange={(u: IUser) => void} onAvatarChange={(u: IUser) => void} />` — `onAvatarChange` replaces user AND bumps `avatarVersion` to `Date.now()`.

- [ ] **Step 1:** Replace the `useSelector` name/email reads with local state `user: IUser | null`, `countries`, `avatarVersion` (init `Date.now()`), `loadState: "loading" | "error" | "ready"`. On mount load `fetchMe()` and `fetchCountries()` in parallel; expose a `load()` used by a Retry button in the error state.
- [ ] **Step 2:** Sidebar uses `user` for name/email; avatar renders `<img className="avatar" src={`${AVATAR_URL}?v=${avatarVersion}`} alt="" />` when `user.hasAvatar`, else initials. Show "Loading…" / error+Retry instead of the Profile tab content while not ready (Orders tab still works).
- [ ] **Step 3:** Render `<ProfileDetails …/>` with the props above (compile errors for the new props are expected until Task 3).

### Task 3: Editable form + avatar in ProfileDetails

**Files:** Modify `src/components/ProfileDetails.tsx`, `src/components/ProfileDetails.css`

**Interfaces:**
- Consumes: Task 2's props; `updateProfile`, `uploadAvatar`, `removeAvatar`, `getApiError`, `AVATAR_URL`
- Produces: `buildPatch(user: IUser, form: { firstName: string; lastName: string; phone: string; dateOfBirth: string; country: string }): ProfilePatch` (exported from the component file, pure) — trims strings, maps `""` to `null` for phone/dateOfBirth/country, includes only fields that differ from `user`.

- [ ] **Step 1:** Remove the hard-coded `countries` array and `console.log`. Convert the form to controlled inputs initialised from `user` (names `firstName`, `lastName`, `phone`, `dateOfBirth`, `country`); email input `readOnly`. Country `<select>` has an empty "Select country" option plus `countries` (`value=code`, label=`name`).
- [ ] **Step 2:** Implement `buildPatch`. Save is disabled while `Object.keys(buildPatch(...)).length === 0` or while submitting; Discard resets form state to `user`. Empty first/last name after trim → local field error, no request.
- [ ] **Step 3:** On submit call `updateProfile(patch)`, then `onUserChange(result)` and a success toast. On `VALIDATION_ERROR`, split `message` on `"; "`, then on the first `": "`, into a `Record<field, reason>` shown in a `.field__error` element under the matching input; other errors → error toast with `message`.
- [ ] **Step 4:** Photo card: hidden `<input type="file" accept="image/png,image/jpeg,image/webp">` triggered by "Upload photo". On change: reject wrong type or `file.size > 1048576` with an error toast (no request); else read via `FileReader.readAsDataURL`, `uploadAvatar`, then `onAvatarChange(result)`. Always reset `input.value = ""`. "Remove" is shown/enabled only when `user.hasAvatar`, calls `removeAvatar` then `onAvatarChange`. Show the image (same URL as Task 2) or initials in the large avatar. Change copy to "PNG, JPG or WebP, up to 1 MB." Map `INVALID_AVATAR`/`AVATAR_TOO_LARGE`/`PAYLOAD_TOO_LARGE` to the toast via `getApiError` message (fallback text for `PAYLOAD_TOO_LARGE`).
- [ ] **Step 5:** Add `.field__error` style (small, red) and make `.avatar img` fill the circle (`object-fit: cover`, `border-radius: inherit`) in `ProfileDetails.css` / `Profile.css` as needed.
- [ ] **Step 6:** Run `npx tsc -b` and `npm run lint`. Expected: no new errors.

### Task 4: Manual verification

Requires the server running on :3000 and `npm run dev` on :5173, logged in.

- [ ] Open `/profile`: fields prefilled from the API; countries list has ~249 entries.
- [ ] Change phone to `12345` → inline "phone: …" error; to `+919876543210` → saves, toast, sidebar unchanged.
- [ ] Change first name → sidebar name updates immediately; reload keeps it.
- [ ] Clear phone and save → persists as empty (`null`); revert an edit → Save disabled.
- [ ] Upload a valid PNG → avatar appears in card and sidebar; upload a >1 MB file and a renamed `.txt` → error toast, no change; remove → initials return.
- [ ] Stop the server, reload `/profile` → error state with Retry; restart and Retry loads.

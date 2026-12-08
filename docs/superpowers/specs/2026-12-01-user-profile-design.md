# User Profile Integration — Design (short)

Status: approved by user 2026-12-01. API contract: `../server/docs/handoff-user-profile.md`.

## Intent
Wire the existing static Profile page (`pages/Profile.tsx`, `components/ProfileDetails.tsx`) to the profile API so users can view/edit phone, DOB, country, name and manage an avatar.

## Goals
- Profile page loads the user (`GET /auth/me`) and countries (`GET /countries`) on visit.
- Edit firstName, lastName, phone, dateOfBirth, country via `PATCH /auth/me` (changed fields only; cleared → `null`).
- Avatar upload (`PUT`), display (`GET ?v=`), remove (`DELETE`); validate png/jpeg/webp and ≤ 1 MB client-side.
- Inline field errors from `VALIDATION_ERROR`; toasts for success/other errors.

## Non-goals
- No changes to the Redux auth slice (user's call: page fetches its own data).
- No email/password/userName editing. Orders tab untouched.

## Anti-goals
- Stale data shown in the sidebar after a save.
- Sending empty strings instead of `null`.

## Constraints
- Existing stack: React 19, axios instance (`api/axios.ts`, withCredentials), react-toastify, plain CSS.
- Avatar `<img>` relies on same-site cookie (localhost dev); cross-site would need blob URLs (out of scope).

## Approaches
Considered: (A) extend Redux slice with profile fields; (B) page-local state fetched on visit. User chose **B**: simpler, avoids slice churn. Trade-off: slice `firstName`/`lastName` go stale after an edit; grep confirmed nothing else reads them.

## Design (decided)
- `util/http.ts`: add `IUser`, `ICountry`, `fetchMe`, `fetchCountries`, `updateProfile`, `uploadAvatar`, `removeAvatar`.
- `Profile.tsx` owns `user`, `countries`, `avatarVersion` in local state; fetches on mount; shows loading and error+retry; passes user + setters to sidebar and `ProfileDetails`. Every PATCH/PUT/DELETE response replaces `user`.
- `ProfileDetails`: email read-only; countries from API (show name, send code); diff against loaded user to build PATCH; field errors parsed from `field: reason; ...` message; avatar card with file picker, validation, upload, remove; copy fixed to "up to 1 MB".
- Sidebar avatar shows the image when `hasAvatar`, else initials.

## Left to the builder
Component/file splitting, CSS for error text and image avatar, exact toast wording, whether to extract a shared `Avatar` component.

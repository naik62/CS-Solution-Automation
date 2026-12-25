# Test Plan: playwright.dev

**URL:** https://playwright.dev/  
**Scope:** Page title and the "Get started" link only.

---

## 1. Page title

**Assumption:** Fresh browser session; navigate to `https://playwright.dev/`.

**Steps:**
1. Open `https://playwright.dev/`.
2. Read the document title.

**Expected:** Title is `Fast and reliable end-to-end testing for modern web apps | Playwright`.

**Pass:** Exact title match.  
**Fail:** Title missing, empty, or different text.

---

## 2. "Get started" link

**Assumption:** Fresh browser session; homepage loaded.

**Steps:**
1. Open `https://playwright.dev/`.
2. Locate the link with accessible name / visible text **Get started**.
3. Confirm it is visible and enabled.
4. Click **Get started**.

**Expected:**
- Link targets `/docs/intro` (absolute: `https://playwright.dev/docs/intro`).
- Navigation lands on the intro docs page.

**Pass:** Link present, clickable, and navigates to `/docs/intro`.  
**Fail:** Link missing, wrong href, or navigation does not reach intro docs.

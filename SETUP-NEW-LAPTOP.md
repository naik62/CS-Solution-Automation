# Setup on a new laptop

Clone this repo (personal: [naik62/CS-Solution-Automation](https://github.com/naik62/CS-Solution-Automation)):

```powershell
git clone https://github.com/naik62/CS-Solution-Automation.git
cd CS-Solution-Automation
npm ci
npx playwright install
```

`.env` is included in this personal repo (lab config also documented on Confluence). Confirm values still match your lab, then:

```powershell
npx playwright test tests/seed.spec.ts --workers=1
```

Useful suites:

```powershell
npx playwright test tests/admin --workers=1
npx playwright test tests/agent --workers=1
npx playwright test --workers=1; start playwright-report\scenarios.html
```

Do **not** push `.env` into shared team remotes (e.g. `core-testing-repo`) unless the team agrees.

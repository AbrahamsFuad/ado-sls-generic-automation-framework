# Demo Workflow: MC2453 - Add Negative Authentication Test

## Complete, Tested Workflow for Creating a Negative Auth API Test

This document contains the **exact, working sequence** for the demo. All steps have been tested and verified.

---

## Prerequisites

- GitHub CLI installed at: `C:\Program Files\GitHub CLI\gh.exe`
- Authenticated with GitHub (run `gh auth login` if first time)
- Repository: `ado-sls-generic-automation-framework`

---

## Full Demo Workflow

### **Step 1: Git Setup**
```powershell
cd 'C:\Development\public_share\ado-sls-generic-automation-framework-1'
git checkout main
git pull
git checkout -b feature/MC2453_Add_Negative_Auth
```

### **Step 2: Add Negative Authentication Test**

Edit file: `tests/api/auth.api.spec.ts`

Add this test **inside the existing `describe` block**, after the last test (after line 40):

```typescript
  test('POST /auth/login - Reject login with invalid credentials @regression', async ({ authClient }) => {
    const invalidCredentials = {
      username: credentials.username,
      password: 'wrongpassword',
      expiresInMins: 30,
    };

    const response = await authClient.login(invalidCredentials);

    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.message).toContain('Invalid credentials');
  });
```

### **Step 3: Run Tests (Verify All Pass)**
```powershell
& 'C:\Program Files\nodejs\npm.cmd' test -- auth.api.spec.ts --reporter=html
```

**Expected Output:**
```
Running 4 tests using 4 workers
  ✓ POST /auth/login - Successful authentication @smoke
  ✓ GET /auth/me - Return the authenticated user details @smoke
  ✓ GET /auth/me - Reject an invalid token @regression
  ✓ POST /auth/login - Reject login with invalid credentials @regression (NEW)
  4 passed (2.5s)
```

### **Step 4: Commit Changes**
```powershell
git add tests/api/auth.api.spec.ts
git commit -m "test(auth): add negative login test for invalid credentials

Add new test case for POST /auth/login with invalid credentials to validate error handling. Verify response status is 400 and contains 'Invalid credentials' message. Tagged with @regression.

MC2453"
```

### **Step 5: Push to Remote**
```powershell
git push -u origin feature/MC2453_Add_Negative_Auth
```

### **Step 6: Create Pull Request via GitHub CLI**

Use the full path to gh CLI:

```powershell
& 'C:\Program Files\GitHub CLI\gh.exe' pr create `
  --title "test(auth): add negative login test for invalid credentials" `
  --body "## Changes
- Added new test case for POST /auth/login with invalid credentials
- Test validates error handling for wrong password scenario
- Expects HTTP 400 response with 'Invalid credentials' message
- Tagged with @regression for regression test suite

## Ticket
MC2453

## Test Verification
✅ All tests passing (4 passed)
- POST /auth/login - Successful authentication @smoke
- GET /auth/me - Return the authenticated user details @smoke
- GET /auth/me - Reject an invalid token @regression
- POST /auth/login - Reject login with invalid credentials @regression (NEW)

## Test Evidence
- Framework: Playwright
- Execution time: 2.5 seconds
- Report: HTML report generated in reports/html/index.html" `
  --base main `
  --head feature/MC2453_Add_Negative_Auth
```

**Expected Output:**
```
Creating pull request for feature/MC2453_Add_Negative_Auth into main in AbrahamsFuad/ado-sls-generic-automation-framework

https://github.com/AbrahamsFuad/ado-sls-generic-automation-framework/pull/<number>
```

---

## Quick Reference Commands

### Full Path to GitHub CLI
```
C:\Program Files\GitHub CLI\gh.exe
```

### Full Path to npm
```
C:\Program Files\nodejs\npm.cmd
```

### Test File Location
```
tests/api/auth.api.spec.ts
```

### HTML Report Location
```
reports/html/index.html
```

---

## Demo Script (All-in-One)

Save as `demo.ps1` and run:

```powershell
$REPO = 'C:\Development\public_share\ado-sls-generic-automation-framework-1'
$GH = 'C:\Program Files\GitHub CLI\gh.exe'
$NPM = 'C:\Program Files\nodejs\npm.cmd'

# Step 1: Setup branch
cd $REPO
git checkout main
git pull
git checkout -b feature/MC2453_Add_Negative_Auth

# Step 2: Add test (manual - show in editor)
Write-Host "⏸️  PAUSE: Add the test to tests/api/auth.api.spec.ts" -ForegroundColor Yellow
Write-Host "   (Test code is in DEMO_WORKFLOW_MC2453.md Step 2)"
Read-Host "Press Enter when done"

# Step 3: Run tests
Write-Host "`n✅ Running tests..." -ForegroundColor Green
& $NPM test -- auth.api.spec.ts --reporter=html
if (-not $?) { Write-Host "❌ Tests failed!"; exit 1 }
Write-Host "✅ All tests passed!"

# Step 4: Commit
Write-Host "`n✅ Committing..." -ForegroundColor Green
git add tests/api/auth.api.spec.ts
git commit -m "test(auth): add negative login test for invalid credentials

Add new test case for POST /auth/login with invalid credentials to validate error handling. Verify response status is 400 and contains 'Invalid credentials' message. Tagged with @regression.

MC2453"

# Step 5: Push
Write-Host "`n✅ Pushing to remote..." -ForegroundColor Green
git push -u origin feature/MC2453_Add_Negative_Auth

# Step 6: Create PR
Write-Host "`n✅ Creating Pull Request..." -ForegroundColor Green
& $GH pr create `
  --title "test(auth): add negative login test for invalid credentials" `
  --body "## Changes
- Added new test case for POST /auth/login with invalid credentials
- Test validates error handling for wrong password scenario
- Expects HTTP 400 response with 'Invalid credentials' message
- Tagged with @regression for regression test suite

## Ticket
MC2453

## Test Verification
✅ All tests passing (4 passed)
- POST /auth/login - Successful authentication @smoke
- GET /auth/me - Return the authenticated user details @smoke
- GET /auth/me - Reject an invalid token @regression
- POST /auth/login - Reject login with invalid credentials @regression (NEW)" `
  --base main `
  --head feature/MC2453_Add_Negative_Auth

Write-Host "`n✅ DEMO COMPLETE!" -ForegroundColor Green
```

---

## Important Notes

### ✅ Verified Working
- Full gh CLI path: `C:\Program Files\GitHub CLI\gh.exe`
- npm path: `C:\Program Files\nodejs\npm.cmd`
- Test framework: Playwright
- All tests pass with new test

### ❌ Do NOT Use
- `npm test` directly (won't work - use full path)
- `gh` without full path (not in PATH)
- GitHub token API calls (not configured)
- Browser-based PR automation (requires auth)

### Test Details
- **Framework:** Playwright
- **Test Type:** Negative/Error Path
- **API Endpoint:** POST /auth/login
- **Status Code:** 400 (Bad Request)
- **Error Message:** "Invalid credentials"
- **Tags:** @regression
- **Execution Time:** ~2.5 seconds (4 tests)

---

## Cleanup (If Needed)

To revert and start over:

```powershell
cd 'C:\Development\public_share\ado-sls-generic-automation-framework-1'
git checkout main
git branch -D feature/MC2453_Add_Negative_Auth
& 'C:\Program Files\GitHub CLI\gh.exe' pr close <PR_NUMBER> --delete-branch
```

---

**Last Updated:** 2026-12-02 12:18 UTC+2
**Verified By:** Copilot
**Status:** ✅ Fully Tested and Working

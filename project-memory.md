# Project memory
verified-at: 5457da1 | 2026-12-30

## Load map
Read the shard that matches the task. Do not read all of them.

## Orientation
- Purpose: launch Chrome through chrome-launcher and attach rebrowser-puppeteer-core.
- Entry points: lib/cjs/index.js and lib/esm/index.mjs. The two trees are parallel copies.
- Where things live: runtime pin is shared by .github/workflows/ci.yml and Dockerfile. Release-age policy is .npmrc.

## Commands
- Install / build / test / run: npm ci. Smoke checks are npm run smoke:cjs and npm run smoke:esm. npm test starts a real browser.
- No Node on PATH in the default shell. Portable builds live under %USERPROFILE%\Downloads\node-v*-win-x64\node-v*-win-x64. On 2026-12-28 the newest was 24.24.0 (npm 11.19.1). Prepend that dir to PATH to run node or npm.

## Architecture
- connect() reads chrome.port after launch and calls puppeteer.connect with that port.
- The plugin path does `const { addExtra } = await import("puppeteer-extra")`. It needs puppeteer-extra 3.x. Version 2.1.3 has no addExtra and breaks plugins.

## Conventions
- .npmrc sets min-release-age. Value was 30, then 7 on 2026-12-28. CI and the Dockerfile still require min-release-age=30, so those gates fail until all three match.

## Constraints and pitfalls
- Do not override MouseEvent screenX/screenY in pageController. Chrome 159 reports those correctly; the override broke lb.lt Turnstile on Windows. 2026-12-30 removed it from lib/cjs and lib/esm.
- Windows program.js loads the installed copy under G:/node/envs/v20/node_modules/@bytadrian/puppeteer-real-browser, not this repo clone.
- A release younger than the min-release-age must stay out of the lockfile. On 2026-12-28 (age 7) that blocked rebrowser-puppeteer-core 26.3.0 (2026-12-27).
- Do not run npm audit fix --force. It downgrades puppeteer-extra to 2.1.3 (breaks plugins) and forces rebrowser majors. A prior run left the repo on puppeteer-extra 2.1.3 and rebrowser 25.14.101, which 2026-12-28 reverted and bumped.
- CI node-version and the Docker FROM tag must match, and the tag must already exist on Docker Hub.

## Decisions
- 2026-10-28 Keep caret ranges on library dependencies. Pin Node to an exact image tag and GitHub Actions to the current major tag.
- 2026-12-28 Deps: chrome-launcher ^1.2.3, ghost-cursor ^1.4.4, puppeteer-extra ^3.3.6, rebrowser-puppeteer-core ^25.16.0, tree-kill ^1.2.2, xvfb ^0.4.0. npm audit fix cleared a ws advisory. Audit is clean. Left rebrowser 26.x for later (major jump, and blocked by the age rule).
- 2026-12-30 Drop the MouseEvent screenX/screenY override and bind page.realClick to the cursor. Wait for the first page target if browser.pages() is empty after launch.

<!-- HUMAN NOTES: agent must not edit below this line -->
<!-- /HUMAN NOTES -->

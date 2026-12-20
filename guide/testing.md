# Validation

## Automated checks

Run the commands in [development](development.md). Tests cover URL modes, detection, reversible marking, stored state, toolbar events, content lifecycle, manifest generation, icons and archive creation. Run `npm run site:test` after installing Playwright Chromium to check the built extension and website in a browser.

## Live observations and manual matrix

The live browser check on 20 December 2026 used English Google results. Google may vary results by location, account and query.

| Scenario                                 | Result                                                                                                                                                                                                                            |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| google.com All                           | Observed the heading and `data-dvz-sf="aio"` content marker in separate elements; verified the matching card boundary.                                                                                                            |
| google.co.in All                         | Search loaded; the tested query did not show an AI Overview.                                                                                                                                                                      |
| AI Mode                                  | Observed navigation to `udm=50`; URL exclusion covered by automated tests.                                                                                                                                                        |
| Images                                   | Observed `udm=2`; URL exclusion covered by tests.                                                                                                                                                                                 |
| News                                     | Observed `tbm=nws`; URL exclusion covered by tests.                                                                                                                                                                               |
| Videos                                   | Observed `udm=vids`; URL exclusion covered by tests.                                                                                                                                                                              |
| Toolbar ON/OFF and other tabs            | Toolbar clicks covered with simulated APIs. The built Chromium extension is tested with local state changes and search fixtures.                                                                                                  |
| Browser restart                          | Chromium profile restart and saved state checked in Playwright. Firefox restart remains untested.                                                                                                                                 |
| Chrome, Vivaldi and Firefox installation | Manual loading and interaction checks pending.                                                                                                                                                                                    |
| Incognito/private windows                | Not tested. Browser access is controlled by the browser's extension settings; private sessions may use separate extension state.                                                                                                  |
| Responsive website                       | Automated layout checks cover 320–2560 CSS pixels, including landscape, in light and dark themes. Synthesized Chromium touch checks cover phone and tablet navigation and controls; physical-device rendering remains unverified. |

For a manual pass, load each build as described in [installation](installation.md). Check All with an overview, each other tab, both toolbar states, a second Google tab, and a browser restart. Record the browser version and any differences.

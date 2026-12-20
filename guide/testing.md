# Validation

## Automated checks

Run the commands in [development](development.md). Tests cover URL modes, detection, reversible marking, stored state, toolbar events, content lifecycle, manifest generation, icons and archive creation.

## Live observations and manual matrix

The live browser check on 20 December 2026 used English Google results. Google may vary results by location, account and query.

| Scenario                                 | Result                                                                                                                           |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| google.com All                           | Observed an AI Overview and its container; verified the rule's landmarks in the live page.                                       |
| google.co.in All                         | Search loaded; the tested query did not show an AI Overview.                                                                     |
| AI Mode                                  | Observed navigation to `udm=50`; URL exclusion covered by automated tests.                                                       |
| Images                                   | Observed `udm=2`; URL exclusion covered by tests.                                                                                |
| News                                     | Observed `tbm=nws`; URL exclusion covered by tests.                                                                              |
| Videos                                   | Observed `udm=vids`; URL exclusion covered by tests.                                                                             |
| Toolbar ON/OFF and other tabs            | Covered with simulated extension APIs; browser installation check pending.                                                       |
| Browser restart                          | Local state covered in unit tests; real restart check pending.                                                                   |
| Chrome, Vivaldi and Firefox installation | Manual loading and interaction checks pending.                                                                                   |
| Incognito/private windows                | Not tested. Browser access is controlled by the browser's extension settings; private sessions may use separate extension state. |

For a manual pass, load each build as described in [installation](installation.md). Check All with an overview, each other tab, both toolbar states, a second Google tab, and a browser restart. Record the browser version and any differences.

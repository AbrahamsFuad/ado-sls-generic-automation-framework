# Configuration module

Environment values are read at runtime. Keep defaults non-sensitive and fail clearly when a project requires a missing value. CI should inject secrets through its approved secret store.

`reporting.ts` owns reporter selection and every generated report path:

- Local runs (`CI` unset) produce the `list` reporter and the Playwright HTML report in `reports/html`.
- CI runs (`CI=true`) produce `list`, JUnit at `reports/junit/results.xml`, and Allure results in `reports/allure-results`.
- `reportPaths` is the single source of truth for report locations; pipelines and scripts must reference it rather than hard-coding folders.

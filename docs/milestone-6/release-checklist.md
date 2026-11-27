# Public beta checklist

- [x] Asset license and credit recorded in ASSET_LICENSES.md. CC BY 4.0, YanLvLab.
- [ ] Confirm which GitHub account or organization owns the project and verify any existing repository belongs to SANCTUM.
- [ ] Review the independent Git repository's staged contents, verify identity metadata for the first commit, then commit and push main without force.
- [ ] Create the public pray-the-rosary repository, add its true origin and project topics, and choose GitHub Actions as the Pages source.
- [ ] After rights are confirmed, set repository Actions variable `SANCTUM_ASSET_RELEASE_APPROVED=true`. Run the deploy workflow on main and inspect CI and deployment logs.
- [ ] Verify the actual URL from the deployment output. Re-run desktop and mobile browser checks on the public website, including direct access, refresh, production model requests and fallback, two prayer sequence variants, three languages and the ceremony. Record external URLs, logs and any limitations.
- [ ] Once deployment passes, create and push `v1.0.0-beta.1` and create the GitHub prerelease from the prepared notes. No tag is made before deployment.
- [ ] Complete real-device and accessibility checks for the next beta. See the [device matrix](../milestone-5/device-compatibility.md).

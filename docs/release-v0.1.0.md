# Emit v0.1.0 pre-release checklist

v0.1.0 is the first development foundation release. Its scope is tracked in the [roadmap](https://github.com/baobab-software/emit/issues/36).

## Repository cutover

At the start of [#44](https://github.com/baobab-software/emit/issues/44), GitHub reported `test` as the default. The checked-out remote refs placed `main` at `2a91fd8` and `test` at `380d12a`. All `main` commits were already in `test`. The four additional commits on `test` include the database and health foundation and the README update. The local refs also showed six Dependabot branches with unmerged updates.

- [ ] Refresh both refs before merging. Review the complete diff and inventory open pull requests targeting `test`. Keep pending branches and review their changes independently.
- [ ] Protect `main` with a [GitHub ruleset](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository). Require a pull request and an approving review, and block force pushes and deletion. Require the CI checks from [#48](https://github.com/baobab-software/emit/issues/48) once those checks are running for pull requests to `main`.
- [ ] Merge the reviewed foundation into `main` with a merge commit so the existing commits remain reachable. Land the governance files on `main` and verify the code owner resolves.
- [ ] Change the default branch to `main` after verifying that it contains the reviewed foundation. Retarget relevant open pull requests, check Dependabot and CI targeting, and keep `test` available during cutover.
- [ ] Enable GitHub private vulnerability reporting and confirm the private report form is reachable from the security policy. [GitHub setup](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/configure-for-a-repository)

## License and distribution

- [ ] Record maintainer approval of Apache-2.0 on [#44](https://github.com/baobab-software/emit/issues/44). Confirm who holds rights to the existing code, including any employer or contributor rights. Verify the source and license of the NestJS scaffold and any other copied or generated material shipped with the project. The five foundation commits list one author, which gives maintainers a starting point for checking provenance.
- [ ] Review the dependencies for the exact release commit and the contents of each release artifact, including the container base image and any bundled tools. Resolve the findings below and preserve the required third-party license texts, attributions, and notices.
- [ ] After approval and clearance, add the [Apache License 2.0 text](https://www.apache.org/licenses/LICENSE-2.0), add any required notices, and update the README and package license metadata to `Apache-2.0` in the same change.
- [ ] Confirm every server package has `"private": true`, including any server packages added by [#49](https://github.com/baobab-software/emit/issues/49).

### Initial dependency review

The foundation lockfile has 866 dependency entries, including two Yarn patches. The preliminary inventory matched package manifests by name and version for 809 entries using the local install and Yarn cache. Most declare MIT, ISC, BSD, or Apache-2.0. This review used package metadata and did not inspect the complete shipped file set.

- `elkjs@0.11.1` declares EPL-2.0 and is pulled in by Prisma Studio. Check whether it ships in the final artifact and what obligations apply if it does.
- `caniuse-lite@1.0.30001810` declares CC-BY-4.0. Check the shipped artifact for its data and include attribution where required.
- `argparse@2.0.1`, Blue Oak-licensed packages, and packages with multiple license terms need review against the copies actually shipped. `seq-queue@0.0.5` omits a manifest license field but includes an MIT license file.
- The remaining 57 entries are platform-specific packages for esbuild, Parcel watcher, and the UnRS resolver that were unavailable locally. Check the exact packages used by each supported target.

## Release validation

- [ ] Close the foundation gates for reproducible install and configuration ([#45](https://github.com/baobab-software/emit/issues/45)), Docker ([#46](https://github.com/baobab-software/emit/issues/46)), seed safety ([#47](https://github.com/baobab-software/emit/issues/47)), CI and API docs ([#48](https://github.com/baobab-software/emit/issues/48)), and workspace boundaries ([#49](https://github.com/baobab-software/emit/issues/49)).
- [ ] From a clean checkout of the release commit, verify dependency installation, Prisma client generation and migrations, build, lint, automated tests, and the documented container startup and health checks.
- [ ] Prepare the version metadata and the [changelog](../CHANGELOG.md). Tag the reviewed candidate as `v0.1.0-rc.1` and mark it as a pre-release on GitHub. After candidate validation, publish the `v0.1.0` tag and its release notes from `main`.

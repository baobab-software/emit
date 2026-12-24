# Contributing to Emit

Check the [roadmap](https://github.com/baobab-software/emit/issues/36) and existing issues before opening one. Discuss changes to the public API, data model, or architecture in an issue before implementing them. Follow the [Code of Conduct](CODE_OF_CONDUCT.md) and send vulnerability reports through the [private reporting process](SECURITY.md).

## Setup and checks

Follow the [development setup](README.md#development-setup) for Node, Yarn, PostgreSQL, and Redis. Run the build and unit tests with `yarn build` and `yarn test`. Run `yarn test:e2e` with the local services configured when your change affects application behavior. Include regression coverage and update affected documentation where applicable. Review your diff before submitting and keep credentials and local environment files out of it.

## Branches and pull requests

- While [the migration to main](https://github.com/baobab-software/emit/issues/44) is in progress, branch from the repository's current default and target it for regular pull requests.
- After cutover, branch from `main` and use a short-lived branch for each change. Target `main` with the pull request, link its issue, and describe the checks you ran.
- Maintainers review changes and merge them after required checks pass. Record user-visible changes under **Unreleased** in the [changelog](CHANGELOG.md).

## Releases

Maintainers prepare releases from reviewed commits on `main`. Use version tags such as `v0.1.0-rc.1` for release candidates and `v0.1.0` for the final version. Mark candidates as pre-releases on GitHub and publish release notes from the changelog. Keep the server package private in package metadata. The [v0.1.0 checklist](docs/release-v0.1.0.md) tracks the first release gates.

## Third-party material

Include the source and license of any third-party material you add. Preserve its attribution and notices, and flag new dependencies or changed license terms in the pull request.

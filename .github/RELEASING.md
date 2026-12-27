# Publishing Astro Toolbar Eclipse

Publishing a stable GitHub Release triggers [publish.yml](workflows/publish.yml). The workflow runs the [CI checks](workflows/ci.yml) on the tagged commit and verifies that the tag matches the package version. Pushes, tags alone, drafts and prereleases do not publish to npm.

## Before the first automated release

Check the current configuration as an npm package maintainer.

```sh
npm trust list astro-toolbar-eclipse
```

If no publisher is configured, run the following command shortly before publishing the release. Complete the npm two-factor authentication prompt.

```sh
npm trust github astro-toolbar-eclipse --repo=rubuqun/astro-toolbar-eclipse --file=publish.yml --allow-publish
```

Confirm the repository, workflow filename and publish permission with `npm trust list astro-toolbar-eclipse`. The first successful publication must happen within two days of setup. If the configuration expires, remove the expired entry in npm package settings and recreate it. See [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/).

## Each stable release

1. Update the version in `package.json`, commit it to `main` and check that CI passes.
2. Publish a GitHub Release for that commit using the exact tag `vX.Y.Z`, for example `v0.1.1` for version `0.1.1`.
3. Check [Publish Eclipse to npm](https://github.com/rubuqun/astro-toolbar-eclipse/actions/workflows/publish.yml) and verify the published version with `npm view astro-toolbar-eclipse@latest version`. Registry processing can take a few minutes.

Only the publishing job requests an OIDC token. No long-lived npm token is needed.

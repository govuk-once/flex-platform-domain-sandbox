# flex-platform-domain-sandbox

The Flex platform team's sandbox, for testing how a domain is deployed and for developing the
domain SDK. It is a domain as a domain team would write one: routes declared with the domain SDK,
and the pipeline that uploads and releases its code. The platform's `platform-dev` stage hosts it
as the `example` domain.

## Working here

Use Node 26 (`.nvmrc`) and the pnpm version pinned in `package.json`.

The domain SDK, `@govuk-once/flex-domain-sdk`, the gateway client,
`@govuk-once/flex-gateway-client`, and the UDP and UNS gateways' clients,
`@govuk-once/flex-gateway-udp-client` and `@govuk-once/flex-gateway-uns-client`, come from GitHub
Packages. `.npmrc` names the registry for the scope. The token goes in your own `~/.npmrc`, since pnpm does not read one from
the environment in the project's:

```ini
//npm.pkg.github.com/:_authToken=<a personal access token (classic) with read:packages>
```

CI writes the line with the workflow's `GITHUB_TOKEN`.

```bash
pnpm install          # install dependencies
pnpm lint             # eslint, with the platform's base rules
pnpm typecheck        # tsc --noEmit
pnpm test             # vitest run: every test, in process
pnpm build            # flex build: bundle the function and write dist/bundle.zip
```

| Path | What it holds |
|---|---|
| `src/domain.ts` | The domain's gateways, UDP and UNS, and its routes, declared with the SDK: `GET /v1/hello` and `GET /v1/hello/<name>`, each answering with the version live, `POST /v1/user`, which creates the caller's record in UDP, `GET /v1/topics` and `PUT /v1/topics`, which read and replace the caller's topics there, and `GET /v1/notifications`, which reads the caller's notifications from UNS, and `GET /v1/notification-preferences`, which reads the caller's notification preferences and push ID from UDP. UDP keeps topics only for a caller it has a record of. `flex build` builds the function from it. |
| `src/routes/` | The routes' handlers. |
| `src/schemas.ts` | The routes' Zod schemas. |
| `src/utils/responses.ts` | What the routes answer for a gateway's errors. |
| `test/` | The `.api.test.ts` files, which call the routes through the SDK's test client, with each gateway answered by its mock from the gateway's fixtures. |
| `src/version.ts` | The version the handlers answer with, read from `package.json`. |

## Tests

The `.api.test.ts` files in `test/` create a test client with
`@govuk-once/flex-domain-sdk/testing`, and give each gateway the domain declares its mock, from the
client package's `./mock`. The mocks answer from the platform's fixtures for each gateway, and keep
nothing, so a write answers with its fixture and a later read with its own. `pnpm test` runs them in
process, with the other tests. Lint refuses `vi.mock` and the like in them, since they run against
the deployed domain too.

`test/preferences.api.test.ts` sends as a second caller too. UDP's fixture for notification
preferences answers with the push ID of whoever asks, so it is the one answer that differs between
callers.

A test that needs anything else, such as an error no fixture answers with, is a unit test, in a
file with any other name.

## The pipeline

`.github/workflows/ci.yml` runs the checks, builds the bundle and asks the platform what releasing
it would do, for every pull request and every push to `main`. Where the platform would release it,
a push to `main` then uploads the bundle to the platform's `development` environment, releases it
there, waits for it to be live, and runs the `.api.test.ts` files against it.

### The plan

The checks job asks with the platform's plan action,
`govuk-once/flex-platform/domains/release-action/plan`, pinned to the release action's commit. It
sends the bundle's version and SHA-256, releases nothing, and writes the answer to the job's
summary, such as `example 1.4.2 would be released to development, over 1.4.1`. The job runs in no
GitHub environment, which a plan needs none of, so a pull request runs it too.

On a pull request, a job of its own comments the plan, and updates the same comment on each push.
It runs after a plan even when the checks fail, and holds the only token that may write to the pull
request, in a job that runs none of its code.

| The plan | What the pipeline does |
|---|---|
| `release` | On `main`, releases the version and tests it |
| `live` | Nothing more: the version is live with this bundle already, such as after a change to this file |
| `held` | Fails the checks: the version is released already with other code. Raise the version |
| `superseded` | Fails the checks: a later version is live. Raise the version past it |

So a pull request that changes the bundle without raising the version fails before it is merged,
not on `main`. The plan is what the platform's records say when asked, and the release still
decides for itself.

The release job does this with the platform's release action,
`govuk-once/flex-platform/domains/release-action`, pinned to a commit. The job holds no AWS
credentials. It asks GitHub for a token that says which repository
and GitHub environment the job runs in, and sends it to the platform's pipeline API with the
bundle's [version](#the-version), SHA-256 and size. The API answers with one request the job may
make of S3, and the job sends the bundle there. Where the platform holds the bundle already, the
API says so and the job sends nothing.

The job then asks the API to release the version. The API queues the release and answers at once
with the release's ID, and the platform creates or updates the domain's function, publishes a
version of it and points `live` at it in the background.

The job asks the API how the release went, every five seconds, until it is live. It fails when
the platform refused the release, failed at it or gave it up, with the step and the platform's
code for why. A release takes seconds, or minutes the first time, so the job stops waiting after
17 minutes and fails, saying how the release was. The release may still finish after that.

Running the pipeline again for the same version and code fails nothing. The plan finds the version
live, so the release job doesn't run. A version whose last release failed is planned as `release`
again, so running the pipeline again retries it.

### The version

The bundle is uploaded as the `version` in `package.json`: `MAJOR.MINOR.PATCH` and nothing more,
with no `v`, no pre-release and no build metadata. The platform records which bundle a version
names and never changes it. So:

- **A change to the bundle needs a new version.** Without one, the plan answers `held` and the
  checks fail, on the pull request. Anything that changes the bundle's bytes counts,
  an SDK upgrade included. The bundle holds all of `package.json`, for its version, so a change
  there counts too, even to a dev dependency. A change that leaves the bundle as it was, such as
  one to this file, needs none.
- **Versions only go up.** Once a version is live, the platform refuses the release of an earlier
  one as `superseded`, so running an old run again fails once a later version is live.

The platform decides whether to take an upload or a release from three things, none of them a secret:

- **The repository.** The platform's config registers this repository, by GitHub's IDs for it
  and its owner, as the one that may release `example`.
- **The GitHub environment.** The job runs in the GitHub environment `development`, named for
  the platform's. Who may run a job there is set in this repository's settings, under
  Environments.
- **The address.** The token is made out to the pipeline API's address, the action's `api` input,
  and is good nowhere else.

The action works only in such a job: GitHub issues the token nowhere else.

### Testing the release

Once the release is live, the platform's test action,
`govuk-once/flex-platform/domains/test-action`, pinned to the same commit as the release action,
runs `pnpm exec vitest run .api.test` with `FLEX_TEST_PIPELINE_API` set. The test client then asks
the pipeline API, as the job, for a new test user for each of its callers, and sends each request
through the environment's Frontdoor as one of them. Each request names the gateways' mocks, so
the deployed mocks answer from the same fixtures as in process. A test user's pairwise ID is new
each run, so no run sees another's state.

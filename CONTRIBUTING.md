# Contributing to Nona

Start from `development` and open your pull request against `development`. Use the [issue tracker](https://github.com/Ryware/nona-config/issues) for bugs and feature requests. Report security issues using [SECURITY.md](SECURITY.md). Contributions use the [Apache-2.0 license](LICENSE.txt).

## Run from source

Use the .NET 10 SDK and Node.js 22.12 or later with npm. Run these commands from the repository root.

Start the API on port 5027 with a fresh local SQLite database.

```bash
nona_data_dir="$(mktemp -d)"
Storage__Sqlite__DataSource="$nona_data_dir/nona.db" \
  ASPNETCORE_URLS=http://127.0.0.1:5027 \
  dotnet run --project core/src/WebApi/WebApi.csproj --no-launch-profile
```

In a second terminal, start the admin UI. Vite proxies API requests to the server on port 5027. Open the URL printed by Vite to set up the first administrator account.

```bash
npm ci --prefix admin
VITE_API_BASE_URL= VITE_PROXY_TARGET=http://127.0.0.1:5027 npm --prefix admin run dev
```

For the docs site, start Astro on the URL printed by `npm run dev`. The build also regenerates the CLI reference from the CLI in this checkout.

```bash
npm ci --prefix docs
npm --prefix docs run dev
```

Build and run the CLI with `dotnet run --project cli/src/Nona.Cli/Nona.Cli.csproj -- --help`.

## Build and test

```bash
dotnet build core/src/WebApi/WebApi.csproj
npm --prefix admin run build
npm --prefix docs run build

dotnet test --project core/tests/Application.Tests/Application.Tests.csproj
dotnet test --project core/tests/Infrastructure.Tests/Infrastructure.Tests.csproj
dotnet test --project cli/tests/Nona.Cli.Tests/Nona.Cli.Tests.csproj
npm --prefix admin run lint
npm --prefix admin run test:run
```

`global.json` selects Microsoft.Testing.Platform. The libSQL integration tests need `sqld` on your PATH. For changes to the JavaScript client, run `npm ci --prefix client/javascript` followed by `npm --prefix client/javascript test`.

To enable the repository's optional pre-push hook, run `git config core.hooksPath .githooks`. It restores and builds the solution for pushed .NET changes and checks formatting on changed C# files.

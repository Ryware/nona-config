# <a href="https://nonaconfig.com"><img src=".github/assets/nona-logo.svg" alt="" width="38" height="38" /></a> Nona - Open Source Firebase Remote Config Alternative

**Self-hosted feature flags and remote configuration for web, mobile, and backend apps.**

[![Live demo](https://img.shields.io/badge/Live_demo-demo.nonaconfig.com-5b6ef5?style=flat-square&logo=googlechrome&logoColor=white)](https://demo.nonaconfig.com)
[![Docker Pulls](https://img.shields.io/docker/pulls/rywaredev/nona?style=flat-square&logo=docker)](https://hub.docker.com/r/rywaredev/nona)
[![npm](https://img.shields.io/npm/v/nona-client?style=flat-square&logo=npm)](https://www.npmjs.com/package/nona-client)
[![NuGet](https://img.shields.io/nuget/v/Nona.Client?style=flat-square&logo=nuget)](https://www.nuget.org/packages/Nona.Client)
[![Chocolatey](https://img.shields.io/chocolatey/v/nona-cli?style=flat-square&logo=chocolatey)](https://community.chocolatey.org/packages/nona-cli)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-green.svg?style=flat-square)](LICENSE.txt)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/Ryware/nona-config/badge)](https://scorecard.dev/viewer/?uri=github.com/Ryware/nona-config)

Nona gives you the same feature flag and remote config capabilities as Firebase Remote Config — without the Google account, without the lock-in, and running entirely on your own infrastructure.

- Toggle **feature flags** from a dashboard without redeploying
- Update **mobile app config** (iOS, Android, React Native, Flutter) without an app store release
- Use **kill switches** to disable broken features in seconds
- Fetch everything via **one REST API call** — no SDK required in any language

Nona is built and maintained by [Ryware](https://ryware.dev).

### ▶ [Try the live demo](https://demo.nonaconfig.com)

A real Nona instance with sample projects, environments and releases. You are signed in
automatically as an administrator — no account, no install. Everything resets nightly,
so change whatever you like.

> 🌐 [nonaconfig.com](https://nonaconfig.com) &nbsp;·&nbsp; 🐳 [Docker Hub](https://hub.docker.com/r/rywaredev/nona) &nbsp;·&nbsp; 📦 [npm](https://www.npmjs.com/package/nona-client) &nbsp;·&nbsp; 📦 [NuGet](https://www.nuget.org/packages/Nona.Client)

---

## Table of Contents

- [Why We Open Sourced Nona](#why-we-open-sourced-nona)
- [Why Nona](#why-nona)
- [Quick Start](#quick-start)
- [Repository Layout](#repository-layout)
- [Client Libraries](#client-libraries)
- [API](#api)
- [Docker Compose](#docker-compose)
- [Migrate existing configuration](#migrate-existing-configuration)
- [Performance](#performance)
- [Architecture](#architecture)

---

## Why We Open Sourced Nona

Remote configuration is too often bundled with platform lock-in. We wanted teams to be able to change application behavior quickly without giving up control of their own infrastructure, data ownership, or platform choice.

Nona is our attempt to keep this part of the stack small and understandable: one Docker image, one HTTP API, official clients where they help, and a real migration path away from Firebase Remote Config. The longer story is here: [Why we open sourced Nona](https://nonaconfig.com/why-we-open-sourced-nona).

---

## Why Nona

| | Nona | Firebase Remote Config |
|---|---|---|
| Open source | ✅ Apache 2.0 licence | ❌ Closed source |
| Self-hostable | ✅ Docker / Kubernetes | ❌ Google-hosted only |
| No Google account | ✅ | ❌ Required |
| Works without mobile SDK | ✅ Plain HTTP | ❌ Firebase SDK needed |
| .NET / NuGet client | ✅ | ❌ |
| Migration tool | ✅ Built into CLI | — |
| Free forever | ✅ Self-host | Free tier with limits |

Nona runs as a single Docker container with SQLite in standalone mode and embedded [libSQL](https://github.com/tursodatabase/libsql) when primary/replica replication is configured — no external database, separate control plane, or cloud dependency.

---

## Quick Start

Want to look around before installing anything? [Try the live demo](https://demo.nonaconfig.com).

```bash
docker run -d \
  --name nona \
  --restart unless-stopped \
  -p 18080:8080 \
  -v nona-data:/var/lib/nona \
  rywaredev/nona:latest
```

- **Web UI:** `http://localhost:18080`
- **API base:** `http://localhost:18080`
- **Guided setup:** `https://nonaconfig.com/docs/get-started/`

Create a project, add an environment, set your first key-value pair, and create an API key. Then fetch the working value:

```bash
curl "http://localhost:18080/api/environments/production/parameters/Features%3ACheckout" \
  -H "X-Api-Key: your-api-key"
```

```http
HTTP/1.1 200 OK
X-Nona-Content-Type: boolean

true
```

The API key is bound to one project, so the request path only needs the environment and key. For a full walkthrough, start with [First project](https://nonaconfig.com/docs/get-started/first-project/) and [First API call](https://nonaconfig.com/docs/get-started/first-api-call/).

If you are expecting LaunchDarkly-style evaluation, this is the key distinction: Nona reads are keyed by project, environment, scope, and key. There is no built-in runtime targeting, percentage rollout, or `userId`-based evaluation on the HTTP read path.

---

## Repository Layout

This repository is the Nona monorepo:

- `core`, `cli`, `libsql`, `migrator`: backend API, CLI, storage library, and migration tooling
- `admin`: admin web UI
- `client`: JavaScript SDK, .NET SDK, Kotlin/Android SDK, Swift SDK, and the OpenFeature providers
- `docs`: documentation site

---

## Client Libraries

### JavaScript / Node.js / React Native

```bash
npm install nona-client
```

```js
import { createNonaClient } from "nona-client";

const nona = createNonaClient({
  baseUrl: "https://nona.example.com",
  environmentId: "production",
  apiKey: process.env.NONA_API_KEY,
  useReleases: true,
  releaseVersion: "1.1.x"
});

const value = await nona.getConfigValue("Features:Checkout");
console.log(value.value);
```

📦 [npmjs.com/package/nona-client](https://www.npmjs.com/package/nona-client)

---

### .NET / C#

```bash
dotnet add package Nona.Client
```

```csharp
using Nona.Client;

var client = new NonaClient("https://nona.example.com", "production", apiKey: "your-api-key");
var value = await client.GetConfigValueAsync("Features:Checkout");
Console.WriteLine(value.Value);
```

📦 [nuget.org/packages/Nona.Client](https://www.nuget.org/packages/Nona.Client)

---

### Swift / iOS

The Swift client supports CocoaPods and Swift Package Manager, with defaults,
offline caching, and explicit fetch/activate. See
[client/swift/README.md](client/swift/README.md) for branch installation and usage.

### Kotlin / Android

```kotlin
val config = NonaConfig.create(context, NonaOptions(
    baseUrl = "https://nona.example.com",
    environmentId = "production",
    apiKey = BuildConfig.NONA_FRONTEND_KEY
))

config.setDefaults(mapOf("Features:Checkout" to false))
config.initialize()       // restore the cached snapshot
config.fetchAndActivate() // refresh from the network

val enabled = config.getBoolean("Features:Checkout")
```

In-app defaults, separate fetch and activate, synchronous reads, and an offline cache that survives restarts. Usable from Java too, and needs a frontend-scoped API key. See [client/kotlin/README.md](client/kotlin/README.md).

---

### OpenFeature / JavaScript

```bash
npm install nona-client nona-openfeature-provider @openfeature/server-sdk
```

See [client/javascript-openfeature-provider/README.md](client/javascript-openfeature-provider/README.md) for setup and usage.

---

### OpenFeature / JavaScript in the browser

```bash
npm install nona-client nona-openfeature-web-provider @openfeature/web-sdk
```

Loads the environment's frontend-scoped config as one snapshot and evaluates synchronously, which is what the OpenFeature web SDK expects. Requires a frontend-scoped API key. See [client/javascript-openfeature-web-provider/README.md](client/javascript-openfeature-web-provider/README.md) for setup and usage.

---

### Any language (plain HTTP)

No SDK needed. Choose the working, active-release, or selected-release route explicitly. The version is a path segment and may be exact or a release line:

```bash
# curl
curl "https://your-nona-host/api/environments/production/releases/1.1.x/parameters/Features%3ACheckout" \
  -H "X-Api-Key: your-api-key"

# Python
import httpx
value = httpx.get(
    "https://your-nona-host/api/environments/production/parameters/Features%3ACheckout",
    headers={"X-Api-Key": api_key}
).text

# Go
req, _ := http.NewRequest("GET", "https://your-nona-host/api/environments/production/parameters/Features%3ACheckout", nil)
req.Header.Set("X-Api-Key", apiKey)
```

The response body is the stored value. Nona also returns the logical type in the `X-Nona-Content-Type` response header.

---

### CLI (Windows / macOS / Linux)

```bash
# npm
npm install -g nona-cli
```

```powershell
# Windows via Chocolatey
choco install nona-cli
```

Or download the binary from [GitHub Releases](https://github.com/ryware/nona-config/releases).

CLI packages:

- [npmjs.com/package/nona-cli](https://www.npmjs.com/package/nona-cli)
- [community.chocolatey.org/packages/nona-cli](https://community.chocolatey.org/packages/nona-cli)

---

## API

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/environments/{environmentId}/parameters/{key}` | Fetch one working parameter |
| `GET` | `/api/environments/{environmentId}/parameters` | Fetch all client-visible working parameters with ETag support |
| `GET` | `/api/environments/{environmentId}/releases/active/parameters/{key}` | Fetch one parameter from the active release |
| `GET` | `/api/environments/{environmentId}/releases/{version}/parameters/{key}` | Fetch one parameter from an exact or wildcard release selector |
| `GET` | `/api/environments/{environmentId}/releases/active/parameters` | Fetch all client-visible parameters from the active release |
| `GET` | `/api/environments/{environmentId}/releases/{version}/parameters?prefix=GroupA%3A` | Fetch a prefix from an exact or wildcard release selector |

Authentication: `X-Api-Key` request header.

Non-empty prefixes may contain only ASCII letters, digits, colons, dots, underscores, and dashes. Invalid prefixes return `400 Bad Request`; an empty prefix is unfiltered.

The API key determines the project. The response body contains the raw stored value, and `X-Nona-Content-Type` tells the client whether the value is `text`, `number`, `boolean`, or `json`.

The API does not accept per-user evaluation context for runtime flag resolution. Query parameters or headers such as `userId` or `X-User-Id` are not part of the Nona read model.

See [HTTP client docs](https://nonaconfig.com/docs/clients/http/) for examples and troubleshooting.

---

## Docker Compose

### Standalone 

Copy [`deploy/compose/standalone-prod.yml`](deploy/compose/standalone-prod.yml) to your server:

```bash
docker compose -f standalone-prod.yml up -d
```

Default host port: `http://localhost:18080`

| Variable | Default | Description |
|----------|---------|-------------|
| `NONA_API_PORT` | `18080` | Host port mapped to the API |
| `Jwt__Key` | auto-generated | JWT signing key |
| `Jwt__Issuer` | `nona` | JWT issuer claim |
| `Jwt__Audience` | `nona` | JWT audience claim |

### Primary / Replica

For read-heavy workloads or geographically distributed deployments, use [`deploy/compose/primary-replica-prod.yml`](deploy/compose/primary-replica-prod.yml):

```bash
docker compose -f primary-replica-prod.yml up -d
```

| Service | API port | libSQL port | gRPC port |
|---------|----------|-------------|-----------|
| `nona-primary` | `18081` | internal only | internal only |
| `nona-replica` | `18082` | internal only | — |

The replication compose files publish only the Nona API. SQL HTTP and replication gRPC stay on the private container network; Nona authentication does not protect these database listeners.

The replica connects to the primary over gRPC and syncs automatically.

### JWT Settings

Nona auto-generates JWT settings on first start. To pin your own values:

```bash
docker run -d \
  --name nona \
  -p 18080:8080 \
  -v nona-data:/var/lib/nona \
  -e Jwt__Key=<your-secret-key> \
  -e Jwt__Issuer=nona \
  -e Jwt__Audience=nona \
  rywaredev/nona:latest
```

---

## Migrate existing configuration

The Nona CLI includes a built-in Firebase Remote Config migration command that imports your existing parameters using a migration config file.

```bash
# Install CLI
choco install nona-cli

# Run migration
nona migrate firebase \
  --config ./nona.migration.json \
  --base-url http://localhost:18080
```

See [`cli/src/Nona.Cli/README.md`](cli/src/Nona.Cli/README.md) for the full CLI reference.

The CLI can also import AWS Parameter Store `String` values referenced by an ECS task definition:

```bash
nona migrate parameter-store \
  --task-definition ./task-definition.json \
  --environment production \
  --project backend-service \
  --dry-run
```

---

## Performance

The following results measure full runtime API reads using SQLite. "Users"
means concurrent, closed-loop HTTP clients.

### Full environment

Each request used `GET /api/environments/{environment}/parameters` and consumed the complete response
body.

| Keys returned | Users | Average (ms) | p50 (ms) | p95 (ms) | p99 (ms) | req/s |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 1 | 0.731 | 0.725 | 0.812 | 0.930 | 1,361.6 |
| 1 | 50 | 5.950 | 5.658 | 8.763 | 11.522 | 8,397.7 |
| 100 | 1 | 1.351 | 1.314 | 1.537 | 2.043 | 738.6 |
| 100 | 50 | 7.723 | 6.812 | 12.451 | 23.230 | 6,469.5 |

### Single key

Each request used `GET /api/environments/{environment}/parameters/{key}` to read one fixed key from an
environment containing 10,000 keys.

| Keys returned | Users | Average (ms) | p50 (ms) | p95 (ms) | p99 (ms) | req/s |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 1 | 0.664 | 0.644 | 0.749 | 1.410 | 1,501.2 |
| 1 | 50 | 5.250 | 4.900 | 7.969 | 13.302 | 9,516.8 |
| 1 | 100 | 10.189 | 9.884 | 15.238 | 21.706 | 9,804.9 |

---

## Architecture

```
┌─────────────────────────────────────┐
│  Nona Container (rywaredev/nona)    │
│                                     │
│  ┌──────────┐   ┌─────────────────┐ │
│  │ Web UI   │   │   HTTP API      │ │
│  │ :8080    │   │   :8080         │ │
│  └──────────┘   └─────────┬───────┘ │
│                           │         │
│                  ┌────────▼────────┐│
│                  │ SQLite / libSQL ││
│                  │  /var/lib/nona  ││
│                  └─────────────────┘│
└─────────────────────────────────────┘
```

- **No external database** — standalone uses SQLite; sqld is bundled for primary/replica mode
- **Single port** — API and Web UI share port 8080
- **Persistent volume** — mount `/var/lib/nona` to survive container restarts
- **Optional replica** — add a read replica with the primary/replica compose file

---

## Contributing

Issues and pull requests are welcome. See the [issues tracker](https://github.com/ryware/nona-config/issues) to report bugs or request features.

---

## Licence

[Apache 2.0](LICENSE.txt) — free to use, self-host, and modify.

Built by [Ryware](https://ryware.dev). Also from Ryware: [Decim](https://decim.dev), find out why your data pipeline broke.

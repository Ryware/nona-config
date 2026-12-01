---
title: Create your first project
description: Create a Nona project and environment so your app has a place to store and read remote config values and feature flags.
---

A Nona project groups related config for one app or service.

A new project starts with a `Production` environment by default. Add environments such as `staging` as you need them.

Think of the project as the boundary for:

- your app's config entries
- the API keys that can read them
- the environments that separate test and production values
- the audit and rollback history for that app

## Suggested first setup

For a first app such as `storefront`, use `Production` for live values and add `staging` to test changes.

## In admin

1. sign in to the admin UI
2. open `Projects`
3. create a project if it does not exist yet
4. open the project
5. click `Add Environment`
6. create `staging`

Once an environment exists, it appears as a selectable environment tab on the project page.

## With the CLI

For a fresh setup, run `init` to create the first project and use its default `Production` environment:

```bash
nona init --yes --base-url https://nona.example.com --email admin@example.com --password <password> --project storefront
```

For later project-only administration, create the project from a terminal:

```bash
nona projects create --name storefront
nona projects list
```

Then open the admin UI and add any extra environments there.

## How to think about environments

Use different environments when:

- the same key should have different values in staging and production
- you want to test a feature flag before enabling it in production
- you need a safe place to validate migrated config

Avoid creating lots of environments until you actually need them. A small, clear environment model is easier to operate.

## Why this matters

Projects and environments are the base for config entry reads, API key scoping, migration targets, rollback, audit history, feature flags, and broader remote config values.

## A concrete example

You might start with:

- project: `storefront`
- environment: `Production`
- key: `Features:Checkout`

Later, that same project might also hold:

- `Checkout:BannerText`
- `Checkout:MaxItems`
- `Checkout:Settings`

That is why the project/environment layer comes first. Everything else builds on it.

## Validate the setup

Confirm the project appears in `Projects` and both `Production` and `staging` appear as environment tabs. You can target the project with CLI commands such as `nona entries set` and `nona keys create`.

## First project FAQ

### How many environments should I create first?

Add `staging` alongside the default `Production` environment so you can test changes before applying them to live values.

### Should I create environments in the CLI or admin?

Use `nona init` to set up the first project from the CLI. To add an environment such as `staging`, use `Add Environment` in the admin UI.

### Should one app get one project?

Usually yes.

A Nona project is a good boundary for one application or service and the keys, environments, API keys, and history that belong to it.

### What should I do right after the project exists?

Add your first parameter.

That is the next step that proves the project is not only created, but also ready to hold real config or feature flags.

Next: [Add your first parameter](/docs/get-started/first-parameter)

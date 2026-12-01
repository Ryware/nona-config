# Deploy Nona

Each standalone option runs the same image. The web UI and API listen on port `8080` inside the container. Mount storage at `/var/lib/nona` to keep the SQLite database and generated JWT settings across restarts.

## Docker Compose

From the repository root, start [standalone Nona](compose/standalone-prod.yml) with `docker compose -f deploy/compose/standalone-prod.yml up -d` and open `http://localhost:18080`. For a libSQL primary and read replica, use the [primary/replica Compose file](compose/primary-replica-prod.yml).

## Fly.io

In [fly/fly.toml](fly/fly.toml), replace `nona-your-app` with your app name and set `primary_region` to your Fly region. From `deploy/fly`, run `fly apps create nona-your-app` with that same name, then `fly deploy --ha=false` to deploy one Machine with a volume. Open `https://<app-name>.fly.dev` to set up the first administrator. See the [Fly volume guide](https://fly.io/docs/launch/volume-storage/).

## Render

In your Render account, create a Blueprint from a repository containing [deploy/render/render.yaml](render/render.yaml) and set **Blueprint Path** to `deploy/render/render.yaml`. It uses one paid web service and a 1 GB persistent disk. Open the service's `onrender.com` URL to set up the first administrator. See the [Render Blueprint guide](https://render.com/docs/infrastructure-as-code).

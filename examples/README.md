# Nona examples

The [Node example](node-live-config/) polls a flag and a text value. The [curl examples](curl/) read working values and a published release over HTTP.

## Start Nona

```bash
docker run -d \
  --name nona \
  --restart unless-stopped \
  -p 18080:8080 \
  -v nona-data:/var/lib/nona \
  rywaredev/nona:latest
```

1. Open `http://localhost:18080`, set up your administrator account, and create a project.
2. In the project's **Production** environment, open **Parameters** and add both values with the `client` scope.

   | Key | Type | Value |
   | --- | --- | --- |
   | `Features:Checkout` | `boolean` | `true` |
   | `App:BannerText` | `text` | `Hello` |

3. With **Production** selected, open **API Keys**. If the form is closed, click **Add API Key**. Give it a name, select the `client` scope, and click **Create**. Copy the key from the one-time panel.

In Bash, set the following variables and paste the key when prompted.

```bash
export NONA_BASE_URL=http://localhost:18080
read -r -s -p "Nona API key: " NONA_API_KEY
printf '\n'
export NONA_API_KEY
```

## Watch values change in Node

With Node.js 18 or later, run this from the repository root in the same shell.

```bash
cd examples/node-live-config
npm install
npm start
```

The script prints both starting values. In the admin UI, set `Features:Checkout` to `false` or change `App:BannerText` and save. The script reads the working values every two seconds and prints each change. Press Ctrl+C to stop it.

## Read values with curl

Run the commands in the [curl guide](curl/README.md) in the same shell. The working reads use the two values you just created. The release read has one extra setup step.

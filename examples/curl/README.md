# Read Nona config with curl

Start Nona, add the two example parameters, and export `NONA_BASE_URL` and `NONA_API_KEY` using the [example setup](../README.md).

## Read a working flag

```bash
curl -fsS "${NONA_BASE_URL}/api/environments/production/parameters/Features%3ACheckout" \
  -H "X-Api-Key: ${NONA_API_KEY}"
```

The response body is `true` until you change the working value. The colon in `Features:Checkout` is encoded as `%3A` in the URL.

## Read the working snapshot

```bash
curl -fsS -i "${NONA_BASE_URL}/api/environments/production/parameters" \
  -H "X-Api-Key: ${NONA_API_KEY}"
```

The JSON includes both example keys. The response headers include an `ETag`.

## Read a published release

In Production, open **Releases**, click **Create a version**, and enter `1.1`. On the Parameters page, click **Create release** to save the snapshot as `1.1.0`. Read it by version.

```bash
curl -fsS "${NONA_BASE_URL}/api/environments/production/releases/1.1.0/parameters/Features%3ACheckout" \
  -H "X-Api-Key: ${NONA_API_KEY}"
```

The response is the value saved in `1.1.0`. You can leave that release inactive. See the [HTTP client docs](https://nonaconfig.com/docs/clients/http/) for release selectors and ETag polling.

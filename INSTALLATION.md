# Docker VPS installation

Deploy AquaWash Kensington behind Nginx Proxy Manager (NPM). NPM owns ports 80 and 443; this application joins its shared Docker network and is reached by container name on port 3000.

## DNS prerequisite

Point both records to the VPS before issuing TLS certificates:

```text
aquawashservices.com.au      A     <VPS IPv4 address>
www.aquawashservices.com.au  A     <VPS IPv4 address>
```

Keep existing records that support email or other applications. The included DNS reference is informational only; it does not make DNS changes.

## Docker deployment

1. Clone the private repository on the VPS:

```bash
git clone https://github.com/phanvinh0526/aquawash_laundry_web.git ~/aquawash_laundry_web
cd ~/aquawash_laundry_web
cp .env.example .env
```

2. Edit `.env` and set the Resend and Google Places credentials:

```env
PORT=3000
DOMAIN=aquawashservices.com.au
NPM_NETWORK=web-network
RESEND_API_KEY=re_xxxxxxxx
GOOGLE_MAPS_API_KEY=your_google_maps_key
FROM_EMAIL="AquaWash Kensington <bookings@aquawashservices.com.au>"
ADMIN_EMAIL=admin@aquawashservices.com.au
```

3. Start the container:

```bash
docker compose up -d --build
docker compose logs -f aquawash_laundry_web
```

4. In NPM, create a Proxy Host:

| Setting            | Value                                                    |
| ------------------ | -------------------------------------------------------- |
| Domain names       | `aquawashservices.com.au`, `www.aquawashservices.com.au` |
| Scheme             | `http`                                                   |
| Forward hostname   | `aquawash_laundry_web`                                   |
| Forward port       | `3000`                                                   |
| Websockets support | Enabled                                                  |
| TLS                | Request a new Let's Encrypt certificate and force SSL    |

### Enable HTTPS with Let's Encrypt

DNS must resolve to the VPS and inbound ports 80 and 443 must be open before
requesting the certificate.

1. In NPM, open **Hosts → Proxy Hosts** and edit the AquaWash proxy host.
2. On **Details**, keep the scheme as `http`. This is the private connection
   from NPM to the container; the public connection will still use HTTPS.
3. Open **SSL**, choose **Request a new SSL Certificate**, enter an email
   address, and accept the Let's Encrypt terms.
4. Enable **Force SSL** and **HTTP/2 Support**, then save.
5. Open `http://aquawashservices.com.au`. NPM should redirect it to
   `https://aquawashservices.com.au`.

Do not publish container port 3000 or install a certificate inside the
application container. NPM terminates TLS and renews the certificate
automatically. Enable HSTS only after HTTPS works correctly.

## Verification

```bash
docker ps --filter name=aquawash_laundry_web
curl -I https://aquawashservices.com.au
```

For a native Node.js, systemd, and nginx deployment, follow [deploy-vps-no-docker/README.md](deploy-vps-no-docker/README.md).

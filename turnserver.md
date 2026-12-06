# TURN relay server deployment guide

A TURN server relays traffic when two peers cannot connect directly. It is bandwidth-heavy infrastructure: relay-port capacity, firewall rules, certificate renewal and load distribution matter more than CPU.

This setup was validated on Ubuntu 26.04 with Coturn 4.6.1. Adjust commands and paths for other distributions. To use the finished server, see [Use the server with VDO.Ninja](#use-the-server-with-vdoninja).

## Sample files in this repository

The website does not run these optional examples. They are simpler than this guide, so review them before use:

- `turnserver_basic.conf`: minimal non-TLS config on port 3478 with a static username and password.
- `turnserver_install.sh.sample`: interactive installer for Coturn, fail2ban, optional Certbot TLS on 443, buffers, swap and log limits. It binds port 443 with `setcap` rather than the systemd override below.
- `turn-credentials-php.sample`: returns time-limited credentials for Coturn's `use-auth-secret` mode.

Both samples use `alt-listening-port=0`, so the alternate port for 3478 is 3479. Port 444 applies when the installer enables TLS on 443. See [Ports](#ports).

## Before installation

- Assign a stable public IPv4 address, and point an `A` record (such as `turn-example.vdo.ninja`) directly at it.
- Publish an `AAAA` record only after you have tested the full IPv6 path and firewall rules.
- Open the ports below in the provider firewall too. A host firewall cannot override it.
- Use unique TURN and SSH credentials, and never commit them to a repository.

## Ports

| Port | Protocol | Purpose | Required |
| --- | --- | --- | --- |
| 22 | TCP | SSH administration | Yes; rate-limit or restrict by source |
| 80 | TCP | Certbot standalone HTTP validation | When using Certbot as below |
| 3478 | UDP | Preferred TURN/STUN transport | Yes |
| 3478 | TCP | Non-TLS TURN fallback | Optional but useful |
| 443 | TCP | TURN over TLS for restrictive networks | Strongly recommended |
| 443 | UDP | TURN over DTLS | Optional |
| 10000-65535 | UDP | Allocated media relay ports | Yes |

- Clients using TURN over TCP or TLS still normally get a UDP relay allocation, so the relay range does not need TCP unless you use RFC 6062 TCP relays.
- On a dedicated TURN host, use UDP `10000-65535` for 55,536 relay ports per IP. On a shared host, check UDP listeners with `sudo ss -lunp` and choose a range clear of other services on the relay address. Match the host and provider firewall rules to that range.
- Coturn defaults the alternate listener ports to the corresponding primary port plus one. For this guide's 3478 and 443 configuration, those are 3479 and 444. If you do not need RFC 5780 NAT discovery, set `no-rfc5780` and check that both alternate ports are closed.

## Install packages

```bash
sudo apt-get update
sudo apt-get install -y coturn certbot fail2ban
sudo systemctl enable coturn certbot.timer fail2ban
```

Enable Coturn in `/etc/default/coturn`:

```text
TURNSERVER_ENABLED=1
```

## Coturn configuration

Create `/etc/turnserver.conf` with mode `0640`, owned by `root:turnserver`. Coturn runs as `turnserver`, so it cannot read a root-owned `0600` file.

```text
listening-port=3478
tls-listening-port=443

# Recommended on a host where the public address is assigned directly.
listening-ip=203.0.113.10
relay-ip=203.0.113.10

min-port=10000
max-port=65535

fingerprint
lt-cred-mech
user=TURN_USERNAME:TURN_PASSWORD
realm=turn-example.vdo.ninja
server-name=turn-example.vdo.ninja
stale-nonce=600

no-multicast-peers
no-loopback-peers
no-rfc5780
no-cli
no-tlsv1
no-tlsv1_1
no-stdout-log

cert=/etc/coturn/certs/fullchain.pem
pkey=/etc/coturn/certs/privkey.pem
```

- Replace the example address, domain, username and password.
- Behind one-to-one NAT, add `external-ip=PUBLIC_IP/PRIVATE_IP` so Coturn advertises the mapped public address. If you set `listening-ip` and `relay-ip`, use the private address assigned to the interface.
- `listening-ip` and `relay-ip` stop Coturn binding loopback, unused IPv6 or unexpected interfaces. Set them only once you know the stable address.
- Config changes need a restart, so apply them before the server takes traffic, or drain it first. The certificate-reload signal reloads nothing else.

## Binding port 443 safely

Coturn needs permission to bind port 443 but should not keep running as root. This override starts it as root and drops to `turnserver`:

```ini
# /etc/systemd/system/coturn.service.d/30-start-root-drop-privileges.conf
[Service]
User=root
Group=root
ExecStart=
ExecStart=/usr/bin/turnserver -c /etc/turnserver.conf --pidfile= --proc-user=turnserver --proc-group=turnserver
```

This override waits for the interface address and default route before Coturn starts after a reboot. Replace `ens3` and `203.0.113.10` with your interface and the IPv4 address assigned to it. On a host behind NAT, use its private address here.

```ini
# /etc/systemd/system/coturn.service.d/10-wait-for-ipv4.conf
[Unit]
Wants=network-online.target
After=network-online.target systemd-networkd-wait-online.service

[Service]
ExecStartPre=/bin/sh -c 'stable=0; for i in $(seq 1 90); do if ip -4 -o addr show dev ens3 scope global up | grep -Fq "inet 203.0.113.10/" && ip -4 route show default | grep -Fq "dev ens3"; then stable=$((stable+1)); [ "$stable" -ge 3 ] && exit 0; else stable=0; fi; sleep 1; done; echo "Expected IPv4 203.0.113.10 on ens3 before coturn start" >&2; exit 1'
```

Keep the exact address check. During a network restart, an old address can briefly remain on the interface. Waiting for the expected address and its default route three times in a row prevents Coturn from starting with the wrong listeners.

## Capacity and socket limits

Set explicit systemd limits so package defaults cannot reduce capacity:

```ini
# /etc/systemd/system/coturn.service.d/40-limits.conf
[Service]
LimitNOFILE=524288
LimitNPROC=65535
```

Kernel settings for a medium-sized node:

```text
# /etc/sysctl.d/99-turn-buffers.conf
net.core.rmem_max=16777216
net.core.wmem_max=16777216
net.core.rmem_default=4194304
net.core.wmem_default=4194304
net.core.netdev_max_backlog=16384
net.core.somaxconn=8192
net.ipv4.udp_rmem_min=65536
net.ipv4.udp_wmem_min=65536
net.ipv4.tcp_keepalive_time=300
net.ipv4.tcp_keepalive_intvl=30
net.ipv4.tcp_keepalive_probes=5
net.netfilter.nf_conntrack_max=524288
# Keep the existing fs.file-max if it is higher.
fs.file-max=1048576
```

If UFW uses connection tracking, load the module before the sysctl settings:

```text
# /etc/modules-load.d/turn-conntrack.conf
nf_conntrack
```

Apply the settings:

```bash
sudo modprobe nf_conntrack
sudo sysctl -p /etc/sysctl.d/99-turn-buffers.conf
sudo systemctl daemon-reload
```

A large `LimitNOFILE` cannot make up for a small system-wide `fs.file-max`.

## Firewall

Add the SSH rule before enabling UFW, and mirror these ports in any provider firewall:

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw limit 22/tcp comment SSH
sudo ufw allow 80/tcp comment Certbot
sudo ufw allow 3478/udp comment TURN-UDP
sudo ufw allow 3478/tcp comment TURN-TCP
sudo ufw allow 443/tcp comment TURN-TLS
sudo ufw allow 443/udp comment TURN-DTLS
sudo ufw allow 10000:65535/udp comment TURN-relays
sudo ufw --force enable
sudo ufw status verbose
```

## TLS certificate and automatic renewal

1. Get the certificate while TCP port 80 is reachable:

   ```bash
   sudo certbot certonly --standalone --preferred-challenges http -d turn-example.vdo.ninja
   sudo systemctl enable --now certbot.timer
   ```

2. Coturn cannot read Let's Encrypt's private directories. Copy the certificate to its own directory rather than loosening permissions on `/etc/letsencrypt`:

   ```bash
   sudo install -d -o turnserver -g turnserver -m 0750 /etc/coturn/certs
   sudo install -o turnserver -g turnserver -m 0600 /etc/letsencrypt/live/turn-example.vdo.ninja/fullchain.pem /etc/coturn/certs/fullchain.pem
   sudo install -o turnserver -g turnserver -m 0600 /etc/letsencrypt/live/turn-example.vdo.ninja/privkey.pem /etc/coturn/certs/privkey.pem
   ```

3. Install this deploy hook as `/etc/letsencrypt/renewal-hooks/deploy/coturn-reload` with mode `0755`. Temporary files and atomic renames mean Coturn never reads a half-copied certificate, and `SIGUSR2` reloads it without a restart or dropped allocations.

   ```sh
   #!/bin/sh
   set -eu

   source_dir="/etc/letsencrypt/live/turn-example.vdo.ninja"
   target_dir="/etc/coturn/certs"
   cert_tmp="$(mktemp "${target_dir}/.fullchain.XXXXXX")"
   key_tmp="$(mktemp "${target_dir}/.privkey.XXXXXX")"

   cleanup() {
   	rm -f "$cert_tmp" "$key_tmp"
   }
   trap cleanup EXIT HUP INT TERM

   install -o turnserver -g turnserver -m 0600 "$source_dir/fullchain.pem" "$cert_tmp"
   install -o turnserver -g turnserver -m 0600 "$source_dir/privkey.pem" "$key_tmp"
   mv -f "$cert_tmp" "$target_dir/fullchain.pem"
   mv -f "$key_tmp" "$target_dir/privkey.pem"
   trap - EXIT HUP INT TERM

   if systemctl is-active --quiet coturn; then
   	systemctl kill --kill-whom=main --signal=SIGUSR2 coturn
   fi
   ```

4. Test renewal. Dry runs do not normally run deploy hooks, so also run the hook directly and check the Coturn PID does not change:

   ```bash
   sudo certbot renew --dry-run --no-random-sleep-on-renew
   pid_before="$(systemctl show coturn -p MainPID --value)"
   sudo /etc/letsencrypt/renewal-hooks/deploy/coturn-reload
   pid_after="$(systemctl show coturn -p MainPID --value)"
   test "$pid_before" = "$pid_after" && echo "Certificate reload kept the Coturn PID"
   ```

## Initial activation

Before routing traffic to the server, apply `turnserver.conf` and the systemd changes with one restart. Later renewals use the reload-only hook.

```bash
sudo systemctl daemon-reload
sudo systemctl enable coturn
sudo systemctl restart coturn
sudo systemctl status coturn --no-pager
```

## Validation

Check service state, listeners, limits, firewall and certificate:

```bash
systemctl is-enabled coturn
systemctl is-active coturn
systemctl show coturn -p MainPID -p NRestarts -p LimitNOFILE
sudo ss -lntup
sudo ufw status verbose
openssl x509 -in /etc/coturn/certs/fullchain.pem -noout -subject -dates
```

Check that Coturn listens on UDP and TCP ports 3478 and 443 on the same interface address used in the startup check. Behind NAT, set `LOCAL_IPV4` to the private address. With the configuration above, ports 3479 and 444 should be closed.

```bash
LOCAL_IPV4=203.0.113.10
sudo ss -Hlnutp | grep -F "${LOCAL_IPV4}:3478"
sudo ss -Hlnutp | grep -F "${LOCAL_IPV4}:443"
```

From an external network, use the [WebRTC Trickle ICE sample](https://webrtc.github.io/samples/src/content/peerconnection/trickle-ice/) with your public hostname and TURN credentials. Confirm both URLs produce relay candidates with the public relay address.

```text
turn:turn-example.vdo.ninja:3478?transport=udp
turns:turn-example.vdo.ninja:443?transport=tcp
```

A relay candidate proves allocation and authentication, not that media crosses the relay range. Before production, open a relay-only WebRTC connection or data channel and pass data both ways over each transport. Check that the selected candidate is a relay address with a port inside the range.

## Monitoring and load distribution

On every node, monitor:

- service state and restart count;
- successful UDP 3478 and TLS 443 allocations, and relayed data both ways;
- UDP sockets in use inside `10000-65535`;
- allocation, bind, file-descriptor and connection-tracking errors;
- TCP/TLS clients, throughput, CPU and free memory;
- an alert when Coturn is active but an expected interface listener is missing.

Count relay sockets in use:

```bash
sudo ss -Huanp | awk '/"turnserver"/ {
    port = addr = $4
    sub(/^.*:/, "", port)
    port += 0
    sub(/:[^:]*$/, "", addr)
    if (port >= 10000 && port <= 65535 && !seen[$4]++) used[addr]++
} END { for (addr in used) print addr, used[addr] }'
```

Suggested relay-port alerts per relay IP: warning at 70% for two checks in a row; critical at 85% or on any allocation or bind error; recovered below 60% with passing probes. Port exhaustion can cause very low bitrate and long ICE delays while CPU and memory look idle.

Spread traffic randomly across servers in the same region instead of always picking the first. Add a node to your routing only after its UDP, TLS, renewal, firewall and relayed-data checks pass.

## Use the server with VDO.Ninja

**On any link**, add [`&turn`](https://docs.vdo.ninja/general-settings/turn) as `username;password;url`, for example `&turn=TURN_USERNAME;TURN_PASSWORD;turns:turn-example.vdo.ninja:443`.

- Add [`&relay`](https://docs.vdo.ninja/advanced-settings/turn-and-stun-parameters/and-privacy) (or `&privacy`) on both publisher and viewer links to force relaying, which hides your IP address from peers.
- `&turn=false` removes all TURN servers; `&turn=nostun` removes STUN and TURN.
- Anyone with the link can read its credentials, so use time-limited credentials for public links.

### Multiple TURN servers

Repeat `&turn` for each server or transport. VDO.Ninja adds the entries to the browser's ICE configuration in URL order. Your entries replace the default TURN servers. The configured STUN servers stay enabled.

```text
&turn=user;password;turn:turn1.example.com:3478?transport=udp&turn=user;password;turn:turn2.example.com:443?transport=tcp
```

### Set defaults on your deployment

Edit the settings near the bottom of `index.html`.

- Static credentials: uncomment the "Custom basic TURN SETUP" section.
- For time-limited credentials, enable `use-auth-secret` in Coturn and replace `user=` with `static-auth-secret`. Run [the credential sample](turn-credentials-php.sample) as `turn-credentials.php` on a PHP-capable backend. Have PHP read the same secret from a server environment variable or a file outside the web root. Keep it out of Git and your static site. If you already published the secret, rotate it on both Coturn and the backend.

  In `index.html`, uncomment "Alternative custom TURN SETUP" and set the request URL to the PHP endpoint. For a GitHub Pages or static NGINX frontend, use an HTTPS backend and allow the frontend's origin if it differs. The endpoint must return the sample's JSON array before VDO.Ninja can connect.

- Always relay: uncomment `session.configuration.iceTransportPolicy = "relay";`.

See [install.md](install.md) for hosting the website.

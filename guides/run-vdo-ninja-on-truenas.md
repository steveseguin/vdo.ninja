---
description: Host VDO.Ninja on your local network in a Linux virtual machine on TrueNAS SCALE.
---

# Run VDO.Ninja on TrueNAS SCALE

Use a Linux virtual machine (VM) on your NAS to host the website and handshake server. Phones and computers on your LAN will connect to the VM's address. You need internet access for the initial download.

1. In TrueNAS, create a **Linux** VM and install Debian or Ubuntu Server. Attach its network interface to your LAN so the VM gets its own IP address. The [TrueNAS VM guide](https://www.truenas.com/docs/scale/virtualmachines/managingvms/) walks through the disk, network and installer screens.
2. Inside the VM, run `hostname -I` to find its LAN address. Reserve that address in your router. Use it wherever the [local installation instructions](https://github.com/steveseguin/offline_deployment#2-install-the-tools) show `192.168.1.28`. Run the installation, certificate and server commands **inside the VM**.
3. Install the VM's public `certs/rootCA.crt` on each connecting device. Open `https://YOUR-VM-IP:8443/` from a phone or computer on the LAN. For a certificate warning, check that the address matches the server certificate and follow the [device trust steps](https://github.com/steveseguin/offline_deployment/blob/main/docs/certificates.md).
4. Open `https://YOUR-VM-IP:8443/?push=lancheck` on the camera device and start sharing. Open `https://YOUR-VM-IP:8443/?view=lancheck` on a second device and check picture and sound.

---
title: "Unified homelabing"
date: 2026-08-18
tags: [homelab]
category: tech
description: "A quick test post to check that the ::workflow[] embed renders correctly."
author: Enexo
---

# My NixOS Homelab, Five Machines, One Repo

I've spent the last while consolidating my homelab into a single NixOS dotfiles repo, and it's finally at a point where I'm happy to write it up. The repo lives at [`enexolgort/dotfiles`](https://github.com/enexolgort/dotfiles) — one flake, five machine profiles, and a pile of services I no longer have to configure by hand every time I spin up a new box.

## The problem I was solving

I had services scattered across machines with no consistent way to deploy or update them. Each one had it's own flavor of arch (vanilla, Endeavour, Omarchy) Every new box meant learning and testing new stuff. What I wanted instead was:

- One repository that describes *every* machine I run
- The ability to pick, per host, which services actually run there
- Everything reachable only over my own private network
- The same config working whether I'm installing on bare metal or spinning up a machine inside WSL

NixOS turned out to be a good fit for this because the whole point of a NixOS config is that it's declarative, the file *is* the machine, not a record of commands I ran against it once.

## What's actually in the stack

The repo currently wires together:

- **Jellyfin** for media
- **Doom Emacs** as the editor of choice
- **Tailscale** (including Tailscale SSH) so every machine sits on a private tailnet instead of the public internet
- **Docker** for anything that doesn't need to be a native Nix package
- **SFTP** for file transfer without handing out full shell access
- **CouchDB-backed Obsidian sync**, so notes sync between devices without a third-party service
- **A self-hosted git server** with Forgejo
- **Local AI**, via Ollama and Open WebUI
- **n8n** for automation/workflows
- **Prometheus + Grafana** for monitoring
- **Hyprland** for a full desktop environment on the machine that needs one

Not every machine runs all of this, that's the whole point of the multi-host design.

## The five hosts

| Host | Role |
|---|---|
| `dusty` | Jellyfin + SFTP | ZimaBoard 832
| `headless` (WSL) | Obsidian sync + self-hosted git server + n8n | Dell G15
| `scrapy` (WSL) | Local AI — Ollama + Open WebUI | AMD BC-250
| `shadow` | Monitoring hub — Prometheus/Grafana |
| `headfull` | Hyprland desktop | HP Elitebook

![Homelab architecture](./public/images/unified-homelab/homelab-architecture.svg "Homelab architecture | 50% | center") 

Two of the five — `headless` and `scrapy` — run under NixOS-WSL rather than on real hardware, which is a nice way to get a fully declarative "machine" out of a spare Windows box without a dual boot or a repave. (this was mainly due to the fact that I use one server as a workstation for some windows specific software, or to test project on multiple OSs ).

## How the multi-host system works

Rather than one config per machine copy-pasted with small tweaks, the repo uses a shared defaults file plus per-host overrides — `hosts/defaults.nix` for the common baseline and a `vars.nix` per host for what's specific to it (which services to enable, hostnames, hardware quirks, etc.). Adding a new machine is a matter of adding a new host entry and deciding what it turns on, rather than writing a new config from scratch.

The full breakdown of the repo layout and file-by-file responsibilities lives in [`doc/overview.md`](https://github.com/enexolgort/dotfiles/blob/main/doc/overview.md), and the mechanics of the host system specifically are in [`doc/hosts.md`](https://github.com/enexolgort/dotfiles/blob/main/doc/hosts.md).

## Deploying a machine

The quick-start is short by design:

```bash
nix-shell -p git jq
git clone <your-dotfiles-repo-url> ~/dotFiles
cd ~/dotFiles
./scripts/install.sh dusty        # or headless, scrapy, shadow, headfull
sudo nixos-rebuild switch --flake /etc/nixos#dusty
./scripts/post-install.sh
```

`install.sh` takes the host name as an argument, so the same script handles every machine, it just needs to know which profile to lay down. Real-machine installs and NixOS-WSL installs diverge a bit in the details (partitioning obviously doesn't apply to WSL, for instance), so those get their own guides: [`doc/deploy-real-machine.md`](https://github.com/enexolgort/dotfiles/blob/main/doc/deploy-real-machine.md) and [`doc/deploy-wsl.md`](https://github.com/enexolgort/dotfiles/blob/main/doc/deploy-wsl.md).

## Sanity-checking a fresh machine

One of the more useful scripts in here is `check-remote.sh`. It's meant to run from a *client* on the tailnet — your laptop, your phone over Termux, whatever — not from the server itself, and it walks through SSH, SFTP, Jellyfin, CouchDB, and optionally Samba to confirm they're actually reachable:

```bash
./scripts/check-remote.sh --host dusty
```

This is the kind of thing that's easy to skip and then annoying to debug later when "is it the service, the network, or Tailscale?" turns into an afternoon. Full flags and usage are in [`doc/first-boot-setup.md`](https://github.com/enexolgort/dotfiles/blob/main/doc/first-boot-setup.md).

## Boot behavior and staying updated

What starts automatically on boot versus what needs a manual step, and how to roll out future config changes across all five machines, is documented in [`doc/boot-and-updates.md`](https://github.com/enexolgort/dotfiles/blob/main/doc/boot-and-updates.md). This is the doc I go back to most, since "how do I get a change out to every host without redoing setup" is the whole reason a shared repo exists in the first place.

## First-boot checklist

For a genuinely fresh machine there's a one-time pass covering Tailscale enrollment, Jellyfin setup, Obsidian sync, SFTP, Docker, Doom Emacs, and assorted shell helpers — all in [`doc/first-boot-setup.md`](https://github.com/enexolgort/dotfiles/blob/main/doc/first-boot-setup.md).

If you're running the `headfull` desktop host, there's also a dedicated keybind reference for Hyprland: [`doc/headfull-keybinds.md`](https://github.com/enexolgort/dotfiles/blob/main/doc/headfull-keybinds.md).

## What I'd tell someone starting from scratch

- Get the tailnet working first. Everything else assumes it's there, and it's the thing that makes "SSH into a box from my phone" not a security nightmare.
- WSL hosts are a genuinely good way to test the multi-host design without dedicating hardware to it (if you are daily running Windows, else you could deploy first to a virtual machine).
- Keep the per-host `vars.nix` files small. The moment they start accumulating one-off hacks instead of just toggles, the "one repo, many machines" model stops paying for itself.

---

*Repo: [github.com/enexolgort/dotfiles](https://github.com/enexolgort/dotfiles) — docs start at [`doc/overview.md`](https://github.com/enexolgort/dotfiles/blob/main/doc/overview.md).*

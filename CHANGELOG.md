## [1.20.1](https://github.com/slmingol/pfsense-cli/compare/v1.20.0...v1.20.1) (2026-12-26)

### Bug Fixes

* **deps:** update dependency js-yaml to v5 ([#90](https://github.com/slmingol/pfsense-cli/issues/90)) ([2bbe174](https://github.com/slmingol/pfsense-cli/commit/2bbe174edc1a1589666db4369c34d9251be079a0))

## [1.20.0](https://github.com/slmingol/pfsense-cli/compare/v1.19.1...v1.20.0) (2026-12-25)

### Features

* add avahi:configure/show commands for IPv4-only mDNS reflection ([970a4e3](https://github.com/slmingol/pfsense-cli/commit/970a4e3c23ff5adb5348377b4a2a380de92d4acf))

## [1.19.1](https://github.com/slmingol/pfsense-cli/compare/v1.19.0...v1.19.1) (2026-12-25)

### Documentation

* add IGMP proxy section; update watchdog with igmpproxy + Makefile targets ([fbbc334](https://github.com/slmingol/pfsense-cli/commit/fbbc3340b6597a6baba58d2e7c77c6d81913a82c))

## [1.19.0](https://github.com/slmingol/pfsense-cli/compare/v1.18.2...v1.19.0) (2026-12-25)

### Features

* add watchdog Makefile targets; add igmpproxy to Service Watchdog ([21ce8ed](https://github.com/slmingol/pfsense-cli/commit/21ce8ed3fb1c57526cfcf76568890d557ff74448))

## [1.18.2](https://github.com/slmingol/pfsense-cli/compare/v1.18.1...v1.18.2) (2026-12-25)

### Documentation

* fill README gaps — alias sync, fw-rules, haproxy audit, ghcr.io ([82d9712](https://github.com/slmingol/pfsense-cli/commit/82d971215c20042cae068608589b9679ccac8157))

## [1.18.1](https://github.com/slmingol/pfsense-cli/compare/v1.18.0...v1.18.1) (2026-12-25)

### Documentation

* **watchdog:** document watchdog:list/add/remove commands in README ([fd09b6d](https://github.com/slmingol/pfsense-cli/commit/fd09b6da21b18a3ca0bc437c0b2edf778e3d40fc))

## [1.18.0](https://github.com/slmingol/pfsense-cli/compare/v1.17.0...v1.18.0) (2026-12-25)

### Features

* **watchdog:** add watchdog:list/add/remove commands for Service Watchdog ([9a21299](https://github.com/slmingol/pfsense-cli/commit/9a21299d0bb9fa437f63254ea1bb985eb38792ff))

### Continuous Integration

* bump docker actions to login@v4 and build-push@v7 ([bd7ac3c](https://github.com/slmingol/pfsense-cli/commit/bd7ac3cf868bcad8b025285876c6198f53d5cc1f))

## [1.17.0](https://github.com/slmingol/pfsense-cli/compare/v1.16.1...v1.17.0) (2026-12-24)

### Features

* **dhcp:** add --adb flag to dhcp:wol for ADB-based wake ([0684b62](https://github.com/slmingol/pfsense-cli/commit/0684b62a2adf4f62d6bf75040f309536c73d921a))
* **dhcp:** add dhcp:wol command for Wake-on-LAN via DHCP static mapping ([cb9fcae](https://github.com/slmingol/pfsense-cli/commit/cb9fcae64c776104d67fcbad03c401dc6a337369))
* **docker:** switch to node:26-slim, add adb, mount ~/.android keys ([c57fe85](https://github.com/slmingol/pfsense-cli/commit/c57fe850a71e415d98e98f26f15c99d371a0868f))
* **firewall:** add declarative alias sync via aliases.yml ([5a69cda](https://github.com/slmingol/pfsense-cli/commit/5a69cdaceceef72684cd1fb93a473241a84eacfb))

### Documentation

* **dhcp:** document dhcp:wol command and add Makefile target ([cac81be](https://github.com/slmingol/pfsense-cli/commit/cac81be6fae25cd0a7c3c9025d5f5d7279b3da9a))

### Continuous Integration

* add workflow_dispatch to release workflow ([eda7f8a](https://github.com/slmingol/pfsense-cli/commit/eda7f8a8f0dcdc934aafda3014e9354f56f3d5a9))
* publish Docker image to ghcr.io on each release ([1527d66](https://github.com/slmingol/pfsense-cli/commit/1527d669a48d6a7d033f8c0ab493edc066e4b10a))

## [1.16.1](https://github.com/slmingol/pfsense-cli/compare/v1.16.0...v1.16.1) (2026-11-24)

### Bug Fixes

* **scripts:** detect podman/docker in check-certs.sh ([6885699](https://github.com/slmingol/pfsense-cli/commit/68856994d426f34d3555a3686cc56331fdfd8594))

## [1.16.0](https://github.com/slmingol/pfsense-cli/compare/v1.15.17...v1.16.0) (2026-11-24)

### Features

* **makefile:** auto-detect podman/docker, fall back to node ([c09982d](https://github.com/slmingol/pfsense-cli/commit/c09982dfd9aa9c99064d97c367f45fc386a9da42))

## [1.15.17](https://github.com/slmingol/pfsense-cli/compare/v1.15.16...v1.15.17) (2026-11-24)

### Bug Fixes

* **cert:** use certref field for renew API endpoint ([4c6be93](https://github.com/slmingol/pfsense-cli/commit/4c6be936ea55d63f3c3ba0171bc71686f3246020))

## [1.15.16](https://github.com/slmingol/pfsense-cli/compare/v1.15.15...v1.15.16) (2026-11-24)

### Documentation

* update README for TLS env var, watchdog cron, Node 26 ([9b745bf](https://github.com/slmingol/pfsense-cli/commit/9b745bf0ce7a7f1429ab1c7c8f70f51c3a6c09b7))

## [1.15.15](https://github.com/slmingol/pfsense-cli/compare/v1.15.14...v1.15.15) (2026-11-05)

### Documentation

* remove redundant CLAUDE.md ([030435a](https://github.com/slmingol/pfsense-cli/commit/030435ac1ca016a1eb236a78c80f33bf6d344234))

## [1.15.14](https://github.com/slmingol/pfsense-cli/compare/v1.15.13...v1.15.14) (2026-11-05)

### Documentation

* add AGENTS.md, CLAUDE.md, and replace PR template ([f3caa89](https://github.com/slmingol/pfsense-cli/commit/f3caa898fb6b873974cb1f99373022333e5ac6c3))

## [1.15.13](https://github.com/slmingol/pfsense-cli/compare/v1.15.12...v1.15.13) (2026-11-05)

### Bug Fixes

* **tests:** update mocks to match production code changes from security review ([a429b2b](https://github.com/slmingol/pfsense-cli/commit/a429b2b07e85398887a32b83cce95a1c53dfc814))

## [1.15.12](https://github.com/slmingol/pfsense-cli/compare/v1.15.11...v1.15.12) (2026-11-05)

### Bug Fixes

* **haproxy:** add { cause } to re-thrown error to satisfy preserve-caught-error lint rule ([98bedb1](https://github.com/slmingol/pfsense-cli/commit/98bedb1afa4796d08f6fc0365002910cb2bb249a)), references [#77](https://github.com/slmingol/pfsense-cli/issues/77)

## [1.15.11](https://github.com/slmingol/pfsense-cli/compare/v1.15.10...v1.15.11) (2026-10-30)

### Bug Fixes

* **bulk:** RFC 4180 CSV parser, service rollback on failure, input validation ([#68](https://github.com/slmingol/pfsense-cli/issues/68)) ([b569186](https://github.com/slmingol/pfsense-cli/commit/b569186d4c13641cdd40a17fb0b936438989b01f))

## [1.15.10](https://github.com/slmingol/pfsense-cli/compare/v1.15.9...v1.15.10) (2026-10-30)

### Bug Fixes

* **haproxy:** roll back orphan backend when server-add fails ([#59](https://github.com/slmingol/pfsense-cli/issues/59)) ([b409ec9](https://github.com/slmingol/pfsense-cli/commit/b409ec9f7d04d3d9495537c2ecf60878078cae89))

## [1.15.9](https://github.com/slmingol/pfsense-cli/compare/v1.15.8...v1.15.9) (2026-10-30)

### Bug Fixes

* resolve all 12 open bug issues from codebase review ([c3251ab](https://github.com/slmingol/pfsense-cli/commit/c3251abdca354e6258666d065b6b07a3a3e8b84e)), references [#58](https://github.com/slmingol/pfsense-cli/issues/58) [#62](https://github.com/slmingol/pfsense-cli/issues/62) [#62](https://github.com/slmingol/pfsense-cli/issues/62) [#64](https://github.com/slmingol/pfsense-cli/issues/64) [#63](https://github.com/slmingol/pfsense-cli/issues/63) [#65](https://github.com/slmingol/pfsense-cli/issues/65) [#66](https://github.com/slmingol/pfsense-cli/issues/66) [#72](https://github.com/slmingol/pfsense-cli/issues/72) [#74](https://github.com/slmingol/pfsense-cli/issues/74) [#75](https://github.com/slmingol/pfsense-cli/issues/75) [#76](https://github.com/slmingol/pfsense-cli/issues/76)

## [1.15.8](https://github.com/slmingol/pfsense-cli/compare/v1.15.7...v1.15.8) (2026-10-30)

### Bug Fixes

* validate olderThanDays as positive integer before config prune ([acacaad](https://github.com/slmingol/pfsense-cli/commit/acacaad74f684671e0ed4a8e6229ab6c807182d0))

## [1.15.7](https://github.com/slmingol/pfsense-cli/compare/v1.15.6...v1.15.7) (2026-10-30)

### Bug Fixes

* null crash in nat:list, WG port validation, NordVPN https timeout ([4354a17](https://github.com/slmingol/pfsense-cli/commit/4354a17b09dd988053fc08e2ed9e2ae479c9aeba))

## [1.15.6](https://github.com/slmingol/pfsense-cli/compare/v1.15.5...v1.15.6) (2026-10-30)

### Bug Fixes

* security hardening and bug fixes from codebase review ([4aa7044](https://github.com/slmingol/pfsense-cli/commit/4aa70446fe22ac4f2941bb76f305e466e460d8f0)), references [#58](https://github.com/slmingol/pfsense-cli/issues/58) [#59](https://github.com/slmingol/pfsense-cli/issues/59) [#60](https://github.com/slmingol/pfsense-cli/issues/60) [#61](https://github.com/slmingol/pfsense-cli/issues/61)

## [1.15.5](https://github.com/slmingol/pfsense-cli/compare/v1.15.4...v1.15.5) (2026-10-10)

### Bug Fixes

* **makefile:** fail add-service on DNS alias error instead of silently continuing ([#52](https://github.com/slmingol/pfsense-cli/issues/52)) ([d6103f4](https://github.com/slmingol/pfsense-cli/commit/d6103f435a7936a1d07e723adb81ac5da7ec0517))

## [1.15.4](https://github.com/slmingol/pfsense-cli/compare/v1.15.3...v1.15.4) (2026-10-09)

### Bug Fixes

* **makefile:** strip ANSI codes before parsing list-hosts output ([239b32a](https://github.com/slmingol/pfsense-cli/commit/239b32aa86999be344a3d1781a40d15bcae91a81))

## [1.15.3](https://github.com/slmingol/pfsense-cli/compare/v1.15.2...v1.15.3) (2026-09-20)

### Bug Fixes

* **deps:** force conventional-changelog-writer@9 via npm overrides ([4c980d2](https://github.com/slmingol/pfsense-cli/commit/4c980d207468f3f5bab6cf2e66ba6b8aae3aac7e))
* **deps:** update dependency commander to v15 ([a0de39a](https://github.com/slmingol/pfsense-cli/commit/a0de39afc2e8c8d055fe563d5a8751338db7f3fb))
* **deps:** update dependency dotenv to v18 ([c8f0c4e](https://github.com/slmingol/pfsense-cli/commit/c8f0c4e8b174076267b2dbb527d28b6985ba99eb))

## [1.15.2](https://github.com/slmingol/pfsense-cli/compare/v1.15.1...v1.15.2) (2026-09-12)


### Bug Fixes

* **haproxy:** pass timeout values as integers not strings ([f1e13f9](https://github.com/slmingol/pfsense-cli/commit/f1e13f91b6bcf593f93f40a42e9b55643741d1da))

## [1.15.1](https://github.com/slmingol/pfsense-cli/compare/v1.15.0...v1.15.1) (2026-09-12)


### Documentation

* add haproxy-set-timeouts to Available Make Targets ([22bb12f](https://github.com/slmingol/pfsense-cli/commit/22bb12ff3479739e5e1b3d298d4091b9809e5e1b))

## [1.15.0](https://github.com/slmingol/pfsense-cli/compare/v1.14.6...v1.15.0) (2026-09-12)


### Features

* **haproxy:** add haproxy:set-timeouts command ([773724d](https://github.com/slmingol/pfsense-cli/commit/773724d0895de024a363ce3b43791b904f62942c))

## [1.14.6](https://github.com/slmingol/pfsense-cli/compare/v1.14.5...v1.14.6) (2026-09-01)


### Documentation

* add collapsible sections to README to reduce visible length ([e0ea4fc](https://github.com/slmingol/pfsense-cli/commit/e0ea4fccec819bdab08bdec7a7a783c76ef68b7e))

## [1.14.5](https://github.com/slmingol/pfsense-cli/compare/v1.14.4...v1.14.5) (2026-09-01)


### Documentation

* add source references to pkgcheck README section ([fc958cd](https://github.com/slmingol/pfsense-cli/commit/fc958cdf3c0fea01f350e762c45ad8361bb3684d))

## [1.14.4](https://github.com/slmingol/pfsense-cli/compare/v1.14.3...v1.14.4) (2026-09-01)


### Documentation

* make table of contents collapsible via <details> ([1e73fb0](https://github.com/slmingol/pfsense-cli/commit/1e73fb09d38d6118cf7338cdcd5739382ccb1d07))

## [1.14.3](https://github.com/slmingol/pfsense-cli/compare/v1.14.2...v1.14.3) (2026-09-01)


### Documentation

* add table of contents to README ([ded5e71](https://github.com/slmingol/pfsense-cli/commit/ded5e71b16ab63cb8650d8a640618b8132f88128))

## [1.14.2](https://github.com/slmingol/pfsense-cli/compare/v1.14.1...v1.14.2) (2026-09-01)


### Documentation

* expand pkgcheck notification methods in README ([31d961d](https://github.com/slmingol/pfsense-cli/commit/31d961dc6625a70665463ec4a3bb11683c81f513))

## [1.14.1](https://github.com/slmingol/pfsense-cli/compare/v1.14.0...v1.14.1) (2026-09-01)


### Documentation

* document pkgcheck:install command in README ([ceaea8d](https://github.com/slmingol/pfsense-cli/commit/ceaea8dbcebfa29ef7ebbdecd8c9692bd46517de))

## [1.14.0](https://github.com/slmingol/pfsense-cli/compare/v1.13.1...v1.14.0) (2026-09-01)


### Features

* add pkgcheck:install command to deploy pfSense package update checker ([104297a](https://github.com/slmingol/pfsense-cli/commit/104297a958ac7a1167cc7f9a0bb81bda5d342eb3))

## [1.13.1](https://github.com/slmingol/pfsense-cli/compare/v1.13.0...v1.13.1) (2026-08-29)


### Bug Fixes

* use aliased destructuring for unused nordvpn params ([4bc08e4](https://github.com/slmingol/pfsense-cli/commit/4bc08e43fa956cc20c3c777b5963539da56617ec))

## [1.13.0](https://github.com/slmingol/pfsense-cli/compare/v1.12.2...v1.13.0) (2026-08-29)


### Features

* add ESLint with zero violations, harden CI lint step ([eb98b0e](https://github.com/slmingol/pfsense-cli/commit/eb98b0e92e861db5bf1d5243334f01ebc1e2c261))

## [1.12.2](https://github.com/slmingol/pfsense-cli/compare/v1.12.1...v1.12.2) (2026-08-29)


### Bug Fixes

* cert listCerts sorts a copy instead of mutating API response data ([6df9af5](https://github.com/slmingol/pfsense-cli/commit/6df9af5d7199d26ef34cbdc410dacf7e9e611403))

## [1.12.1](https://github.com/slmingol/pfsense-cli/compare/v1.12.0...v1.12.1) (2026-08-26)


### Bug Fixes

* watchdog UP+0-server detection uses consecutive checks not downtime field ([1072ab7](https://github.com/slmingol/pfsense-cli/commit/1072ab7a5dacf45ec06362e32778b8957e15fb2b))

## [1.12.0](https://github.com/slmingol/pfsense-cli/compare/v1.11.1...v1.12.0) (2026-08-23)


### Features

* HAProxy watchdog daemon for pfSense ([2ee7269](https://github.com/slmingol/pfsense-cli/commit/2ee72699b586a1ddb3d310ccaa9eb82a0361140b))


### Bug Fixes

* haproxy-inspect accepts pfSense frontend ACL name suffixes ([aaaeef2](https://github.com/slmingol/pfsense-cli/commit/aaaeef24ba0360557e58758cccf79287d05f2af2))


### Documentation

* document HAProxy watchdog daemon deployment and usage ([120a04f](https://github.com/slmingol/pfsense-cli/commit/120a04f4b652ee3fe707e1dadb2f972b4a33251a))

## [1.11.1](https://github.com/slmingol/pfsense-cli/compare/v1.11.0...v1.11.1) (2026-08-13)


### Documentation

* document HAProxy frontend management commands in README ([1b557d4](https://github.com/slmingol/pfsense-cli/commit/1b557d4aa74f9d6fdd8f504c4ede3a13561a6848))

## [1.11.0](https://github.com/slmingol/pfsense-cli/compare/v1.10.1...v1.11.0) (2026-08-13)


### Features

* HAProxy frontend management (list/add/delete/cert-swap) ([f972187](https://github.com/slmingol/pfsense-cli/commit/f97218751e07a81d343ff3848058acf13785672f)), closes [#7](https://github.com/slmingol/pfsense-cli/issues/7)

## [1.10.1](https://github.com/slmingol/pfsense-cli/compare/v1.10.0...v1.10.1) (2026-08-11)


### Bug Fixes

* use full pfSense version string for RESTAPI package filename ([efaad24](https://github.com/slmingol/pfsense-cli/commit/efaad245acba10c2306175485b26245c8aabff8e))

## [1.10.0](https://github.com/slmingol/pfsense-cli/compare/v1.9.3...v1.10.0) (2026-08-11)


### Features

* offline package cache for internet-down recovery ([2f5bb57](https://github.com/slmingol/pfsense-cli/commit/2f5bb5788c44313dc16e279d06eb8757d6d7761d))

## [1.9.3](https://github.com/slmingol/pfsense-cli/compare/v1.9.2...v1.9.3) (2026-08-11)


### Documentation

* add backup architecture summary + quick-reference to RECOVERY.md ([94bd5c0](https://github.com/slmingol/pfsense-cli/commit/94bd5c0c54191df08d69957b2c5dc8af836e2612))

## [1.9.2](https://github.com/slmingol/pfsense-cli/compare/v1.9.1...v1.9.2) (2026-08-11)


### Documentation

* add rsync to RECOVERY.md package list (pkg install, not GUI) ([5c79b96](https://github.com/slmingol/pfsense-cli/commit/5c79b9627ac0d2dc061683b57ea02b025cf951f7))

## [1.9.1](https://github.com/slmingol/pfsense-cli/compare/v1.9.0...v1.9.1) (2026-08-11)


### Documentation

* update RECOVERY.md with actual backup architecture ([73d8e57](https://github.com/slmingol/pfsense-cli/commit/73d8e5785bd0e47c4501f753eab096083c2dee65))

## [1.9.0](https://github.com/slmingol/pfsense-cli/compare/v1.8.1...v1.9.0) (2026-08-11)


### Features

* write RECOVERY.md + install-api.sh to USB during install ([4871c5b](https://github.com/slmingol/pfsense-cli/commit/4871c5b9ff5b25ef284a4087556abf2f0342ddcb))

## [1.8.1](https://github.com/slmingol/pfsense-cli/compare/v1.8.0...v1.8.1) (2026-08-11)


### Bug Fixes

* chunked script write to stay under 1024-char command_prompt limit ([3acaebf](https://github.com/slmingol/pfsense-cli/commit/3acaebfc16b003f0cfc68e99436edcf6cce730ad))

## [1.8.0](https://github.com/slmingol/pfsense-cli/compare/v1.7.0...v1.8.0) (2026-08-11)


### Features

* USB config backup — deploy script + cron via API ([d9fa723](https://github.com/slmingol/pfsense-cli/commit/d9fa7239e2943713d6bb8360428352069f181cc9))

## [1.7.0](https://github.com/slmingol/pfsense-cli/compare/v1.6.3...v1.7.0) (2026-07-23)


### Features

* add haproxy:audit command ([91f6c05](https://github.com/slmingol/pfsense-cli/commit/91f6c052c708eee8755495582635b36c72487f1a))


### Bug Fixes

* raise haproxy:audit shared-host threshold from 2 to 3 aliases ([ecd386a](https://github.com/slmingol/pfsense-cli/commit/ecd386ad8d614eef93ed3e232df282cb4615ff81))

## [1.6.3](https://github.com/slmingol/pfsense-cli/compare/v1.6.2...v1.6.3) (2026-07-19)


### Bug Fixes

* add continue-on-error to delete-workflow-runs steps ([5f01242](https://github.com/slmingol/pfsense-cli/commit/5f01242859a1bb952dc508ccf44ff96cae0b3a39))

## [1.6.2](https://github.com/slmingol/pfsense-cli/compare/v1.6.1...v1.6.2) (2026-07-18)


### Documentation

* complete Scripts listing in Documentation section ([aa3a72d](https://github.com/slmingol/pfsense-cli/commit/aa3a72dcfc5e57966fd8c5baadedb9fc6b90618a))

## [1.6.1](https://github.com/slmingol/pfsense-cli/compare/v1.6.0...v1.6.1) (2026-07-18)


### Documentation

* add ProtonVPN WireGuard watchdog section to README ([507e5da](https://github.com/slmingol/pfsense-cli/commit/507e5da9d55219665f6680257c4b924348eb4d5c))

## [1.6.0](https://github.com/slmingol/pfsense-cli/compare/v1.5.0...v1.6.0) (2026-07-18)


### Features

* add haproxy-route-add and haproxy-route-delete Makefile targets ([f13ca39](https://github.com/slmingol/pfsense-cli/commit/f13ca39eddedc475d5cdb1cc12e08b6db8b75e61))

## [1.5.0](https://github.com/slmingol/pfsense-cli/compare/v1.4.2...v1.5.0) (2026-07-18)


### Features

* add missing haproxy Makefile targets (use-ip, disable-resolver, inspect, apply, restart) ([3b89c1a](https://github.com/slmingol/pfsense-cli/commit/3b89c1a752af2db16d7abe0d12357f19891b4a76))

## [1.4.2](https://github.com/slmingol/pfsense-cli/compare/v1.4.1...v1.4.2) (2026-07-18)


### Documentation

* update features table — HAProxy tooling and cert-check-schedule ([dd5915a](https://github.com/slmingol/pfsense-cli/commit/dd5915a81978264ed7c09605edf576f859852bc3))

## [1.4.1](https://github.com/slmingol/pfsense-cli/compare/v1.4.0...v1.4.1) (2026-07-18)


### Documentation

* document haproxy:use-ip, inspect, apply, restart, disable-resolver and cert-check-schedule in README ([5743f8f](https://github.com/slmingol/pfsense-cli/commit/5743f8f911c438819bca97ecda66b0447cfa6313))

## [1.4.0](https://github.com/slmingol/pfsense-cli/compare/v1.3.1...v1.4.0) (2026-07-18)


### Features

* add cert-check-schedule/unschedule/cron-status; scripts/check-certs.sh; split .PHONY ([292febc](https://github.com/slmingol/pfsense-cli/commit/292febc1d115c0cba5dcd8ac2f283eb8858d4b93))

## [1.3.1](https://github.com/slmingol/pfsense-cli/compare/v1.3.0...v1.3.1) (2026-07-18)


### Bug Fixes

* **help:** widen awk column to 28 for long config-history targets; wrap long wg-provision example; trim fw-alias-list padding ([84bdf55](https://github.com/slmingol/pfsense-cli/commit/84bdf55409ddaf37c9b3822725a939fad543845e))

## [1.3.0](https://github.com/slmingol/pfsense-cli/compare/v1.2.1...v1.3.0) (2026-07-16)


### Features

* add haproxy:use-dns command to convert IP backends to hostnames ([69c38a4](https://github.com/slmingol/pfsense-cli/commit/69c38a496197208da224600567cc3363a026415e))


### Bug Fixes

* improve haproxy:use-dns UX and silence unknown make targets ([e152139](https://github.com/slmingol/pfsense-cli/commit/e152139443fdba440b5e05a31b1db4bf5d87617c))


### Documentation

* add haproxy-use-dns to Makefile and README ([af7a32f](https://github.com/slmingol/pfsense-cli/commit/af7a32f6286cef1c236b166998c26d0dc33634d1))

## [1.2.1](https://github.com/slmingol/pfsense-cli/compare/v1.2.0...v1.2.1) (2026-07-15)


### Documentation

* document config.mk site-local Makefile overrides in README ([36bd630](https://github.com/slmingol/pfsense-cli/commit/36bd6305b32da2f4f0fe1e4f24c0906c73136e92))

## [1.2.0](https://github.com/slmingol/pfsense-cli/compare/v1.1.3...v1.2.0) (2026-07-15)


### Features

* add bulk import for services, DNS, and HAProxy backends ([#4](https://github.com/slmingol/pfsense-cli/issues/4)) ([2322480](https://github.com/slmingol/pfsense-cli/commit/2322480cfcbfd55d3d185fec3b06a2edb766d7e7))
* add bulk:export and scheduled config history pruning ([#11](https://github.com/slmingol/pfsense-cli/issues/11), [#8](https://github.com/slmingol/pfsense-cli/issues/8)) ([7a51935](https://github.com/slmingol/pfsense-cli/commit/7a51935a2518d5af8bac80bc7ceba93e6fbe4ccb))
* add cert:check, DHCP static mappings, and wildcard cert renewal ([#9](https://github.com/slmingol/pfsense-cli/issues/9), [#12](https://github.com/slmingol/pfsense-cli/issues/12), [#13](https://github.com/slmingol/pfsense-cli/issues/13)) ([87649a8](https://github.com/slmingol/pfsense-cli/commit/87649a8d222c2157e1f369d42e5b16af31a6b44e))
* add certificate management and config history ([#5](https://github.com/slmingol/pfsense-cli/issues/5), [#6](https://github.com/slmingol/pfsense-cli/issues/6)) ([54bcbfa](https://github.com/slmingol/pfsense-cli/commit/54bcbfa77610a1722614d143cb30209378acd1b1))
* add delete-service target and clean up help alignment ([30581bc](https://github.com/slmingol/pfsense-cli/commit/30581bcc7925dbdfc478b27ebbe9c423180be3b7))
* add firewall alias management and alias-based VPN kill-switch ([cd0232d](https://github.com/slmingol/pfsense-cli/commit/cd0232d47ac04ed28ea79ab916eeb1ea1a07d642))
* add firewall rule management (fw-rule:list/add/delete/update) ([ad080f3](https://github.com/slmingol/pfsense-cli/commit/ad080f30dcb59a52879a3e3f311865a73292f998)), closes [#3](https://github.com/slmingol/pfsense-cli/issues/3)
* add NordVPN WireGuard support with server rotation and kill-switch ([fcbd851](https://github.com/slmingol/pfsense-cli/commit/fcbd8514a88708ba0535ab30e6fdfe55ceb3d214))
* add sectioned, colorized make help output ([e16bf9f](https://github.com/slmingol/pfsense-cli/commit/e16bf9f237caaec819a849dfc95183e155244d53))
* add SFP+ optics diagnostics (optics:show) ([#14](https://github.com/slmingol/pfsense-cli/issues/14)) ([2120f37](https://github.com/slmingol/pfsense-cli/commit/2120f3766711ca71f56d9057aa1148e9ec0895a9))
* add SSL=true backend support to add-service and haproxy-add ([a1bbdb9](https://github.com/slmingol/pfsense-cli/commit/a1bbdb96a4807fe8e9a5009882788a1e6c6c1862))
* add tag protection to artifact cleanup ([8e5aad8](https://github.com/slmingol/pfsense-cli/commit/8e5aad8d0f5d7d2f70c82be45abeafcdb77f0f92))
* add wg:provision command for zero-touch ProtonVPN WireGuard setup ([ce2db0e](https://github.com/slmingol/pfsense-cli/commit/ce2db0ef52985ffe87e1c0891f46f334bfd50f7f))
* auto-recover NordVPN WG when server is routing-dead ([#10](https://github.com/slmingol/pfsense-cli/issues/10) follow-up) ([704c514](https://github.com/slmingol/pfsense-cli/commit/704c5146ccd19bb5d8f9efdeecf783f4d3e6e996))
* automate NordVPN WireGuard server rotation ([#10](https://github.com/slmingol/pfsense-cli/issues/10)) ([692d523](https://github.com/slmingol/pfsense-cli/commit/692d52303f56cd58a2078d428f06630e4ced96df))
* colorize add-service/delete-service output and CLI messages ([2603dc1](https://github.com/slmingol/pfsense-cli/commit/2603dc1caa4072f1e4c0e1e3790a2b8aacabcda2))
* improve step area with [N/4] headers and indented sub-output ([e95a27f](https://github.com/slmingol/pfsense-cli/commit/e95a27f9d0c96d7fb7793d27bd990de9c83264ea))
* parameterize site-specific Makefile defaults + quiet docker build ([a6960c1](https://github.com/slmingol/pfsense-cli/commit/a6960c17b2d1506b0c6aa68d86ff3d2430da91bd))
* read NORDVPN_TOKEN from .env instead of requiring it on every command ([219137f](https://github.com/slmingol/pfsense-cli/commit/219137f37ffdf27363f5ea4d42fbf9d1667ecbff))
* reduce watchdog escalation window to 500s (~8 min) ([83fd94b](https://github.com/slmingol/pfsense-cli/commit/83fd94b96f4c5234fc45a29aacddb054fc27e9ed))


### Bug Fixes

* expose haproxy step errors suppressed by 2>/dev/null ([26309e2](https://github.com/slmingol/pfsense-cli/commit/26309e26de84742c6a84097e8b0cb265d524e1d2))
* force-rotate NordVPN WG when server is dead; directly update wg kernel ([2a763b7](https://github.com/slmingol/pfsense-cli/commit/2a763b7acf938ea77b3f898fb8fa44df144c72a0))
* prefix fw-rule Makefile vars with RULE_ to avoid WireGuard default collisions ([78785e1](https://github.com/slmingol/pfsense-cli/commit/78785e19fded7666e819269dbca5b034182f2b41))
* replace abandoned c-hive/gha-remove-artifacts with gh CLI ([f519859](https://github.com/slmingol/pfsense-cli/commit/f5198599eefa793b8da40f659ac50d3956e2e65b))
* resolve haproxy idempotency failure and improve host override docs ([daef8d8](https://github.com/slmingol/pfsense-cli/commit/daef8d8851e4c74435adef8647777fbbaf83d4e9))
* suppress docker-compose container lifecycle noise on haproxy steps ([cbef07b](https://github.com/slmingol/pfsense-cli/commit/cbef07be7e5869757a6c0823701b13c4a2f2e602))
* suppress NODE_TLS_REJECT_UNAUTHORIZED warning in Makefile ([3b92869](https://github.com/slmingol/pfsense-cli/commit/3b928695d7ebf39415c40b3cec9d8989b588ff1a))
* update axios from invalid version 1.14.2 to ^1.16.0 ([282b818](https://github.com/slmingol/pfsense-cli/commit/282b818e36696ff1b4e24139c1171ed2864f7caa))
* watchdog escalation never fires; Makefile TUNNEL collision ([b3e042e](https://github.com/slmingol/pfsense-cli/commit/b3e042e1f3fe053cc9ee91b5344816e206b7d0a6))
* watchdog must maintain monitor route through tun_wg1 ([7d1082d](https://github.com/slmingol/pfsense-cli/commit/7d1082dc6b03d5d788858c291a4f875a933eef87))
* watchdog removes escalation peer before GW monitor can register recovery ([0c4d1c8](https://github.com/slmingol/pfsense-cli/commit/0c4d1c8ac9d3e3c52bb31d8d0b67a257f7729680))


### Reverts

* remove Mac-side recovery cron (not wanted) ([75e67a5](https://github.com/slmingol/pfsense-cli/commit/75e67a56c90f73b62cae31912e753533cbcfac44))
* remove Mac-side scheduled rotation cron targets ([0988579](https://github.com/slmingol/pfsense-cli/commit/0988579423aa4f0cc669f183a144294fd21a8287))


### Documentation

* add Gluetun as alternative Docker-based VPN option ([f6804df](https://github.com/slmingol/pfsense-cli/commit/f6804dffb73b2eb0d66bc12e2544f3d0b7dbe363))
* add SFP+ optics diagnostics to README ([b372005](https://github.com/slmingol/pfsense-cli/commit/b3720053fc085ef4bec535c75f877e97c0a52077))
* update NordVPN WG section — monitor route fix, escalation, grace period ([8d2e183](https://github.com/slmingol/pfsense-cli/commit/8d2e1830d6d18d8cd7b7a5becf6d6edd4b5096d1))
* update NordVPN WG section — remove scheduled rotation, add FORCE and escalation ([0cbf320](https://github.com/slmingol/pfsense-cli/commit/0cbf32073ab2d4c87f3cbb16a9fa5ae62dcdbfc9))
* update README for delete-service and list-hosts ([baaf1fb](https://github.com/slmingol/pfsense-cli/commit/baaf1fb74f3b2c0376c50279cd916ca4cf7a9c30))
* update README for firewall alias management and KS_ALIAS ([31d735d](https://github.com/slmingol/pfsense-cli/commit/31d735d1a41e584668b354bf858ddaf9f9df982c))
* update README with colorized step output examples ([12deace](https://github.com/slmingol/pfsense-cli/commit/12deacef6c161eff4dcbe4ed650bf95ba202cd5b))

## [1.1.3](https://github.com/slmingol/pfsense-cli/compare/v1.1.2...v1.1.3) (2026-03-30)


### Bug Fixes

* move HOST variable assignments outside recipe to fix syntax error ([d4fc367](https://github.com/slmingol/pfsense-cli/commit/d4fc367d82278bd9f19167a243b90176d642b5d6))

## [1.1.2](https://github.com/slmingol/pfsense-cli/compare/v1.1.1...v1.1.2) (2026-03-26)


### Documentation

* **makefile:** add advanced example showing HOST_BUB and HOST_LAMOLABS override usage ([012e47f](https://github.com/slmingol/pfsense-cli/commit/012e47f4c2e9386d9e91566c2ee7c59121644c41))

## [1.1.1](https://github.com/slmingol/pfsense-cli/compare/v1.1.0...v1.1.1) (2026-03-26)


### Documentation

* document HOST_BUB and HOST_LAMOLABS override args for add-service in README ([82d319e](https://github.com/slmingol/pfsense-cli/commit/82d319e0c5f4bfcc98ad00f41189fdcbd82cb1d1))

## [1.1.0](https://github.com/slmingol/pfsense-cli/compare/v1.0.4...v1.1.0) (2026-03-26)


### Features

* **makefile:** allow add-service to override backend/frontend hosts via HOST_BUB and HOST_LAMOLABS args ([ad8d632](https://github.com/slmingol/pfsense-cli/commit/ad8d63231fbf9269a086c7873dca9ca5e06877cb))

## [1.0.4](https://github.com/slmingol/pfsense-cli/compare/v1.0.3...v1.0.4) (2026-03-13)


### Documentation

* switch copilot instructions to podman command examples ([c0b480a](https://github.com/slmingol/pfsense-cli/commit/c0b480a19139603f03bbf2c54ab8e84d78006099))

## [1.0.3](https://github.com/slmingol/pfsense-cli/compare/v1.0.2...v1.0.3) (2026-03-13)


### Code Refactoring

* consolidate top-level directory structure ([fe2b313](https://github.com/slmingol/pfsense-cli/commit/fe2b313fcf56e976420086a43f356bc2e7769335))

## [1.0.2](https://github.com/slmingol/pfsense-cli/compare/v1.0.1...v1.0.2) (2026-03-13)


### Documentation

* add comprehensive Copilot agent onboarding instructions ([2a18d39](https://github.com/slmingol/pfsense-cli/commit/2a18d395e7bc2f47b988f29a0e9ead45dca4dc5f))

## [1.0.1](https://github.com/slmingol/pfsense-cli/compare/v1.0.0...v1.0.1) (2026-03-13)


### Documentation

* fix semantic-release badge preset and add version badge ([0e47eff](https://github.com/slmingol/pfsense-cli/commit/0e47effcd900d150df8159124b56dd72ba38b7ca))

## 1.0.0 (2026-03-13)


### Features

* add ASCII logo for pfSense CLI ([7e91f06](https://github.com/slmingol/pfsense-cli/commit/7e91f063b2f16954d0060b927d4da70531d3e8af))
* initial release of pfSense CLI tool ([0039724](https://github.com/slmingol/pfsense-cli/commit/00397248156e88eee083c407c7bb63c2b6bd2fc0))


### Bug Fixes

* **ci:** create dummy .env file for Docker build in CI ([9fc4d6e](https://github.com/slmingol/pfsense-cli/commit/9fc4d6e75ec176630246bb598e9f83fdf79c2701))
* **ci:** fix workflow YAML syntax error in release workflow ([126deba](https://github.com/slmingol/pfsense-cli/commit/126debacc2ffa95dd2f54e51d6d446714ab9aa15))
* **ci:** remove npm audit signatures and NPM_TOKEN from release workflow ([eddfafd](https://github.com/slmingol/pfsense-cli/commit/eddfafd2a943063314d17932391bf80e9c9c237e))
* **ci:** update docker-compose to docker compose command ([8b088ca](https://github.com/slmingol/pfsense-cli/commit/8b088cab8ab1e26d4b22ab08571a2eb2d1424602))


### Documentation

* replace specific domains with generic examples in README ([7ebadc3](https://github.com/slmingol/pfsense-cli/commit/7ebadc39fbe633fd919f61c40cc05d50df619fe0))

# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Initial release
- DNS Resolver management (list, add, update, delete)
- DNS alias management (add, delete)
- HAProxy backend management (list, add, delete)
- HAProxy frontend routing (ACL + Action management)
- Complete service deployment workflow
- Docker-based CLI tool
- Idempotent operations
- Comprehensive documentation

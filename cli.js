#!/usr/bin/env node


const { Command } = require('commander');
const { listEntries, addEntry, updateEntry, deleteEntry, addAlias, deleteAlias: deleteDnsAlias } = require('./lib/dns');
const { listBackends, addBackend, deleteBackend, addFrontendRoute, deleteFrontendRoute, fixBackendDnsAddresses, fixBackendIpAddresses, inspectBackend, disableBackendResolver, restartHaproxy, auditBackends, listFrontends, addFrontend, deleteFrontend, assignFrontendCert, setBackendTimeouts } = require('./lib/haproxy');
const { listTunnels, applyProtonVPN, teardownProtonVPN } = require('./lib/wireguard');
const { listAliases, createOrUpdateAlias, addAliasHost, removeAliasHost, deleteAlias,
        syncAliases, exportAliasConfig,
        listRules, addRule, deleteRule, updateRule,
        listPortForwards, addPortForward, deletePortForward } = require('./lib/firewall');
const { rotateNordVPNWG, printNordVPNCreds, listNordVPNServers, teardownNordVPNWG } = require('./lib/nordvpn');
const { bulkImport, bulkExport } = require('./lib/bulk');
const { listCerts, importCert, deleteCert, renewCert, checkCerts } = require('./lib/cert');
const { listStaticMappings, addStaticMapping, updateStaticMapping, deleteStaticMapping, sendWol } = require('./lib/dhcp');
const { showOptics } = require('./lib/optics');
const { listConfigHistory, pruneConfigHistory } = require('./lib/config');
const { backupStatus, backupNow, backupInstall, writeUsbRecovery, backupCachePkgs } = require('./lib/backup');
const { pkgcheckInstall } = require('./lib/pkgcheck');
const { listWatchdog, addWatchdog, removeWatchdog } = require('./lib/watchdog');
const { configureAvahi, showAvahi } = require('./lib/avahi');
const fs = require('fs');
const path = require('path');
const packageJson = require('./package.json');

const program = new Command();

program
  .name('pfsense')
  .description('CLI tool to manage DNS and HAProxy configuration in pfSense')
  .version(packageJson.version);

// Logo command
program
  .command('logo')
  .description('Display the pfSense CLI logo')
  .action(() => {
    try {
      const logoPath = path.join(__dirname, '.logo');
      if (fs.existsSync(logoPath)) {
        const logo = fs.readFileSync(logoPath, 'utf8');
        console.log(logo);
        console.log(`Version: ${packageJson.version}`);
        console.log(`License: ${packageJson.license}`);
        console.log(`Repository: ${packageJson.repository?.url || 'N/A'}\n`);
      } else {
        console.log('Logo file not found');
      }
    } catch (e) {
      console.error('Error displaying logo:', e.message);
    }
  });

// List command
program
  .command('list')
  .description('List all DNS host override entries')
  .option('-f, --filter <hostname>', 'Filter by hostname')
  .action(async (options) => {
    try {
      await listEntries(options.filter);
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// Add command
program
  .command('add')
  .description('Add a new DNS host override entry')
  .requiredOption('-h, --host <hostname>', 'Hostname')
  .requiredOption('-d, --domain <domain>', 'Domain')
  .requiredOption('-i, --ip <ip>', 'IP address')
  .option('-D, --description <description>', 'Description')
  .action(async (options) => {
    try {
      await addEntry({
        host: options.host,
        domain: options.domain,
        ip: options.ip,
        description: options.description || ''
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// Update command
program
  .command('update')
  .description('Update an existing DNS host override entry')
  .requiredOption('-h, --host <hostname>', 'Hostname to update')
  .requiredOption('-d, --domain <domain>', 'Domain to update')
  .option('-i, --ip <ip>', 'New IP address')
  .option('-D, --description <description>', 'New description')
  .action(async (options) => {
    try {
      await updateEntry({
        host: options.host,
        domain: options.domain,
        ip: options.ip,
        description: options.description
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// Delete command
program
  .command('delete')
  .description('Delete a DNS host override entry')
  .requiredOption('-h, --host <hostname>', 'Hostname')
  .requiredOption('-d, --domain <domain>', 'Domain')
  .action(async (options) => {
    try {
      await deleteEntry(options.host, options.domain);
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// Add alias command
program
  .command('alias:add')
  .description('Add an alias to an existing DNS host override entry')
  .requiredOption('-h, --host <hostname>', 'Parent hostname')
  .requiredOption('-d, --domain <domain>', 'Parent domain')
  .requiredOption('-a, --alias-host <alias>', 'Alias hostname')
  .requiredOption('-A, --alias-domain <alias-domain>', 'Alias domain')
  .option('-D, --description <description>', 'Alias description')
  .action(async (options) => {
    try {
      await addAlias({
        host: options.host,
        domain: options.domain,
        aliasHost: options.aliasHost,
        aliasDomain: options.aliasDomain,
        description: options.description || ''
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// Delete alias command
program
  .command('alias:delete')
  .description('Delete an alias from a DNS host override entry')
  .requiredOption('-h, --host <hostname>', 'Parent hostname')
  .requiredOption('-d, --domain <domain>', 'Parent domain')
  .requiredOption('-a, --alias-host <alias>', 'Alias hostname to delete')
  .requiredOption('-A, --alias-domain <alias-domain>', 'Alias domain to delete')
  .action(async (options) => {
    try {
      await deleteDnsAlias({
        host: options.host,
        domain: options.domain,
        aliasHost: options.aliasHost,
        aliasDomain: options.aliasDomain
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// HAProxy commands

// List backends command
program
  .command('haproxy:list')
  .description('List all HAProxy backends')
  .option('-f, --filter <name>', 'Filter by backend name')
  .action(async (options) => {
    try {
      await listBackends({ filter: options.filter });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// Add backend command
program
  .command('haproxy:add')
  .description('Add a HAProxy backend with a server')
  .requiredOption('-n, --name <name>', 'Backend name')
  .requiredOption('-s, --server-name <name>', 'Server name')
  .requiredOption('-a, --server-address <address>', 'Server address (hostname or IP)')
  .requiredOption('-p, --server-port <port>', 'Server port')
  .option('-b, --balance <type>', 'Load balance algorithm', 'roundrobin')
  .option('-c, --check-type <type>', 'Health check type', 'Basic')
  .option('--ssl', 'Enable SSL for backend server', false)
  .action(async (options) => {
    try {
      await addBackend({
        name: options.name,
        serverName: options.serverName,
        serverAddress: options.serverAddress,
        serverPort: parseInt(options.serverPort),
        balance: options.balance,
        checkType: options.checkType,
        ssl: options.ssl
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// Delete backend command
program
  .command('haproxy:delete')
  .description('Delete a HAProxy backend')
  .requiredOption('-n, --name <name>', 'Backend name')
  .action(async (options) => {
    try {
      await deleteBackend(options.name);
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// Add frontend route command
program
  .command('haproxy:route-add')
  .description('Add a frontend ACL and action to route to a backend')
  .requiredOption('-f, --frontend <name>', 'Frontend name')
  .requiredOption('-a, --acl <name>', 'ACL name')
  .requiredOption('-H, --hostname <hostname>', 'Hostname to match')
  .requiredOption('-b, --backend <name>', 'Backend name to route to')
  .action(async (options) => {
    try {
      await addFrontendRoute({
        frontendName: options.frontend,
        aclName: options.acl,
        hostname: options.hostname,
        backendName: options.backend
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// Delete frontend route command
program
  .command('haproxy:route-delete')
  .description('Delete a frontend ACL and action')
  .requiredOption('-f, --frontend <name>', 'Frontend name')
  .requiredOption('-a, --acl <name>', 'ACL name')
  .action(async (options) => {
    try {
      await deleteFrontendRoute({
        frontendName: options.frontend,
        aclName: options.acl
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// List frontends
program
  .command('haproxy:frontend-list')
  .description('List HAProxy frontends with bind, mode, and SSL cert')
  .option('-f, --filter <text>', 'Filter by name')
  .action(async (options) => {
    try { await listFrontends({ filter: options.filter }); }
    catch (e) { console.error('Error:', e.message); process.exit(1); }
  });

// Add frontend
program
  .command('haproxy:frontend-add')
  .description('Create a HAProxy frontend')
  .requiredOption('-n, --name <name>', 'Frontend name')
  .requiredOption('-b, --bind <address>', 'Bind address:port (e.g. 0.0.0.0:443)')
  .option('-m, --mode <mode>', 'Mode: http or tcp', 'http')
  .option('-c, --cert <name>', 'SSL certificate name or refid')
  .action(async (options) => {
    try { await addFrontend({ name: options.name, bind: options.bind, mode: options.mode, certName: options.cert }); }
    catch (e) { console.error('Error:', e.message); process.exit(1); }
  });

// Delete frontend
program
  .command('haproxy:frontend-delete')
  .description('Delete a HAProxy frontend')
  .requiredOption('-n, --name <name>', 'Frontend name')
  .action(async (options) => {
    try { await deleteFrontend(options.name); }
    catch (e) { console.error('Error:', e.message); process.exit(1); }
  });

// Assign/swap SSL cert on frontend
program
  .command('haproxy:frontend-cert')
  .description('Assign or swap the SSL certificate on a HAProxy frontend')
  .requiredOption('-n, --name <name>', 'Frontend name')
  .requiredOption('-c, --cert <name>', 'Certificate name or refid')
  .action(async (options) => {
    try { await assignFrontendCert({ name: options.name, certName: options.cert }); }
    catch (e) { console.error('Error:', e.message); process.exit(1); }
  });

// Convert hostname-based backend addresses to static IPs
program
  .command('haproxy:use-ip')
  .description('Convert HAProxy backend server addresses from hostnames to static IPs (dry-run by default)')
  .option('-n, --name <name>', 'Only convert servers in this backend')
  .option('--apply', 'Commit changes to pfSense', false)
  .action(async (options) => {
    try {
      await fixBackendIpAddresses({ apply: options.apply, name: options.name });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// Convert IP-based backend addresses to DNS hostnames
program
  .command('haproxy:use-dns')
  .description('Convert HAProxy backend server addresses from IPs to .bub.lan hostnames (dry-run by default)')
  .option('-n, --name <name>', 'Only convert servers in this backend')
  .option('--apply', 'Commit changes to pfSense', false)
  .action(async (options) => {
    try {
      await fixBackendDnsAddresses({ apply: options.apply, name: options.name });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// Apply pending HAProxy config changes (also regenerates haproxy.conf and restarts the daemon if down)
program
  .command('haproxy:apply')
  .description('Apply pending HAProxy config changes and restart the daemon if needed')
  .action(async () => {
    try {
      const { getPfSenseClient } = require('./lib/pfsense');
      const client = getPfSenseClient();
      const response = await client.post('/api/v2/services/haproxy/apply');
      if (response.data.code === 200) {
        console.log('  \x1b[32m✓\x1b[0m HAProxy applied');
      } else {
        console.error('Unexpected response:', response.data);
        process.exit(1);
      }
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// Full HAProxy service restart (clears server-state file, eliminates stale _0/_1 DOWN entries)
program
  .command('haproxy:restart')
  .description('Restart the HAProxy service (full restart, not just apply/reload)')
  .action(() => {
    restartHaproxy();
  });

// Inspect a named backend (dump raw JSON including all server fields)
program
  .command('haproxy:inspect')
  .description('Print raw JSON for a HAProxy backend (useful for seeing all server fields)')
  .requiredOption('-n, --name <name>', 'Backend name')
  .action(async (options) => {
    try {
      await inspectBackend({ name: options.name });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// Clear resolver setting on backend servers to eliminate server-template _1 DOWN slots
program
  .command('haproxy:disable-resolver')
  .description('Clear DNS resolver setting on backend servers to eliminate _1 DOWN slots (dry-run by default)')
  .option('-n, --name <name>', 'Only process this backend')
  .option('--apply', 'Commit changes to pfSense', false)
  .action(async (options) => {
    try {
      await disableBackendResolver({ apply: options.apply, name: options.name });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// Audit HAProxy backends for hostname risk (catch-all hosts, reload-vulnerable hostnames)
program
  .command('haproxy:audit')
  .description('Audit HAProxy backend server addresses: flags shared hostnames (HIGH RISK) and service hostnames (reload risk)')
  .action(async () => {
    try {
      await auditBackends();
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// Set timeout values on a HAProxy backend
program
  .command('haproxy:set-timeouts')
  .description('Set connection, server, and/or tunnel timeouts on a HAProxy backend')
  .requiredOption('-n, --name <name>', 'Backend name')
  .option('--connect-timeout <ms>', 'Connection timeout in milliseconds')
  .option('--server-timeout <ms>', 'Server timeout in milliseconds')
  .option('--tunnel-timeout <ms>', 'Tunnel timeout in milliseconds (WebSocket; written to advanced_backend)')
  .option('--no-apply', 'Skip apply after patching')
  .action(async (options) => {
    try {
      await setBackendTimeouts({
        name:           options.name,
        connectTimeout: options.connectTimeout !== undefined ? parseInt(options.connectTimeout) : undefined,
        serverTimeout:  options.serverTimeout  !== undefined ? parseInt(options.serverTimeout)  : undefined,
        tunnelTimeout:  options.tunnelTimeout  !== undefined ? parseInt(options.tunnelTimeout)  : undefined,
        apply:          options.apply,
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// ---------------------------------------------------------------------------
// WireGuard / ProtonVPN commands
// ---------------------------------------------------------------------------

program
  .command('wg:status')
  .description('List WireGuard tunnels and peers')
  .action(async () => {
    try {
      await listTunnels();
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('wg:provision <conf-file>')
  .alias('wg:apply')
  .description('Full zero-touch ProtonVPN WireGuard setup from a .conf file (tunnel, peer, interface, gateway, NAT, firewall)')
  .option('-t, --tunnel <descr>',       'Tunnel description',                         'ProtonVPN01')
  .option('-n, --iface-name <name>',    'pfSense interface description',              'PROTONVPN')
  .option('-g, --gateway-name <name>',  'Gateway name (default: <IFACE>_GW)')
  .option('--gw-group <name>',          'Gateway group name for multi-tunnel failover', 'ProtonVPN_GWGrp')
  .option('-p, --listen-port <port>',   'WireGuard listen port on pfSense',           '51821')
  .option('-m, --mtu <bytes>',          'WireGuard MTU',                              '1420')
  .option('--monitor-ip <ip>',          'Gateway monitor IP',                         '1.1.1.1')
  .option('-s, --lan-subnet <cidr>',    'LAN subnet for outbound NAT',                '192.168.7.0/24')
  .option('-k, --kill-switch <host>',   'Host IP/CIDR to route through VPN with kill-switch (repeatable)', (v, a) => { a.push(v); return a; }, [])
  .option('--ks-alias <name>',          'pfSense firewall alias to use as kill-switch source (creates alias if missing)')
  .option('-l, --lan <iface>',          'LAN interface internal name (e.g. lan, opt1)', 'lan')
  .option('--dry-run',                  'Print planned changes without applying')
  .action(async (confFile, options) => {
    try {
      if (!fs.existsSync(confFile)) {
        console.error(`Error: Config file not found: ${confFile}`);
        process.exit(1);
      }
      await applyProtonVPN({
        confFile,
        tunnelDescr:     options.tunnel,
        ifaceName:       options.ifaceName,
        gatewayName:     options.gatewayName,
        gwGroupName:     options.gwGroup,
        listenPort:      parseInt(options.listenPort, 10),
        mtu:             parseInt(options.mtu, 10),
        monitorIP:       options.monitorIp,
        lanSubnet:       options.lanSubnet,
        killSwitchHosts: options.killSwitch,
        killSwitchAlias: options.ksAlias || null,
        lanIface:        options.lan,
        dryRun:          !!options.dryRun,
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('wg:teardown')
  .description('Remove ProtonVPN WireGuard kill-switch rules, gateway, and peer')
  .option('-t, --tunnel <descr>',     'Tunnel description to target', 'ProtonVPN01')
  .option('-n, --iface-name <name>',  'pfSense interface description', 'PROTONVPN')
  .option('-g, --gateway-name <name>','Gateway name (default: <IFACE>_GW)')
  .option('-p, --listen-port <port>', 'WireGuard listen port (used to delete the WAN pass rule)')
  .option('--ks-alias <name>',        'Also delete the named kill-switch alias')
  .action(async (options) => {
    try {
      await teardownProtonVPN({
        tunnelDescr:     options.tunnel,
        ifaceName:       options.ifaceName,
        gatewayName:     options.gatewayName,
        listenPort:      options.listenPort ? parseInt(options.listenPort, 10) : null,
        killSwitchAlias: options.ksAlias || null,
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// ---------------------------------------------------------------------------
// NordVPN commands
// ---------------------------------------------------------------------------

program
  .command('nordvpn:rotate-wg')
  .description('Rotate NordVPN WireGuard peer to the lowest-load server from the API')
  .option('--token <token>',          'NordVPN access token (default: NORDVPN_TOKEN env var)')
  .option('--country-id <id>',        'NordVPN country ID (228 = US)',                 '228')
  .option('-t, --tunnel <descr>',     'WireGuard tunnel description in pfSense',       'NordVPNWG01')
  .option('-g, --gateway-name <gw>',  'pfSense gateway name to check before rotating', 'NORDVPNWG_GW')
  .option('-m, --monitor-ip <ip>',    'Gateway monitor IP (informational only)',        '1.1.1.1')
  .option('--dry-run',                'Print planned change without applying')
  .option('--force',                  'Rotate even if the gateway is currently down (use when server is dead)')
  .action(async (options) => {
    try {
      await rotateNordVPNWG({
        accessToken:  options.token || process.env.NORDVPN_TOKEN,
        countryId:    parseInt(options.countryId, 10),
        tunnelDescr:  options.tunnel,
        gatewayName:  options.gatewayName,
        monitorIP:    options.monitorIp,
        dryRun:       !!options.dryRun,
        force:        !!options.force,
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('nordvpn:creds')
  .description('Fetch NordVPN WireGuard credentials (nordlynx_private_key) from the API')
  .option('--token <token>', 'NordVPN access token (default: NORDVPN_TOKEN env var)')
  .action(async (options) => {
    try {
      await printNordVPNCreds(options.token || process.env.NORDVPN_TOKEN);
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('nordvpn:teardown-wg')
  .description('Remove NordVPN WireGuard kill-switch rules, gateway, NAT, interface, and peer')
  .option('-t, --tunnel <descr>',    'WireGuard tunnel description',    'NordVPNWG01')
  .option('-n, --iface-name <name>', 'pfSense interface description',   'NORDVPNWG')
  .option('-g, --gateway-name <name>','Gateway name (default: <IFACE>_GW)')
  .option('--delete-tunnel',         'Also delete the WireGuard tunnel (not just the peer)')
  .action(async (options) => {
    try {
      await teardownNordVPNWG({
        tunnelDescr:  options.tunnel,
        ifaceName:    options.ifaceName,
        gatewayName:  options.gatewayName,
        deleteTunnel: !!options.deleteTunnel,
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('nordvpn:servers')
  .description('List recommended NordVPN WireGuard servers for a country')
  .option('--country-id <id>', 'NordVPN country ID (228 = US)', '228')
  .option('-n, --limit <n>',   'Number of servers to show',     '10')
  .action(async (options) => {
    try {
      await listNordVPNServers({
        countryId: parseInt(options.countryId, 10),
        limit:     parseInt(options.limit, 10),
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// ---------------------------------------------------------------------------
// Firewall rule commands
// ---------------------------------------------------------------------------

program
  .command('fw-rule:list')
  .description('List pfSense firewall rules')
  .option('-f, --filter <text>',     'Filter by description (case-insensitive substring)')
  .option('-i, --interface <iface>', 'Filter by interface (e.g. lan, wan, opt1)')
  .option('-t, --type <type>',       'Filter by type: pass | block | reject')
  .action(async (options) => {
    try {
      await listRules({ filter: options.filter, iface: options.interface, type: options.type });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('fw-rule:add')
  .description('Add a pfSense firewall rule')
  .requiredOption('-t, --type <type>',           'Rule type: pass | block | reject')
  .requiredOption('-i, --interface <iface>',      'Interface (e.g. lan, wan)')
  .option('-s, --source <src>',                  'Source IP, CIDR, alias, or "any"', 'any')
  .option('--source-port <port>',                'Source port or range')
  .option('-d, --destination <dst>',             'Destination IP, CIDR, alias, or "any"', 'any')
  .option('--dest-port <port>',                  'Destination port or range')
  .option('-p, --protocol <proto>',              'Protocol: tcp | udp | tcp/udp | icmp | any')
  .option('--ip-version <ver>',                  'IP version: inet | inet6 | inet46', 'inet')
  .option('-g, --gateway <name>',                'Gateway or gateway group name (for policy routing)')
  .option('--tag <tag>',                         'Packet tag to set')
  .option('-D, --description <text>',            'Rule description')
  .option('--log',                               'Enable rule logging')
  .option('--disabled',                          'Create rule in disabled state')
  .option('--floating',                          'Create as a floating rule')
  .action(async (options) => {
    try {
      await addRule({
        type:        options.type,
        iface:       options.interface,
        source:      options.source,
        sourcePort:  options.sourcePort,
        destination: options.destination,
        destPort:    options.destPort,
        protocol:    options.protocol,
        ipprotocol:  options.ipVersion,
        gateway:     options.gateway,
        tag:         options.tag,
        description: options.description || '',
        log:         !!options.log,
        disabled:    !!options.disabled,
        floating:    !!options.floating,
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('fw-rule:delete')
  .description('Delete a pfSense firewall rule by id or description')
  .option('-i, --id <id>',             'Rule id (from fw-rule:list)')
  .option('-D, --description <text>',  'Exact rule description (used if --id not given)')
  .action(async (options) => {
    try {
      await deleteRule({ id: options.id, description: options.description });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('fw-rule:update')
  .description('Update fields on an existing pfSense firewall rule')
  .option('-i, --id <id>',             'Rule id (from fw-rule:list)')
  .option('-D, --description <text>',  'Exact rule description to look up (if --id not given)')
  .option('-t, --type <type>',         'New type: pass | block | reject')
  .option('--interface <iface>',       'New interface')
  .option('-s, --source <src>',        'New source')
  .option('-d, --destination <dst>',   'New destination')
  .option('-p, --protocol <proto>',    'New protocol')
  .option('-g, --gateway <name>',      'New gateway')
  .option('--enable',                  'Enable the rule (sets disabled=false)')
  .option('--disable',                 'Disable the rule (sets disabled=true)')
  .option('--descr <text>',            'New description')
  .action(async (options) => {
    try {
      const disabled = options.disable ? true : options.enable ? false : undefined;
      await updateRule({
        id:          options.id,
        description: options.description,
        type:        options.type,
        iface:       options.interface,
        source:      options.source,
        destination: options.destination,
        protocol:    options.protocol,
        gateway:     options.gateway,
        disabled,
        descr:       options.descr,
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// ---------------------------------------------------------------------------
// NAT port forward commands
// ---------------------------------------------------------------------------

program
  .command('nat:list')
  .description('List NAT port forward rules')
  .option('-f, --filter <text>', 'Filter by description (case-insensitive substring)')
  .action(async (options) => {
    try {
      await listPortForwards({ filter: options.filter });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('nat:add')
  .description('Add a NAT port forward rule')
  .requiredOption('--dest-port <port>',              'External port to forward (destination)')
  .requiredOption('--target <ip>',                   'Internal IP to forward traffic to')
  .option('-i, --interface <iface>',                 'WAN interface name', 'wan')
  .option('-p, --protocol <proto>',                  'Protocol: tcp | udp | tcp/udp', 'tcp/udp')
  .option('-s, --source <src>',                      'Source address filter', 'any')
  .option('--local-port <port>',                     'Internal port (defaults to dest-port)')
  .option('-d, --destination <dst>',                 'Destination address', 'wan:ip')
  .option('-D, --description <text>',                'Rule description')
  .option('--add-firewall-rule',                     'Auto-create associated firewall pass rule')
  .option('--disabled',                              'Create rule in disabled state')
  .action(async (options) => {
    try {
      await addPortForward({
        iface:       options.interface,
        protocol:    options.protocol,
        source:      options.source,
        destination: options.destination,
        destPort:    options.destPort,
        target:      options.target,
        localPort:   options.localPort || null,
        description: options.description || '',
        disabled:    !!options.disabled,
        addRule:     !!options.addFirewallRule,
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('nat:delete')
  .description('Delete a NAT port forward rule by id or description')
  .option('-i, --id <id>',            'Rule id (from nat:list)')
  .option('-D, --description <text>', 'Exact rule description (used if --id not given)')
  .action(async (options) => {
    try {
      await deletePortForward({ id: options.id, description: options.description });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// ---------------------------------------------------------------------------
// Firewall alias commands
// ---------------------------------------------------------------------------

program
  .command('fw-alias:list')
  .description('List pfSense firewall aliases')
  .option('-f, --filter <text>', 'Filter by name or description')
  .action(async (options) => {
    try {
      await listAliases({ filter: options.filter });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('fw-alias:create')
  .description('Create or update a pfSense firewall alias')
  .requiredOption('-n, --name <name>',       'Alias name (alphanumeric + underscore)')
  .option('-t, --type <type>',               'Alias type: host | network | port', 'host')
  .option('-D, --description <description>', 'Alias description')
  .option('-H, --host <ip>',                 'Host/IP to include (repeatable)', (v, a) => { a.push(v); return a; }, [])
  .action(async (options) => {
    try {
      await createOrUpdateAlias({
        name:        options.name,
        type:        options.type,
        description: options.description || '',
        hosts:       options.host,
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('fw-alias:add-host')
  .description('Add a host/IP to an existing pfSense firewall alias')
  .requiredOption('-n, --name <name>',   'Alias name')
  .requiredOption('-H, --host <ip>',     'Host or IP to add')
  .option('-d, --detail <comment>',      'Comment for this entry')
  .action(async (options) => {
    try {
      await addAliasHost({ name: options.name, host: options.host, detail: options.detail || '' });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('fw-alias:remove-host')
  .description('Remove a host/IP from a pfSense firewall alias')
  .requiredOption('-n, --name <name>',   'Alias name')
  .requiredOption('-H, --host <ip>',     'Host or IP to remove')
  .action(async (options) => {
    try {
      await removeAliasHost({ name: options.name, host: options.host });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('fw-alias:delete')
  .description('Delete a pfSense firewall alias')
  .requiredOption('-n, --name <name>', 'Alias name')
  .action(async (options) => {
    try {
      await deleteAlias({ name: options.name });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('fw-alias:sync')
  .description('Sync aliases.yml declarative config to pfSense (dry-run by default)')
  .option('-f, --file <path>',  'Path to aliases.yml', 'aliases.yml')
  .option('-n, --name <name>',  'Sync only this alias')
  .option('--apply',            'Push changes to pfSense (default is dry-run)', false)
  .action(async (options) => {
    try {
      await syncAliases({ file: options.file, dryRun: !options.apply, name: options.name });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('fw-alias:export-config')
  .description('Export current pfSense aliases to aliases.yml declarative config')
  .option('-f, --file <path>',   'Output file path (- for stdout)', 'aliases.yml')
  .option('--filter <text>',     'Filter by alias name (substring)')
  .action(async (options) => {
    try {
      await exportAliasConfig({ file: options.file, filter: options.filter });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// ---------------------------------------------------------------------------
// DHCP static mapping commands
// ---------------------------------------------------------------------------

program
  .command('dhcp:list')
  .description('List DHCP static mappings')
  .option('-i, --interface <iface>', 'Filter by interface (e.g. lan, opt1, opt2)')
  .option('-f, --filter <text>',     'Filter by MAC, IP, hostname, or description')
  .action(async (options) => {
    try {
      await listStaticMappings({ iface: options.interface, filter: options.filter });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('dhcp:add')
  .description('Add a DHCP static mapping (MAC → IP)')
  .requiredOption('-i, --interface <iface>', 'Interface (e.g. lan, opt1)')
  .requiredOption('-m, --mac <mac>',         'MAC address')
  .option('-a, --ip <ip>',                   'IP address to assign')
  .option('-H, --hostname <name>',           'Hostname to assign via DHCP')
  .option('-D, --description <text>',        'Description')
  .option('--dns <ip>',                      'DNS server (repeatable)', (v, a) => { a.push(v); return a; }, [])
  .option('-g, --gateway <ip>',              'Override gateway')
  .action(async (options) => {
    try {
      await addStaticMapping({
        iface:       options.interface,
        mac:         options.mac,
        ip:          options.ip,
        hostname:    options.hostname,
        description: options.description,
        dns:         options.dns,
        gateway:     options.gateway,
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('dhcp:update')
  .description('Update an existing DHCP static mapping')
  .requiredOption('-i, --interface <iface>', 'Interface (e.g. lan, opt1)')
  .requiredOption('-m, --mac <mac>',         'MAC address to look up')
  .option('-a, --ip <ip>',                   'New IP address')
  .option('-H, --hostname <name>',           'New hostname')
  .option('-D, --description <text>',        'New description')
  .option('--dns <ip>',                      'New DNS server (repeatable)', (v, a) => { a.push(v); return a; }, [])
  .option('-g, --gateway <ip>',              'New gateway override')
  .action(async (options) => {
    try {
      await updateStaticMapping({
        iface:       options.interface,
        mac:         options.mac,
        ip:          options.ip,
        hostname:    options.hostname,
        description: options.description,
        dns:         options.dns.length ? options.dns : undefined,
        gateway:     options.gateway,
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('dhcp:delete')
  .description('Delete a DHCP static mapping')
  .requiredOption('-i, --interface <iface>', 'Interface (e.g. lan, opt1)')
  .requiredOption('-m, --mac <mac>',         'MAC address')
  .action(async (options) => {
    try {
      await deleteStaticMapping({ iface: options.interface, mac: options.mac });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('dhcp:wol')
  .description('Send Wake-on-LAN magic packet — look up MAC from DHCP static mapping by hostname or IP')
  .option('-H, --hostname <name>',  'Hostname from DHCP static mapping (e.g. tcl43-tv-eth)')
  .option('-a, --ip <ip>',          'IP address from DHCP static mapping')
  .option('-m, --mac <mac>',        'MAC address (skips DHCP lookup)')
  .option('--adb',                  'Wake via ADB (adb keyevent KEYCODE_WAKEUP) instead of WoL magic packet — requires adb in PATH')
  .action(async (options) => {
    try {
      if (!options.hostname && !options.ip && !options.mac)
        throw new Error('Provide --hostname, --ip, or --mac');
      await sendWol({ mac: options.mac, ip: options.ip, hostname: options.hostname, adb: options.adb });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// ---------------------------------------------------------------------------
// Optics command
// ---------------------------------------------------------------------------

program
  .command('optics:show')
  .description('Show SFP+ transceiver diagnostics (DDM) for one or all SFP+ interfaces')
  .option('-i, --interface <iface>', 'Interface name (e.g. igb0, ix0, ixl0); auto-detects SFP+ if omitted')
  .action(async (options) => {
    try {
      await showOptics({ iface: options.interface });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// ---------------------------------------------------------------------------
// Certificate commands
// ---------------------------------------------------------------------------

program
  .command('cert:list')
  .description('List pfSense certificates with expiry information')
  .option('-f, --filter <text>',     'Filter by certificate name')
  .option('-e, --expiring <days>',   'Show only certificates expiring within N days')
  .action(async (options) => {
    try {
      await listCerts({
        filter:      options.filter,
        expiringDays: options.expiring !== undefined ? parseInt(options.expiring, 10) : undefined,
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('cert:import')
  .description('Import a certificate and private key into pfSense')
  .requiredOption('-n, --name <name>', 'Certificate name (description in pfSense)')
  .requiredOption('-c, --cert <file>', 'Path to PEM certificate file')
  .requiredOption('-k, --key <file>',  'Path to PEM private key file')
  .option('-t, --type <type>',         'Certificate type: server | user', 'server')
  .action(async (options) => {
    try {
      await importCert({
        name:     options.name,
        certFile: options.cert,
        keyFile:  options.key,
        type:     options.type,
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('cert:delete')
  .description('Delete a certificate from pfSense')
  .option('-n, --name <name>',   'Certificate name (exact match)')
  .option('-r, --refid <refid>', 'Certificate refid (from cert:list)')
  .action(async (options) => {
    try {
      await deleteCert({ name: options.name, refid: options.refid });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('cert:renew')
  .description('Renew a certificate in pfSense (internally-generated certs only)')
  .option('-n, --name <name>',   'Certificate name (exact match)')
  .option('-r, --refid <refid>', 'Certificate refid (from cert:list)')
  .action(async (options) => {
    try {
      await renewCert({ name: options.name, refid: options.refid });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('cert:check')
  .description('Exit 1 if any certificate expires within N days (for monitoring/alerting)')
  .option('-e, --expiring <days>', 'Threshold in days', '30')
  .action(async (options) => {
    try {
      await checkCerts({ expiringDays: parseInt(options.expiring, 10) });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// ---------------------------------------------------------------------------
// Config history commands
// ---------------------------------------------------------------------------

program
  .command('config:history')
  .description('List pfSense configuration history revisions')
  .option('-n, --limit <n>', 'Show only the N most recent revisions')
  .action(async (options) => {
    try {
      await listConfigHistory({ limit: options.limit ? parseInt(options.limit, 10) : undefined });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('config:history-prune')
  .description('Delete old pfSense config history revisions')
  .option('--older-than <days>', 'Delete revisions older than N days')
  .option('--keep-last <n>',     'Keep only the N most recent revisions, delete the rest')
  .action(async (options) => {
    try {
      await pruneConfigHistory({
        olderThanDays: options.olderThan  ? parseInt(options.olderThan, 10)  : undefined,
        keepLast:      options.keepLast   ? parseInt(options.keepLast, 10)   : undefined,
      });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// ---------------------------------------------------------------------------
// USB backup commands
// ---------------------------------------------------------------------------

program
  .command('backup:status')
  .description('Show USB backup status: device, mount, backup files, and cron entry')
  .option('-d, --usb-dev <dev>', 'USB partition device (default: da0s1)', 'da0s1')
  .action(async (options) => {
    try {
      await backupStatus({ usbDev: options.usbDev });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('backup:now')
  .description('Run a USB backup immediately')
  .option('-d, --usb-dev <dev>',    'USB partition device (default: da0s1)', 'da0s1')
  .option('-k, --keep-last <n>',    'Number of backups to retain (default: 30)', '30')
  .action(async (options) => {
    try {
      await backupNow({ usbDev: options.usbDev, keepLast: options.keepLast });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('backup:install')
  .description('Deploy backup script to USB and install cron job on pfSense')
  .option('-d, --usb-dev <dev>',      'USB partition device (default: da0s1)', 'da0s1')
  .option('-k, --keep-last <n>',      'Number of backups to retain (default: 30)', '30')
  .option('-s, --schedule <cron>',    'Cron schedule (default: "0 * * * *" — hourly)', '0 * * * *')
  .action(async (options) => {
    try {
      await backupInstall({ usbDev: options.usbDev, keepLast: options.keepLast, schedule: options.schedule });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('backup:readme')
  .description('Write/refresh RECOVERY.md and install-api.sh on the USB (USB must already be mounted)')
  .option('-d, --usb-dev <dev>',   'USB partition device (default: da0s1)', 'da0s1')
  .option('-k, --keep-last <n>',   'Retention count to embed in README (default: 30)', '30')
  .option('-s, --schedule <cron>', 'Schedule to embed in README (default: "0 * * * *")', '0 * * * *')
  .action(async (options) => {
    try {
      await writeUsbRecovery({ usbDev: options.usbDev, keepLast: options.keepLast, schedule: options.schedule });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('backup:cache-pkgs')
  .description('Download RESTAPI pkg and rsync to USB pkgs/ for offline recovery')
  .option('-d, --usb-dev <dev>', 'USB partition device (default: da0s1)', 'da0s1')
  .action(async (options) => {
    try {
      await backupCachePkgs({ usbDev: options.usbDev });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// ---------------------------------------------------------------------------
// Package update check
// ---------------------------------------------------------------------------

program
  .command('pkgcheck:install')
  .description('Deploy pkg_check.php to /root and install cron job on pfSense')
  .option('-s, --schedule <cron>', 'Cron schedule (default: "30 7 * * *" — daily at 07:30)', '30 7 * * *')
  .action(async (options) => {
    try {
      await pkgcheckInstall({ schedule: options.schedule });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// ---------------------------------------------------------------------------
// Service Watchdog commands
// ---------------------------------------------------------------------------

program
  .command('watchdog:list')
  .description('List services monitored by Service Watchdog')
  .action(async () => {
    try {
      await listWatchdog();
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('watchdog:add')
  .description('Add a service to Service Watchdog')
  .requiredOption('-n, --name <name>',        'Service name (e.g. avahi_daemon, unbound, haproxy)')
  .option('-d, --description <description>',  'Human-readable description')
  .action(async (options) => {
    try {
      await addWatchdog({ name: options.name, description: options.description });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('watchdog:remove')
  .description('Remove a service from Service Watchdog')
  .requiredOption('-n, --name <name>', 'Service name to remove')
  .action(async (options) => {
    try {
      await removeWatchdog({ name: options.name });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// ---------------------------------------------------------------------------
// Avahi commands
// ---------------------------------------------------------------------------

program
  .command('avahi:show')
  .description('Show current Avahi daemon config (interfaces, reflector, IPv6)')
  .action(async () => {
    try {
      await showAvahi();
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('avahi:configure')
  .description('Apply Avahi config: IPv4-only mode (disables link-local AAAA reflection that breaks cross-VLAN Nest Hub connectivity)')
  .option('--ipv6', 'Enable IPv6 in Avahi (default: disabled)')
  .option('--publish-aaaa', 'Publish AAAA records on IPv4 interfaces (default: disabled)')
  .action(async (options) => {
    try {
      await configureAvahi({ ipv6: !!options.ipv6, publishAaaa: !!options.publishAaaa });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

// ---------------------------------------------------------------------------
// Bulk import command
// ---------------------------------------------------------------------------

program
  .command('bulk:import <file>')
  .description('Bulk import services, DNS entries, or HAProxy backends from a JSON or CSV file')
  .option('--dry-run', 'Preview what would be created without applying any changes')
  .action(async (file, options) => {
    try {
      await bulkImport({ file, dryRun: !!options.dryRun });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('bulk:export')
  .description('Export current DNS entries and HAProxy backends to JSON (bulk:import compatible)')
  .option('-o, --output <file>', 'Write output to file instead of stdout')
  .action(async (options) => {
    try {
      await bulkExport({ output: options.output });
    } catch (error) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program.parse();

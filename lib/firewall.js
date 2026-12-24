const { getPfSenseClient } = require('./pfsense');
const yaml = require('js-yaml');
const fs   = require('fs');
const path = require('path');

const c = {
  reset:  '\x1b[0m',
  bold:   '\x1b[1m',
  green:  '\x1b[32m',
  red:    '\x1b[31m',
  cyan:   '\x1b[36m',
  blue:   '\x1b[34m',
  yellow: '\x1b[33m',
  gray:   '\x1b[90m',
};

async function listAliases({ filter } = {}) {
  const client = getPfSenseClient();
  const resp = await client.get('/api/v2/firewall/aliases', { params: { limit: 0 } });
  let aliases = resp.data.data || [];

  if (filter) {
    const f = filter.toLowerCase();
    aliases = aliases.filter(a =>
      a.name.toLowerCase().includes(f) || (a.descr || '').toLowerCase().includes(f)
    );
  }

  if (aliases.length === 0) {
    console.log(filter ? `No aliases matching "${filter}".` : 'No firewall aliases configured.');
    return;
  }

  console.log(`\n${c.bold}Firewall Aliases:${c.reset}`);
  console.log(c.gray + '─'.repeat(70) + c.reset);
  for (const a of aliases) {
    const addrs   = a.address || [];
    const details = a.detail  || [];
    console.log(`\n  ${c.bold}${c.cyan}${a.name}${c.reset}  ${c.gray}(${a.type})${c.reset}  ${a.descr || ''}`);
    if (addrs.length === 0) {
      console.log(`    ${c.gray}(empty)${c.reset}`);
    } else {
      addrs.forEach((addr, i) => {
        const note = details[i] ? `  ${c.gray}# ${details[i]}${c.reset}` : '';
        console.log(`    ${addr}${note}`);
      });
    }
  }
  console.log('');
}

async function createOrUpdateAlias({ name, type = 'host', description = '', hosts = [], details = [] }) {
  const client = getPfSenseClient();

  const resp     = await client.get('/api/v2/firewall/aliases', { params: { limit: 0 } });
  const existing = (resp.data.data || []).find(a => a.name === name);

  const normalised = hosts.map(h => type === 'host' ? h.split('/')[0] : h);
  const payload = {
    name,
    type,
    descr:   description,
    address: normalised,
    detail:  details.length ? details : normalised.map(() => ''),
  };

  if (existing) {
    await client.patch('/api/v2/firewall/alias', { id: existing.id, ...payload });
    console.log(`  ${c.green}✓${c.reset} Updated alias ${c.cyan}${name}${c.reset} (${normalised.length} host(s))`);
  } else {
    await client.post('/api/v2/firewall/alias', payload);
    console.log(`  ${c.green}✓${c.reset} Created alias ${c.cyan}${name}${c.reset} (${normalised.length} host(s))`);
  }

  await client.post('/api/v2/firewall/apply');
  console.log(`  ${c.gray}✓ Firewall applied${c.reset}`);
}

async function addAliasHost({ name, host, detail = '' }) {
  const client = getPfSenseClient();

  const resp  = await client.get('/api/v2/firewall/aliases', { params: { limit: 0 } });
  const alias = (resp.data.data || []).find(a => a.name === name);
  if (!alias) throw new Error(`Alias not found: ${name}`);

  const ip      = host.split('/')[0]; // normalise — strip CIDR for host aliases
  const addrs   = alias.address || [];
  const details = alias.detail  || [];

  if (addrs.includes(ip)) {
    console.log(`  ${c.blue}ℹ${c.reset} ${ip} already in ${name}`);
    return;
  }

  addrs.push(ip);
  details.push(detail);

  await client.patch('/api/v2/firewall/alias', { id: alias.id, address: addrs, detail: details });
  await client.post('/api/v2/firewall/apply');

  console.log(`  ${c.green}✓${c.reset} Added ${c.cyan}${ip}${c.reset} to alias ${c.cyan}${name}${c.reset}`);
  console.log(`  ${c.gray}✓ Firewall applied${c.reset}`);
}

async function removeAliasHost({ name, host }) {
  const client = getPfSenseClient();

  const resp  = await client.get('/api/v2/firewall/aliases', { params: { limit: 0 } });
  const alias = (resp.data.data || []).find(a => a.name === name);
  if (!alias) throw new Error(`Alias not found: ${name}`);

  const ip      = host.split('/')[0];
  const addrs   = alias.address || [];
  const details = alias.detail  || [];

  const idx = addrs.indexOf(ip);
  if (idx === -1) {
    console.log(`  ${c.blue}ℹ${c.reset} ${ip} not found in alias ${name}`);
    return;
  }

  addrs.splice(idx, 1);
  details.splice(idx, 1);

  await client.patch('/api/v2/firewall/alias', { id: alias.id, address: addrs, detail: details });
  await client.post('/api/v2/firewall/apply');

  console.log(`  ${c.green}✓${c.reset} Removed ${c.cyan}${ip}${c.reset} from alias ${c.cyan}${name}${c.reset}`);
  console.log(`  ${c.gray}✓ Firewall applied${c.reset}`);
}

async function deleteAlias({ name }) {
  const client = getPfSenseClient();

  const resp  = await client.get('/api/v2/firewall/aliases', { params: { limit: 0 } });
  const alias = (resp.data.data || []).find(a => a.name === name);

  if (!alias) {
    console.log(`  ${c.blue}ℹ${c.reset} Alias ${name} not found — skipped`);
    return;
  }

  await client.delete('/api/v2/firewall/alias', { data: { id: alias.id } });
  await client.post('/api/v2/firewall/apply');

  console.log(`  ${c.green}✓${c.reset} Deleted alias ${c.cyan}${name}${c.reset}`);
  console.log(`  ${c.gray}✓ Firewall applied${c.reset}`);
}

// ---------------------------------------------------------------------------
// Firewall rule management
// ---------------------------------------------------------------------------

async function listRules({ filter, iface, type } = {}) {
  const client = getPfSenseClient();
  const resp = await client.get('/api/v2/firewall/rules', { params: { limit: 0 } });
  let rules = resp.data.data || [];

  if (filter) {
    const f = filter.toLowerCase();
    rules = rules.filter(r => (r.descr || '').toLowerCase().includes(f));
  }
  if (iface) {
    rules = rules.filter(r => {
      const ifaces = Array.isArray(r.interface) ? r.interface : [r.interface];
      return ifaces.includes(iface);
    });
  }
  if (type) rules = rules.filter(r => r.type === type);

  if (rules.length === 0) {
    console.log('No firewall rules found matching criteria.');
    return;
  }

  console.log(`\n${c.bold}Firewall Rules (${rules.length}):${c.reset}`);
  console.log(c.gray + '─'.repeat(100) + c.reset);

  for (const r of rules) {
    const rtype     = r.type || '?';
    const typeColor = rtype === 'pass' ? c.green : rtype === 'block' ? c.red : c.yellow;
    const ifaces    = (Array.isArray(r.interface) ? r.interface : [r.interface]).join(',');
    const src       = r.source       || 'any';
    const dst       = r.destination  || 'any';
    const proto     = r.protocol     || '*';
    const gw        = r.gateway      || '-';
    const disabled  = r.disabled ? ` ${c.gray}[disabled]${c.reset}` : '';
    const floating  = r.floating ? ` ${c.yellow}[float]${c.reset}` : '';

    console.log(
      `\n  ${c.bold}${String(r.id).padEnd(4)}${c.reset}` +
      ` ${typeColor}${rtype.toUpperCase().padEnd(6)}${c.reset}` +
      ` ${c.cyan}${ifaces.padEnd(8)}${c.reset}` +
      `${disabled}${floating}`
    );
    console.log(`       src: ${c.cyan}${src}${r.source_port ? ':' + r.source_port : ''}${c.reset}  →  dst: ${c.cyan}${dst}${r.destination_port ? ':' + r.destination_port : ''}${c.reset}  proto: ${proto}`);
    if (r.gateway) console.log(`       gateway: ${c.yellow}${gw}${c.reset}`);
    if (r.tag)     console.log(`       tag: ${r.tag}`);
    if (r.descr)   console.log(`       ${c.gray}${r.descr}${c.reset}`);
  }
  console.log('');
}

async function addRule({
  type,
  iface,
  source      = 'any',
  sourcePort  = null,
  destination = 'any',
  destPort    = null,
  protocol    = null,
  ipprotocol  = 'inet',
  gateway     = null,
  tag         = null,
  description = '',
  log         = false,
  disabled    = false,
  floating    = false,
}) {
  const client = getPfSenseClient();

  const payload = {
    type,
    interface:        [iface],
    ipprotocol,
    protocol:         protocol || null,
    source,
    source_port:      sourcePort || null,
    destination,
    destination_port: destPort || null,
    descr:            description,
    disabled:         !!disabled,
    log:              !!log,
    floating:         !!floating,
    gateway:          gateway || null,
    tag:              tag || null,
  };

  const resp = await client.post('/api/v2/firewall/rule', payload);
  await client.post('/api/v2/firewall/apply');

  const id = resp.data.data?.id;
  const typeColor = type === 'pass' ? c.green : c.red;
  console.log(`  ${c.green}✓${c.reset} Created ${typeColor}${type.toUpperCase()}${c.reset} rule${description ? ': ' + description : ''}${id !== null && id !== undefined ? c.gray + ' (id=' + id + ')' + c.reset : ''}`);
  console.log(`  ${c.gray}✓ Firewall applied${c.reset}`);
}

async function deleteRule({ id, description }) {
  const client = getPfSenseClient();

  let ruleId = (id !== null && id !== undefined) ? Number(id) : null;
  if (ruleId !== null && !Number.isFinite(ruleId)) throw new Error(`--id must be a numeric rule id, got: ${id}`);

  if (ruleId === null) {
    if (!description) throw new Error('Either --id or --description is required');
    const resp  = await client.get('/api/v2/firewall/rules', { params: { limit: 0 } });
    const rules = (resp.data.data || []).filter(r => r.descr === description);
    if (rules.length === 0) throw new Error(`No rule found with description: ${description}`);
    if (rules.length > 1)  throw new Error(`Multiple rules match "${description}" — use --id instead`);
    ruleId = rules[0].id;
  }

  await client.delete('/api/v2/firewall/rule', { data: { id: ruleId } });
  await client.post('/api/v2/firewall/apply');

  console.log(`  ${c.green}✓${c.reset} Deleted rule id=${ruleId}`);
  console.log(`  ${c.gray}✓ Firewall applied${c.reset}`);
}

async function updateRule({ id, description, ...fields }) {
  const client = getPfSenseClient();

  let ruleId = (id !== null && id !== undefined) ? Number(id) : null;
  if (ruleId !== null && !Number.isFinite(ruleId)) throw new Error(`--id must be a numeric rule id, got: ${id}`);
  let existing;

  if (ruleId === null) {
    if (!description) throw new Error('Either --id or --description is required');
    const resp  = await client.get('/api/v2/firewall/rules', { params: { limit: 0 } });
    const rules = (resp.data.data || []).filter(r => r.descr === description);
    if (rules.length === 0) throw new Error(`No rule found with description: ${description}`);
    if (rules.length > 1)  throw new Error(`Multiple rules match "${description}" — use --id instead`);
    existing = rules[0];
    ruleId   = existing.id;
  }

  // Only send fields explicitly provided (non-null)
  const patch = { id: ruleId };
  const map = {
    type:        'type',
    iface:       'interface',
    source:      'source',
    sourcePort:  'source_port',
    destination: 'destination',
    destPort:    'destination_port',
    protocol:    'protocol',
    ipprotocol:  'ipprotocol',
    gateway:     'gateway',
    tag:         'tag',
    descr:       'descr',
    log:         'log',
    disabled:    'disabled',
    floating:    'floating',
  };

  for (const [jsKey, apiKey] of Object.entries(map)) {
    if (fields[jsKey] !== undefined && fields[jsKey] !== null) {
      patch[apiKey] = jsKey === 'iface' ? [fields[jsKey]] : fields[jsKey];
    }
  }

  await client.patch('/api/v2/firewall/rule', patch);
  await client.post('/api/v2/firewall/apply');

  console.log(`  ${c.green}✓${c.reset} Updated rule id=${ruleId}`);
  console.log(`  ${c.gray}✓ Firewall applied${c.reset}`);
}

// ---------------------------------------------------------------------------
// NAT port forward management
// ---------------------------------------------------------------------------

async function listPortForwards({ filter } = {}) {
  const client = getPfSenseClient();
  const resp = await client.get('/api/v2/firewall/nat/port_forwards', { params: { limit: 0 } });
  let rules = resp.data.data || [];

  if (filter) {
    const f = filter.toLowerCase();
    rules = rules.filter(r => (r.descr || '').toLowerCase().includes(f));
  }

  if (rules.length === 0) {
    console.log(filter ? `No port forwards matching "${filter}".` : 'No NAT port forward rules configured.');
    return;
  }

  console.log(`\n${c.bold}NAT Port Forwards (${rules.length}):${c.reset}`);
  console.log(c.gray + '─'.repeat(90) + c.reset);

  for (const r of rules) {
    const disabled = r.disabled ? ` ${c.gray}[disabled]${c.reset}` : '';
    const proto    = r.protocol || '*';
    const dst      = r.destination_port ? `${r.destination}:${r.destination_port}` : r.destination;
    const tgt      = r.local_port && r.local_port !== r.destination_port
      ? `${r.target}:${r.local_port}`
      : `${r.target}:${r.destination_port}`;

    console.log(
      `\n  ${c.bold}${String(r.id).padEnd(4)}${c.reset}` +
      ` ${c.cyan}${String(r.interface ?? '').padEnd(6)}${c.reset}` +
      ` ${c.gray}${proto.padEnd(8)}${c.reset}` +
      `${disabled}`
    );
    console.log(`       ${c.cyan}${dst}${c.reset}  →  ${c.green}${tgt}${c.reset}`);
    if (r.descr) console.log(`       ${c.gray}${r.descr}${c.reset}`);
  }
  console.log('');
}

async function addPortForward({
  iface       = 'wan',
  protocol    = 'tcp/udp',
  source      = 'any',
  sourcePort  = null,
  destination = 'wan:ip',
  destPort,
  target,
  localPort   = null,
  description = '',
  disabled    = false,
  addRule     = false,
}) {
  const client = getPfSenseClient();

  const payload = {
    interface:        iface,
    ipprotocol:       'inet',
    protocol,
    source,
    source_port:      sourcePort || null,
    destination,
    destination_port: String(destPort),
    target,
    local_port:       String(localPort || destPort),
    disabled:         !!disabled,
    nordr:            false,
    nosync:           false,
    descr:            description,
    natreflection:    null,
    associated_rule_id: addRule ? 'pass' : '',
  };

  const resp = await client.post('/api/v2/firewall/nat/port_forward', payload);
  await client.post('/api/v2/firewall/apply');

  const id = resp.data.data?.id;
  const lp = localPort || destPort;
  console.log(`  ${c.green}✓${c.reset} Created port forward: ${c.cyan}${destination}:${destPort}${c.reset}  →  ${c.green}${target}:${lp}${c.reset}${id !== null && id !== undefined ? c.gray + ' (id=' + id + ')' + c.reset : ''}`);
  if (addRule) console.log(`  ${c.gray}✓ Associated firewall pass rule created${c.reset}`);
  console.log(`  ${c.gray}✓ Firewall applied${c.reset}`);
}

async function deletePortForward({ id, description }) {
  const client = getPfSenseClient();

  let ruleId = (id !== null && id !== undefined) ? Number(id) : null;
  if (ruleId !== null && !Number.isFinite(ruleId)) throw new Error(`--id must be a numeric port forward id, got: ${id}`);

  if (ruleId === null) {
    if (!description) throw new Error('Either --id or --description is required');
    const resp  = await client.get('/api/v2/firewall/nat/port_forwards', { params: { limit: 0 } });
    const rules = (resp.data.data || []).filter(r => r.descr === description);
    if (rules.length === 0) throw new Error(`No port forward found with description: ${description}`);
    if (rules.length > 1)  throw new Error(`Multiple port forwards match "${description}" — use --id instead`);
    ruleId = rules[0].id;
  }

  await client.delete('/api/v2/firewall/nat/port_forward', { data: { id: ruleId } });
  await client.post('/api/v2/firewall/apply');

  console.log(`  ${c.green}✓${c.reset} Deleted port forward id=${ruleId}`);
  console.log(`  ${c.gray}✓ Firewall applied${c.reset}`);
}

// ---------------------------------------------------------------------------
// Declarative alias sync (aliases.yml ↔ pfSense)
// ---------------------------------------------------------------------------

async function syncAliases({ file = 'aliases.yml', dryRun = true, name: filterName = null } = {}) {
  const filePath = path.resolve(file);
  if (!fs.existsSync(filePath)) {
    console.error(`  ${c.red}✗${c.reset} Config file not found: ${filePath}`);
    console.error(`  Run: pfsense fw-alias:export-config --file ${file}`);
    process.exit(1);
  }

  const config = yaml.load(fs.readFileSync(filePath, 'utf8')) || {};
  const client = getPfSenseClient();
  const resp   = await client.get('/api/v2/firewall/aliases', { params: { limit: 0 } });
  const live   = new Map((resp.data.data || []).map(a => [a.name, a]));

  const names = filterName ? [filterName] : Object.keys(config);
  let changed = 0;

  console.log(`\n${c.bold}Alias Sync${c.reset}  ${c.gray}${dryRun ? '(dry-run)' : '(apply)'}${c.reset}  ${filePath}`);
  console.log(c.gray + '─'.repeat(70) + c.reset);

  for (const name of names) {
    if (!config[name]) {
      console.log(`  ${c.yellow}?${c.reset} ${c.cyan}${name}${c.reset}  not in config file — skipped`);
      continue;
    }

    const def     = config[name];
    const entries = def.entries || [];
    const wantIPs = entries.map(e => String(e.ip));
    const wantDet = entries.map(e => e.detail || '');
    const existing = live.get(name);
    const haveIPs  = existing ? (existing.address || []) : [];
    const haveDet  = existing ? (existing.detail  || []) : [];

    // Compare — order matters for pfSense display, so compare sorted sets for drift detection
    const added   = wantIPs.filter(ip => !haveIPs.includes(ip));
    const removed = haveIPs.filter(ip => !wantIPs.includes(ip));
    const detChanged = wantIPs.length === haveIPs.length &&
      wantIPs.every((ip, i) => haveIPs[i] === ip) &&
      wantDet.some((d, i) => d !== (haveDet[i] || ''));
    const wantDescr = def.description || '';
    const haveDescr = existing ? (existing.descr || '') : '';
    const descrChanged = wantDescr !== haveDescr;

    if (added.length === 0 && removed.length === 0 && !detChanged && !descrChanged) {
      console.log(`  ${c.green}✓${c.reset} ${c.cyan}${name}${c.reset}  in sync (${wantIPs.length} entries)`);
      continue;
    }

    changed++;
    console.log(`\n  ${c.bold}${c.cyan}${name}${c.reset}  ${c.gray}(${existing ? 'update' : 'create'})${c.reset}`);
    if (descrChanged) console.log(`    ${c.yellow}~ descr: ${JSON.stringify(haveDescr)} → ${JSON.stringify(wantDescr)}${c.reset}`);
    for (const ip of added)   console.log(`    ${c.green}+ ${ip}${c.reset}`);
    for (const ip of removed) console.log(`    ${c.red}- ${ip}${c.reset}`);
    if (detChanged && added.length === 0 && removed.length === 0 && !descrChanged)
      console.log(`    ${c.yellow}~ entry details changed${c.reset}`);

    if (!dryRun) {
      const payload = {
        name,
        type:   def.type || 'host',
        descr:  def.description || '',
        address: wantIPs,
        detail:  wantDet,
      };
      if (existing) {
        await client.patch('/api/v2/firewall/alias', { id: existing.id, ...payload });
      } else {
        await client.post('/api/v2/firewall/alias', payload);
      }
    }
  }

  if (!dryRun && changed > 0) {
    await client.post('/api/v2/firewall/apply');
    console.log(`\n  ${c.gray}✓ Firewall applied${c.reset}`);
  }

  console.log(`\n  ${changed} alias(es) ${dryRun ? 'would change' : 'updated'}\n`);
  if (dryRun && changed > 0) console.log(`  ${c.gray}Run with --apply to push changes${c.reset}\n`);
}

async function exportAliasConfig({ file = 'aliases.yml', filter = null } = {}) {
  const client = getPfSenseClient();
  const resp   = await client.get('/api/v2/firewall/aliases', { params: { limit: 0 } });
  let aliases  = resp.data.data || [];

  if (filter) {
    const f = filter.toLowerCase();
    aliases = aliases.filter(a => a.name.toLowerCase().includes(f));
  }

  const config = {};
  for (const a of aliases) {
    const addrs   = a.address || [];
    const details = a.detail  || [];
    config[a.name] = {
      description: a.descr || '',
      type:        a.type  || 'host',
      entries:     addrs.map((ip, i) => {
        const entry = { ip };
        if (details[i]) entry.detail = details[i];
        return entry;
      }),
    };
  }

  const header = [
    '# pfSense firewall alias source of truth.',
    '# Edit here, then run: pfsense fw-alias:sync [--apply]',
    '# IMPORTANT: Static IPs only. Hostnames cause filterdns wipeout risk.',
    '#   Add FQDN in the detail field for reference.',
    '',
  ].join('\n');

  const out = header + yaml.dump(config, { lineWidth: 120, quotingType: '"' });

  if (file === '-') {
    process.stdout.write(out);
  } else {
    const filePath = path.resolve(file);
    fs.writeFileSync(filePath, out, 'utf8');
    console.log(`  ${c.green}✓${c.reset} Wrote ${aliases.length} aliases to ${filePath}`);
  }
}

module.exports = {
  listAliases,
  createOrUpdateAlias,
  addAliasHost,
  removeAliasHost,
  deleteAlias,
  syncAliases,
  exportAliasConfig,
  listRules,
  addRule,
  deleteRule,
  updateRule,
  listPortForwards,
  addPortForward,
  deletePortForward,
};

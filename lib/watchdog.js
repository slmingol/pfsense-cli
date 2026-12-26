const { getPfSenseClient } = require('./pfsense');

const c = {
  reset:  '\x1b[0m',
  bold:   '\x1b[1m',
  green:  '\x1b[32m',
  red:    '\x1b[31m',
  cyan:   '\x1b[36m',
  yellow: '\x1b[33m',
  gray:   '\x1b[90m',
};

async function runPhp(client, code) {
  const php = `<?php\n${code}`;
  const b64 = Buffer.from(php).toString('base64');
  const tmp = '/tmp/_pfsense_cli_wd.php';
  const resp = await client.post('/api/v2/diagnostics/command_prompt', {
    command: `echo ${b64} | b64decode -r > ${tmp} && php ${tmp} 2>&1`,
  });
  const data = resp.data?.data || resp.data;
  return (data?.output || '').trim();
}

// ---------------------------------------------------------------------------
// List watchdog entries
// ---------------------------------------------------------------------------

async function listWatchdog() {
  const client = getPfSenseClient();
  const out = await runPhp(client, `
    require_once("globals.inc");
    require_once("config.inc");
    global $config;
    $items = $config["servicewatchdog"]["item"] ?? [];
    echo json_encode(array_values($items));
  `);

  let items;
  try { items = JSON.parse(out); } catch (err) { throw new Error(`Unexpected output: ${out}`, { cause: err }); }

  if (!items.length) {
    console.log(`  ${c.gray}No services watched.${c.reset}`);
    return;
  }

  console.log(`\n${c.bold}Service Watchdog (${items.length}):${c.reset}\n`);
  for (const item of items) {
    const name  = item.name        || '?';
    const descr = item.description || '';
    const extra = item.mode ? ` [${item.mode}]` : '';
    console.log(`  ${c.cyan}${name}${c.reset}${extra}  ${c.gray}${descr}${c.reset}`);
  }
  console.log();
}

// ---------------------------------------------------------------------------
// Add watchdog entry
// ---------------------------------------------------------------------------

async function addWatchdog({ name, description }) {
  if (!name) throw new Error('--name is required');
  const client  = getPfSenseClient();
  const descr   = description || name;
  const out = await runPhp(client, `
    require_once("globals.inc");
    require_once("config.inc");
    require_once("util.inc");
    global $config;
    if (!isset($config["servicewatchdog"]["item"])) $config["servicewatchdog"]["item"] = [];
    $existing = array_column($config["servicewatchdog"]["item"], "name");
    if (in_array(${JSON.stringify(name)}, $existing)) { echo "exists"; exit; }
    $config["servicewatchdog"]["item"][] = ["name" => ${JSON.stringify(name)}, "description" => ${JSON.stringify(descr)}];
    write_config("Service Watchdog: added ${name}");
    echo "added";
  `);

  if (out === 'exists') {
    console.log(`  ${c.yellow}!${c.reset}  ${c.cyan}${name}${c.reset} already watched`);
  } else {
    console.log(`  ${c.green}✓${c.reset}  Added ${c.cyan}${name}${c.reset} to watchdog`);
  }
}

// ---------------------------------------------------------------------------
// Remove watchdog entry
// ---------------------------------------------------------------------------

async function removeWatchdog({ name }) {
  if (!name) throw new Error('--name is required');
  const client = getPfSenseClient();
  const out = await runPhp(client, `
    require_once("globals.inc");
    require_once("config.inc");
    require_once("util.inc");
    global $config;
    $items = $config["servicewatchdog"]["item"] ?? [];
    $filtered = array_values(array_filter($items, fn($i) => $i["name"] !== ${JSON.stringify(name)}));
    if (count($filtered) === count($items)) { echo "notfound"; exit; }
    $config["servicewatchdog"]["item"] = $filtered;
    write_config("Service Watchdog: removed ${name}");
    echo "removed";
  `);

  if (out === 'notfound') {
    console.log(`  ${c.yellow}!${c.reset}  ${c.cyan}${name}${c.reset} not in watchdog`);
  } else {
    console.log(`  ${c.green}✓${c.reset}  Removed ${c.cyan}${name}${c.reset} from watchdog`);
  }
}

module.exports = { listWatchdog, addWatchdog, removeWatchdog };

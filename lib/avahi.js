const { getPfSenseClient } = require('./pfsense');

const CONF = '/usr/local/etc/avahi/avahi-daemon.conf';

async function runCmd(client, command) {
  const resp = await client.post('/api/v2/diagnostics/command_prompt', { command });
  const data = resp.data?.data || resp.data;
  return (data?.output || '').trim();
}

async function configureAvahi({ ipv6 = false, publishAaaa = false } = {}) {
  const client = await getPfSenseClient();

  const ipv6Val = ipv6 ? 'yes' : 'no';
  const aaaaVal = publishAaaa ? 'yes' : 'no';

  // Apply settings
  await runCmd(client,
    `sed -i "" "s/use-ipv6=.*/use-ipv6=${ipv6Val}/; s/publish-aaaa-on-ipv4=.*/publish-aaaa-on-ipv4=${aaaaVal}/" ${CONF}`
  );

  // Verify
  const verify = await runCmd(client, `grep -E "use-ipv6|publish-aaaa-on-ipv4" ${CONF}`);

  // Restart
  const restart = await runCmd(client, 'service avahi-daemon onerestart 2>&1');

  console.log('Avahi config applied:');
  console.log(verify);
  console.log(restart.includes('Starting') ? 'avahi-daemon restarted OK' : restart);
}

async function showAvahi() {
  const client = await getPfSenseClient();
  const out = await runCmd(client, `grep -E "use-ipv6|publish-aaaa-on-ipv4|allow-interfaces|enable-reflector" ${CONF}`);
  console.log(out || '(no output)');
}

module.exports = { configureAvahi, showAvahi };

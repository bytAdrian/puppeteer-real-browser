const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const root = path.resolve(__dirname, '..');

for (const file of ['.github/workflows/ci.yml', 'Dockerfile']) {
    const content = readFileSync(path.join(root, file), 'utf8');
    const commands = [...content.matchAll(/node -e "([^"\n]+)"/g)]
        .map(match => match[1].replace(/\\\\/g, '\\'));
    const declaration = commands.find(command => command.includes("fs.readFileSync('.npmrc'"));
    const policy = commands.find(command => command.includes('npm config get min-release-age'));
    const run = (command, env = process.env) => execFileSync(process.execPath, ['-e', command], {
        cwd: root,
        env,
        stdio: 'pipe'
    });

    test(`${file} accepts the declared seven-day release-age policy`, () => {
        assert.ok(declaration);
        assert.ok(policy);
        run(declaration);
        run(policy);
    });

    test(`${file} rejects overridden release-age policies`, () => {
        assert.ok(policy);
        for (const age of ['0', '30']) {
            assert.throws(() => run(policy, { ...process.env, npm_config_min_release_age: age }));
        }
    });
}

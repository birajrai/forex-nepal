const fs = require('fs');
const fetch = global.fetch || require('node-fetch');

(async () => {
    try {
        const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
        if (!pkg.version) throw new Error('package.json has no version');
        const version = pkg.version;
        const tag = `v${version}`;
        const owner = 'birajrai';
        const repo = 'forex-nepal';

        console.log(`Checking release for tag ${tag} on ${owner}/${repo}`);

        const apiUrl = `https://api.github.com/repos/${owner}/${repo}/releases/tags/${tag}`;

        const res = await fetch(apiUrl, { headers: { 'User-Agent': 'forex-nepal-test' } });

        if (res.status === 200) {
            const data = await res.json();
            console.log(`Release ${tag} already exists:`, data.html_url || data.url);
            process.exit(0);
        } else if (res.status === 404) {
            console.log(`Release ${tag} not found.`);
            const token = process.env.GITHUB_TOKEN;
            if (!token) {
                console.log('\nTo create the release automatically, set GITHUB_TOKEN env var and re-run this script.');
                process.exit(0);
            }

            console.log('GITHUB_TOKEN found — creating release...');
            const createUrl = `https://api.github.com/repos/${owner}/${repo}/releases`;
            const body = {
                tag_name: tag,
                name: tag,
                body: `Release ${tag}`,
                draft: false,
                prerelease: false,
            };

            const createRes = await fetch(createUrl, {
                method: 'POST',
                headers: {
                    'User-Agent': 'forex-nepal-test',
                    Authorization: `token ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(body),
            });

            if (createRes.status === 201) {
                const created = await createRes.json();
                console.log('Release created:', created.html_url);
                process.exit(0);
            } else {
                const text = await createRes.text();
                console.error('Failed to create release:', createRes.status, text);
                process.exit(1);
            }
        } else {
            const text = await res.text();
            console.error('Unexpected response:', res.status, text);
            process.exit(2);
        }
    } catch (err) {
        console.error('Error:', err.message || err);
        process.exit(3);
    }
})();

const http = require('http');

const request = (path, method, body, token = null) => {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 5000,
            path: `/api${path}`,
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }
        
        if (body) {
            options.headers['Content-Length'] = Buffer.byteLength(JSON.stringify(body));
        }

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve({ status: res.statusCode, data: JSON.parse(data || '{}') }));
        });

        req.on('error', reject);
        if (body) req.write(JSON.stringify(body));
        req.end();
    });
};

async function runTests() {
    console.log('--- Starting API Tests ---');
    try {
        console.log('1. Registering Alice...');
        const regAlice = await request('/auth/register', 'POST', { name: 'Alice', email: 'alice.test@example.com', password: 'password123' });
        console.log('Alice Registration:', regAlice.data);
        
        console.log('2. Registering Bob...');
        const regBob = await request('/auth/register', 'POST', { name: 'Bob', email: 'bob.test@example.com', password: 'password123' });
        console.log('Bob Registration:', regBob.data);

        console.log('3. Logging in as Alice (With Keystroke Data)...');
        const keystrokes = [
            { event: 'down', timestamp: Date.now(), type: 'char' },
            { event: 'up', timestamp: Date.now() + 50, type: 'char' }
        ];
        const loginAlice = await request('/auth/login', 'POST', { email: 'alice.test@example.com', password: 'password123', keystrokeData: keystrokes });
        console.log('Alice Login Status:', loginAlice.status);
        const aliceToken = loginAlice.data.token;
        const aliceId = loginAlice.data.user.id;
        
        console.log('4. Logging in as Bob...');
        const loginBob = await request('/auth/login', 'POST', { email: 'bob.test@example.com', password: 'password123' });
        const bobToken = loginBob.data.token;
        const bobId = loginBob.data.user.id;

        console.log('5. Fetching Alice Dashboard...');
        const aliceDash = await request('/accounts/dashboard', 'GET', null, aliceToken);
        console.log('Alice Balance:', aliceDash.data.balance);
        
        console.log(`6. Transferring $50 from Alice to Bob (ID: ${bobId})...`);
        const transfer = await request('/transactions/transfer', 'POST', { receiverId: bobId, amount: 50 }, aliceToken);
        console.log('Transfer Result:', transfer.data);

        console.log('7. Verifying Alice Dashboard after transfer...');
        const aliceDash2 = await request('/accounts/dashboard', 'GET', null, aliceToken);
        console.log('Alice New Balance:', aliceDash2.data.balance);

        console.log('8. Verifying Bob Dashboard after transfer...');
        const bobDash = await request('/accounts/dashboard', 'GET', null, bobToken);
        console.log('Bob New Balance:', bobDash.data.balance);
        
        if (aliceDash2.data.balance === 950 && bobDash.data.balance === 1050) {
            console.log('✅ All tests passed successfully!');
        } else {
            console.log('❌ Balance verification failed.');
        }

    } catch (err) {
        console.error('Test Failed Exception:', err);
    }
}

runTests();

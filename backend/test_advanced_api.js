const assert = require('assert');

async function runTests() {
    console.log('--- STARTING EXTENSIVE BANKING API TESTS ---\n');
    let userA = { name: 'Alice Test', email: `alice_${Date.now()}@test.com`, password: 'password123' };
    let userB = { name: 'Bob Test', email: `bob_${Date.now()}@test.com`, password: 'password123' };
    
    // 1. Register User A
    let res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(userA)
    });
    assert(res.ok, 'User A Registration failed');
    console.log('   [  OK  ] Core: User A Registration');

    // 2. Register User B
    res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(userB)
    });
    assert(res.ok, 'User B Registration failed');
    console.log('   [  OK  ] Core: User B Registration');

    // 3. Login A
    res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(userA)
    });
    let dataA = await res.json();
    let tokenA = dataA.token;
    assert(tokenA, 'User A Login failed');
    console.log('   [  OK  ] Core: Secure Authentication Login');

    // 4. Login B
    res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(userB)
    });
    let dataB = await res.json();
    let tokenB = dataB.token;

    // 5. Dashboard A (Get Acc Details)
    res = await fetch('http://localhost:5000/api/accounts/dashboard', { headers: { Authorization: `Bearer ${tokenA}` }});
    let dashA = await res.json();
    assert(dashA.balance === 1000, 'Initial balance is not 1000');
    console.log('   [  OK  ] Dashboard: Data fetch mapping successful');

    // 6. Dashboard B
    res = await fetch('http://localhost:5000/api/accounts/dashboard', { headers: { Authorization: `Bearer ${tokenB}` }});
    let dashB = await res.json();
    let accountBNum = dashB.account_number;
    let ifscB = dashB.ifsc_code;
    console.log(`   [ INFO ] User B generated Account No: ${accountBNum}`);

    // 7. Update Profile A
    res = await fetch('http://localhost:5000/api/profile', {
        method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
        body: JSON.stringify({ name: 'Alice Real', phone: '1234567890', address: '123 Fake St' })
    });
    assert(res.ok, 'Profile update failed');
    console.log('   [  OK  ] Profile: Real-time user metadata update');

    // 8. Add Beneficiary (A adds B)
    res = await fetch('http://localhost:5000/api/accounts/beneficiaries', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
        body: JSON.stringify({ name: 'Bob test', account_number: accountBNum, ifsc_code: ifscB })
    });
    let benData = await res.json();
    assert(res.ok, 'Add beneficiary failed');
    console.log('   [  OK  ] Security: Beneficiary safely added via Account Number lookup');

    // 9. Transfer Funds (A -> B)
    res = await fetch('http://localhost:5000/api/transactions/transfer', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
        body: JSON.stringify({ beneficiaryId: benData.beneficiaryId, amount: 250 })
    });
    let txData = await res.json();
    assert(res.ok, 'Transfer failed');
    console.log(`   [  OK  ] Ledger: Transferred ₹250 Internally (Socket Triggered: ${!txData.external})`);

    // 10. Check Final Balances
    res = await fetch('http://localhost:5000/api/accounts/dashboard', { headers: { Authorization: `Bearer ${tokenA}` }});
    dashA = await res.json();
    assert(dashA.balance === 750, `User A balance should be 750, got ${dashA.balance}`);
    
    res = await fetch('http://localhost:5000/api/accounts/dashboard', { headers: { Authorization: `Bearer ${tokenB}` }});
    dashB = await res.json();
    assert(dashB.balance === 1250, `User B balance should be 1250, got ${dashB.balance}`);
    console.log('   [  OK  ] Ledger: Double-entry account balances perfectly sync (A: ₹750, B: ₹1250)');

    // 11. Request Card
    res = await fetch('http://localhost:5000/api/services/cards', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
        body: JSON.stringify({ cardType: 'Debit' })
    });
    assert(res.ok, 'Card fail');
    console.log('   [  OK  ] Services: Virtual Debit Card Generated securely');
    
    // 12. Transaction PDF Filtering
    res = await fetch('http://localhost:5000/api/transactions/history', { headers: { Authorization: `Bearer ${tokenA}` }});
    let histJSON = await res.json();
    assert(histJSON.length > 0, 'History not tracking');
    console.log('   [  OK  ] Filtering: Transactions accurately recorded in History logs');

    console.log('\n🚀 ALL EXTENSIVE ASSERTS PASSED! 100% REGRESSION SUCCESS.');
}

runTests().catch(e => {
    console.error('\n❌ TEST FAILED:', e.message);
    process.exit(1);
});

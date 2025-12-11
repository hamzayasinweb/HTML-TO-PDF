// Native fetch is available in Node 18+

// Using native fetch (Node 18+)
async function test() {
    try {
        const response = await fetch('http://localhost:3001/api/generate-form-pdf', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Test Setup',
                email: 'test@setup.com',
                phone: '1234567890',
                company: 'Setup Inc',
                message: 'Testing PDF generation during setup.',
                timestamp: new Date().toISOString()
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Success!');
        console.log('PDF Base64 Length:', data.pdf ? data.pdf.length : 0);
        console.log('File Name:', data.fileName);
    } catch (error) {
        console.error('Test Failed:', error);
    }
}

test();

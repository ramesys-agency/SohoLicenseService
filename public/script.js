document.addEventListener('DOMContentLoaded', () => {
    const verifyBtn = document.getElementById('verify-btn');
    const licenseInput = document.getElementById('license-input');
    const resultDisplay = document.getElementById('result-display');
    const statusBadge = document.getElementById('status-badge');

    // Check health on load
    fetch('/health')
        .then(res => res.json())
        .then(data => {
            if (data.status === 'OK') {
                statusBadge.textContent = 'Service Online';
                statusBadge.style.color = 'var(--success)';
            }
        })
        .catch(() => {
            statusBadge.textContent = 'Service Offline';
            statusBadge.style.color = 'var(--error)';
            statusBadge.style.background = 'rgba(239, 68, 68, 0.1)';
            statusBadge.style.borderColor = 'rgba(239, 68, 68, 0.2)';
        });

    verifyBtn.addEventListener('click', async () => {
        const licenseKey = licenseInput.value.trim();
        if (!licenseKey) return;

        verifyBtn.disabled = true;
        verifyBtn.textContent = 'Verifying...';

        try {
            const response = await fetch('/api/license/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ licenseKey })
            });

            const data = await response.json();

            resultDisplay.classList.remove('hidden', 'valid', 'invalid');
            
            if (response.ok && data.status === 'valid') {
                resultDisplay.classList.add('valid');
                resultDisplay.innerHTML = `
                    <div style="font-weight: 700; margin-bottom: 8px;">✅ License Valid</div>
                    <div style="font-size: 14px; opacity: 0.8;">Owner: ${data.licensedTo}</div>
                    <div style="font-size: 14px; opacity: 0.8;">Expires: ${new Date(data.expiresAt).toLocaleDateString()}</div>
                `;
            } else {
                resultDisplay.classList.add('invalid');
                resultDisplay.innerHTML = `
                    <div style="font-weight: 700; margin-bottom: 8px;">❌ Verification Failed</div>
                    <div style="font-size: 14px; opacity: 0.8;">${data.message || 'Invalid license key'}</div>
                `;
            }
        } catch (error) {
            resultDisplay.classList.remove('hidden');
            resultDisplay.classList.add('invalid');
            resultDisplay.innerHTML = `<div>Error connecting to service</div>`;
        } finally {
            verifyBtn.disabled = false;
            verifyBtn.textContent = 'Verify Now';
        }
    });
});

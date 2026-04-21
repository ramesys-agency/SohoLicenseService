# Soho License Verification Service

This service provides a secure and premium-looking interface and API to verify application licenses. It is designed to be easily deployed on Render.

## Project Structure
- `server.js`: The main Express server handling API requests.
- `public/`: Contains the beautiful, premium landing page and testing interface.
- `data/licenses.json`: A simple flat-file database for storing license keys.
- `Dockerfile`: Ready-to-use configuration for Render or any Docker-based hosting.

## API Usage

### 1. Verification Endpoint
**URL:** `/api/license/verify`  
**Method:** `POST`  
**Body:**
```json
{
  "licenseKey": "SOHO-PRO-2024-XXXX",
  "machineId": "optional-unique-device-id"
}
```

### 2. Health Check
**URL:** `/health`  
**Method:** `GET`

## How to Deploy on Render
1.  **Push to GitHub**: Create a new repository and push this `SohoLicenseService` folder content.
2.  **Create a New Web Service on Render**:
    -   Connect your GitHub repository.
    -   Choose **Docker** as the Runtime.
3.  **Manual Control (Render Dashboard)**:
    You can control license validity without changing code by using **Environment Variables** in Render:
    -   **Global Kill Switch**: Set `GLOBAL_LICENSE_ENABLED` to `false` to block ALL verifications instantly.
    -   **Revoke Specific Keys**: Set `REVOKED_LICENSES` to a comma-separated list of keys (e.g., `KEY1,KEY2`) to block only those specific licenses.
4.  **Deployment**: Render will build and deploy. Changing an environment variable will restart the service and apply the new rules immediately.



## Sample Licenses for Testing
- `SOHO-PRO-2024-XXXX`: Active Professional License (Valid until 2026)
- `SOHO-TRIAL-1234`: Expired Trial License (Valid until May 2024)

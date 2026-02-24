
# Retail Reactor

NextJS application with Firebase and AI features.

## 📥 How to Download This Project
To take this code to your local machine:
1. Look for the **Download** icon in the Firebase Studio interface.
2. Extract the ZIP file to your preferred directory.
3. Open your terminal in that folder.
4. Run `npm install` to install all dependencies.
5. Create a `.env` file and add any required keys (like `GEMINI_API_KEY` for Genkit).
6. Start the development server with `npm run dev`.

## 🚀 Load Testing

We use **k6** to simulate high traffic and ensure system stability.

### Prerequisites
**Important:** `k6` is a standalone binary and **must be installed on your system** (it cannot be installed via `npm install`). 

**Installation Guide:**
- **macOS (Homebrew):** `brew install k6`
- **Windows (Chocolatey):** `choco install k6`
- **Windows (Winget):** `winget install k6`
- **Linux (Debian/Ubuntu):** 
  ```bash
  sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
  echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/bin/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
  sudo apt-get update
  sudo apt-get install k6
  ```

**Troubleshooting:**
If you get `command not found: k6` after installation, restart your terminal to refresh your PATH environment variable.

### Running the Test
Once `k6` is installed on your machine:

1. **Start your local server**
   ```bash
   npm run dev
   ```

2. **In a new terminal, run the automated load test**
   ```bash
   npm run test:load
   ```

### Configuration
The test script targets `http://localhost:3000` by default. You can override this using an environment variable:
`BASE_URL=https://your-app.com npm run test:load`

### Metrics Analyzed
- **VUs**: 300 (with 60s ramp-up)
- **Duration**: 5 minutes
- **Thresholds**: 
  - p(95) latency < 600ms
  - Error rate < 1%

Write-Host "🚀 Starting Jenkins Setup..." -ForegroundColor Cyan

# Check if Docker is running
try {
    docker --version | Out-Null
    Write-Host "✅ Docker is available" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker is not running. Please start Docker Desktop first." -ForegroundColor Red
    exit 1
}

# Stop and remove existing Jenkins container if it exists
Write-Host "🧹 Cleaning up existing Jenkins containers..." -ForegroundColor Yellow
docker stop jenkins-server 2>$null | Out-Null
docker rm jenkins-server 2>$null | Out-Null

# Start Jenkins
Write-Host "📦 Starting Jenkins container..." -ForegroundColor Yellow
docker run -d `
    --name jenkins-server `
    -p 8080:8080 `
    -p 50000:50000 `
    -v jenkins_home:/var/jenkins_home `
    -v /var/run/docker.sock:/var/run/docker.sock `
    jenkins/jenkins:lts

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to start Jenkins container" -ForegroundColor Red
    exit 1
}

# Wait for startup with progress
Write-Host "⏳ Waiting for Jenkins to start..." -ForegroundColor Yellow
for ($i = 1; $i -le 24; $i++) {
    Write-Progress -Activity "Starting Jenkins" -Status "Please wait..." -PercentComplete ($i * 4.17)
    Start-Sleep 5
    
    # Check if Jenkins is responding
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:8080" -TimeoutSec 5 -ErrorAction SilentlyContinue
        if ($response.StatusCode -eq 200 -or $response.StatusCode -eq 403) {
            Write-Progress -Activity "Starting Jenkins" -Completed
            break
        }
    } catch {
        # Continue waiting
    }
}

# Get admin password
Write-Host "🔑 Getting admin password..." -ForegroundColor Yellow
try {
    $adminPassword = docker exec jenkins-server cat /var/jenkins_home/secrets/initialAdminPassword 2>$null
    if ($adminPassword) {
        Write-Host "Jenkins Admin Password: $adminPassword" -ForegroundColor Green
        $adminPassword | Set-Clipboard
        Write-Host "📋 Password copied to clipboard!" -ForegroundColor Yellow
    } else {
        Write-Host "⚠️  Password not ready yet, checking container logs..." -ForegroundColor Yellow
        docker logs jenkins-server --tail 20
    }
} catch {
    Write-Host "⚠️  Could not get password yet, Jenkins may still be starting..." -ForegroundColor Yellow
}

# Open browser
Write-Host "🌐 Opening Jenkins in browser..." -ForegroundColor Yellow
Start-Process "http://localhost:8080"

Write-Host ""
Write-Host "✅ Jenkins Setup Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next Steps:" -ForegroundColor Cyan
Write-Host "   1. 🌐 Browser should open automatically to http://localhost:8080" -ForegroundColor White
Write-Host "   2. 🔑 Paste the admin password (already copied to clipboard)" -ForegroundColor White
Write-Host "   3. 🔌 Click 'Install suggested plugins'" -ForegroundColor White
Write-Host "   4. 👤 Create your admin user account" -ForegroundColor White
Write-Host "   5. ⚙️  Keep default Jenkins URL: http://localhost:8080/" -ForegroundColor White
Write-Host "   6. 🎉 Click 'Start using Jenkins'" -ForegroundColor White
Write-Host ""
Write-Host "🔧 Admin Password: $adminPassword" -ForegroundColor Yellow
Write-Host ""
Write-Host "📱 Container Commands:" -ForegroundColor Cyan
Write-Host "   Stop:    docker stop jenkins-server" -ForegroundColor White
Write-Host "   Start:   docker start jenkins-server" -ForegroundColor White
Write-Host "   Remove:  docker rm jenkins-server" -ForegroundColor White
Write-Host "   Logs:    docker logs jenkins-server" -ForegroundColor White

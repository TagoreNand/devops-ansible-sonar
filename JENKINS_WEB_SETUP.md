# 🌐 Jenkins Web UI Setup Guide

## **Quick Jenkins Setup with Browser Interface**

### **Step 1: Start Jenkins Container**

```powershell
# Run Jenkins with web interface
docker run -d `
  --name jenkins-server `
  -p 8080:8080 `
  -p 50000:50000 `
  -v jenkins_home:/var/jenkins_home `
  -v /var/run/docker.sock:/var/run/docker.sock `
  jenkins/jenkins:lts

# Wait for Jenkins to start (about 2 minutes)
Write-Host "Starting Jenkins... Please wait 2 minutes"
Start-Sleep 120
```

### **Step 2: Get Admin Password**

```powershell
# Get the initial admin password
$adminPassword = docker exec jenkins-server cat /var/jenkins_home/secrets/initialAdminPassword
Write-Host "Jenkins Admin Password: $adminPassword" -ForegroundColor Green

# Copy password to clipboard (optional)
$adminPassword | Set-Clipboard
Write-Host "Password copied to clipboard!" -ForegroundColor Yellow
```

### **Step 3: Open Jenkins in Browser**

```powershell
# Open Jenkins in default browser
Start-Process "http://localhost:8080"
```

### **Step 4: Web Setup Process**

1. **Browser opens** → http://localhost:8080
2. **Enter admin password** (from Step 2)
3. **Install suggested plugins** (click "Install suggested plugins")
4. **Create admin user**:
   - Username: `admin`
   - Password: `admin123` (or your choice)
   - Full Name: `Jenkins Admin`
   - Email: `admin@localhost.com`
5. **Jenkins URL**: Keep default `http://localhost:8080/`
6. **Click "Start using Jenkins"**

### **Step 5: Install Required Plugins**

Go to **Manage Jenkins** → **Manage Plugins** → **Available** and install:

- ✅ Pipeline
- ✅ Docker Pipeline
- ✅ HTML Publisher
- ✅ Credentials Binding
- ✅ Git Plugin
- ✅ Email Extension Plugin

### **Step 6: Create Pipeline Job**

1. **New Item** → **Pipeline** → Name: `MERN-DevOps-Pipeline`
2. **Pipeline Definition**: `Pipeline script from SCM`
3. **SCM**: Git
4. **Repository URL**: Your project path or Git URL
5. **Script Path**: `Jenkinsfile`
6. **Save**

---

## **🎯 One-Click Setup Script**

Save this as `setup-jenkins.ps1`:

```powershell
Write-Host "🚀 Starting Jenkins Setup..." -ForegroundColor Cyan

# Start Jenkins
Write-Host "📦 Starting Jenkins container..." -ForegroundColor Yellow
docker run -d --name jenkins-server -p 8080:8080 -p 50000:50000 -v jenkins_home:/var/jenkins_home jenkins/jenkins:lts

# Wait for startup
Write-Host "⏳ Waiting for Jenkins to start (2 minutes)..." -ForegroundColor Yellow
Start-Sleep 120

# Get admin password
Write-Host "🔑 Getting admin password..." -ForegroundColor Yellow
$adminPassword = docker exec jenkins-server cat /var/jenkins_home/secrets/initialAdminPassword
Write-Host "Jenkins Admin Password: $adminPassword" -ForegroundColor Green
$adminPassword | Set-Clipboard

# Open browser
Write-Host "🌐 Opening Jenkins in browser..." -ForegroundColor Yellow
Start-Process "http://localhost:8080"

Write-Host "✅ Setup complete! Password is copied to clipboard." -ForegroundColor Green
Write-Host "📋 Next steps:" -ForegroundColor Cyan
Write-Host "   1. Paste password in browser" -ForegroundColor White
Write-Host "   2. Install suggested plugins" -ForegroundColor White
Write-Host "   3. Create admin user" -ForegroundColor White
Write-Host "   4. Create pipeline job" -ForegroundColor White
```

**Usage**:
```powershell
# Make executable and run
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
.\setup-jenkins.ps1
```

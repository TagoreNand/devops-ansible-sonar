# 🚀 Quick Command Reference for Tagore

## **Essential Commands - Copy & Paste These**

### **🔧 Initial Setup**
```powershell
# Navigate to project (ALWAYS START HERE)
cd "c:\Users\VISHWA TEJA THOUTI\Downloads\mern_devops_project"

# Check you're in right place
Get-Location
dir
```

### **🧪 Running Tests (Jenkins Test Cases)**

#### **Quick Demo - Run This First!**
```powershell
# Run complete pipeline demo
.\demo-pipeline.sh

# If execution policy error:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

#### **Backend Tests**
```powershell
cd backend
npm install
npm test
# ⚠️ Will show coverage failure - this is the quality gate demo!
```

#### **Frontend Tests**  
```powershell
cd frontend
npm install
npm test
```

### **🚀 Running Applications**

#### **Method 1: Docker Compose (Recommended)**
```powershell
# Start everything together
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Access:
# Frontend: http://localhost:3000
# Backend: http://localhost:5000
# MongoDB: http://localhost:27017

# Stop everything
docker-compose down
```

#### **Method 2: Separate Terminals**
```powershell
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend  
cd frontend
npm start
```

### **🐳 Docker Commands**

#### **Build Images**
```powershell
# Backend image
cd backend
docker build -t mern-backend:test .

# Frontend image
cd frontend  
docker build -t mern-frontend:test .

# Check images
docker images | findstr mern
```

#### **Test Containers**
```powershell
# Run backend container
docker run -d -p 5000:5000 --name backend-test mern-backend:test

# Run frontend container
docker run -d -p 3000:3000 --name frontend-test mern-frontend:test

# Check containers
docker ps

# Stop and remove
docker stop backend-test frontend-test
docker rm backend-test frontend-test
```

### **☁️ Azure Commands**

#### **Setup Azure**
```powershell
# Login
az login

# Create resource group
az group create --name "mern-devops-rg" --location "East US"

# Create container registry
az acr create --resource-group "mern-devops-rg" --name "merndevopsacr" --sku Standard

# Get credentials (SAVE THESE!)
az acr credential show --name "merndevopsacr"
```

#### **Create VM**
```powershell
az vm create \
  --resource-group "mern-devops-rg" \
  --name "mern-app-vm" \
  --image "Ubuntu2204" \
  --admin-username "azureuser" \
  --generate-ssh-keys \
  --size "Standard_B2s"

# Get VM IP
az vm show --resource-group "mern-devops-rg" --name "mern-app-vm" --show-details --query publicIps --output tsv
```

### **🔍 Testing & Verification**

#### **Health Checks**
```powershell
# Test backend API
curl http://localhost:5000/api/health

# Test sample endpoint
curl http://localhost:5000/api/sample

# Test frontend (in browser)
# http://localhost:3000
```

#### **Coverage Check**
```powershell
# Backend coverage
cd backend
npm test
# Look for coverage percentages in output

# Frontend coverage  
cd frontend
npm test
```

### **🛠️ Troubleshooting**

#### **Common Fixes**
```powershell
# Clear npm cache
npm cache clean --force

# Restart Docker
# Go to Docker Desktop -> Restart

# Kill process on port
netstat -ano | findstr :3000
taskkill /PID <process_id> /F

# Check Docker status
docker --version
docker ps
```

#### **Reset Everything**
```powershell
# Stop all containers
docker-compose down
docker stop $(docker ps -aq)

# Remove containers
docker rm $(docker ps -aq)

# Clean npm
cd backend && npm cache clean --force
cd ../frontend && npm cache clean --force
```

---

## **📋 Step-by-Step for First Time**

### **Day 1: Basic Testing**
1. Open PowerShell as Administrator
2. `cd "c:\Users\VISHWA TEJA THOUTI\Downloads\mern_devops_project"`
3. `.\demo-pipeline.sh` (This runs everything!)
4. `cd backend && npm install && npm test`
5. `cd ../frontend && npm install && npm test`

### **Day 2: Run Applications**
1. `docker-compose up -d`
2. Open browser: `http://localhost:3000`
3. Test API: `http://localhost:5000/api/health`
4. `docker-compose down`

### **Day 3: Azure (Advanced)**
1. `az login`
2. Create Azure resources (use commands above)
3. Deploy with Ansible

---

## **🎯 Expected Results**

✅ **Tests run** (coverage may fail - that's the demo!)  
✅ **Applications start** on localhost:3000 and localhost:5000  
✅ **Docker images build** successfully  
✅ **Containers run** without errors  
✅ **Azure resources** create successfully  

---

**🆘 Need Help?** 
- Check the main guide: `TAGORE_IMPLEMENTATION_GUIDE.md`
- All commands are copy-paste ready!
- Start with the demo script first: `.\demo-pipeline.sh`

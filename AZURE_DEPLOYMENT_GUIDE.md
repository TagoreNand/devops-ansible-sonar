# Azure Deployment Guide for MERN DevOps Project

This guide provides step-by-step instructions for deploying the MERN application to Azure using the Jenkins CI/CD pipeline.

## 🚀 Quick Start Commands

### 1. Test Jenkins Pipeline Locally
```bash
# Navigate to project directory
cd /path/to/mern_devops_project

# Install dependencies and run tests
cd backend && npm install && npm test
cd ../frontend && npm install && npm test

# Build Docker images locally (test)
docker build -t mern-backend:test ./backend
docker build -t mern-frontend:test ./frontend

# Test with docker-compose
docker-compose up -d
```

### 2. Setup Azure Resources
```bash
# Login to Azure
az login

# Set subscription
az account set --subscription "your-subscription-id"

# Create resource group
az group create --name "mern-devops-rg" --location "East US"

# Create Azure Container Registry
az acr create --resource-group "mern-devops-rg" --name "merndevopsacr" --sku Standard --admin-enabled true

# Get ACR credentials
az acr credential show --name "merndevopsacr"
```

### 3. Configure Jenkins Credentials
```bash
# In Jenkins UI, add these credentials:
# 1. ACR_LOGIN_SERVER: merndevopsacr.azurecr.io
# 2. ACR_USERNAME: (from az acr credential show)
# 3. ACR_PASSWORD: (from az acr credential show)
# 4. Azure service principal credentials for deployment
```

## 🏗️ Architecture Overview

```mermaid
graph TB
    A[Developer Push] --> B[Jenkins Pipeline]
    B --> C[Unit Tests]
    B --> D[SonarQube Scan]
    C --> E[Docker Build]
    D --> E
    E --> F[Security Scan]
    F --> G[Push to ACR]
    G --> H[Ansible Deploy]
    H --> I[Azure VM]
    I --> J[Frontend Container]
    I --> K[Backend Container] 
    I --> L[MongoDB Container]
```

## 📋 Step-by-Step Implementation

### Phase 1: Pipeline Setup & Testing

#### Step 1: Jenkins Pipeline Configuration
```groovy
// Your Jenkinsfile is already configured with:
// - Multi-stage builds
// - Security scanning  
// - Quality gates
// - Azure deployment
```

#### Step 2: Test Coverage Scenario
```bash
# Test the "trip quality gate" scenario
cd backend/routes

# Comment out some test assertions in sample.test.js
# This will reduce coverage below 80% threshold

# Commit and push - pipeline should fail
git add . && git commit -m "test: reduce coverage to test quality gate"
git push origin main
```

#### Step 3: Fix and Validate
```bash
# Restore the tests
# Uncommit the test assertions in sample.test.js

# Commit and push - pipeline should pass
git add . && git commit -m "fix: restore test coverage"  
git push origin main
```

### Phase 2: Azure Infrastructure Deployment

#### Step 4: Create Azure Resources
```bash
# Create VM for application deployment
az vm create \
  --resource-group "mern-devops-rg" \
  --name "mern-app-vm" \
  --image "Ubuntu2204" \
  --admin-username "azureuser" \
  --generate-ssh-keys \
  --size "Standard_B2s" \
  --public-ip-sku Standard

# Open required ports
az vm open-port --port 80 --resource-group "mern-devops-rg" --name "mern-app-vm"
az vm open-port --port 443 --resource-group "mern-devops-rg" --name "mern-app-vm"  
az vm open-port --port 3000 --resource-group "mern-devops-rg" --name "mern-app-vm"
az vm open-port --port 5000 --resource-group "mern-devops-rg" --name "mern-app-vm"

# Get VM public IP
az vm show --resource-group "mern-devops-rg" --name "mern-app-vm" --show-details --query publicIps --output tsv
```

#### Step 5: Configure Ansible Inventory
```bash
# Create inventory file for Ansible
echo "[webservers]" > infra/ansible/inventory
echo "your-vm-ip ansible_user=azureuser ansible_ssh_private_key_file=~/.ssh/id_rsa" >> infra/ansible/inventory
```

### Phase 3: Application Deployment

#### Step 6: Deploy with Ansible
```bash
# Deploy application to Azure VM
cd infra/ansible

# Deploy infrastructure and application
ansible-playbook -i inventory deploy_app.yml \
  -e "app_version=latest" \
  -e "acr_login_server=merndevopsacr.azurecr.io" \
  -e "app_name=mern-devops-app"
```

#### Step 7: Verify Deployment
```bash
# Check application health
curl -f http://your-vm-ip:3000/health
curl -f http://your-vm-ip:5000/api/health

# Check container status on VM
ssh azureuser@your-vm-ip "docker ps"
```

## 🔧 Jenkins Pipeline Features

### Advanced Testing Pipeline
- **Unit Testing**: Jest with coverage reporting
- **Quality Gates**: SonarQube integration with configurable thresholds
- **Security Scanning**: Trivy for container vulnerabilities
- **SBOM Generation**: Software Bill of Materials tracking
- **Artifact Signing**: GPG signing for integrity

### Production-Ready Docker Images
- **Multi-stage builds**: Optimized production images
- **Security hardening**: Non-root users, minimal attack surface
- **Health checks**: Built-in container health monitoring
- **Logging**: Structured logging with rotation

### Automated Deployment
- **Infrastructure as Code**: Ansible playbooks for VM provisioning
- **Container Orchestration**: Docker Compose for multi-container apps
- **Security Hardening**: OS-level security configurations
- **Monitoring**: Health checks and alerting

## 🛡️ Security & Compliance

### Security Features
```yaml
Security Scanning:
  - Dependency vulnerability scanning
  - Container image security analysis
  - Static code analysis with SonarQube
  - Artifact signing and verification

Compliance:
  - SBOM generation for supply chain transparency
  - Signed artifacts for integrity verification
  - Audit trails in Jenkins pipeline
  - Secure secrets management with Ansible Vault
```

### Hardening Checklist
- ✅ Non-root container users
- ✅ Minimal base images (Alpine Linux)
- ✅ OS security updates
- ✅ Firewall configuration (UFW)
- ✅ SSH key-based authentication
- ✅ Encrypted secrets storage

## 📊 Monitoring & Maintenance

### Health Monitoring
```bash
# Container health checks
docker exec mern-frontend curl -f http://localhost:3000/health
docker exec mern-backend curl -f http://localhost:5000/api/health

# Application logs
docker logs mern-frontend
docker logs mern-backend
docker logs mern-mongo
```

### Backup & Recovery
```bash
# Database backup (automated via cron)
docker exec mern-mongo mongodump --out /data/backup

# Application state backup
docker exec mern-backend tar -czf /tmp/app-backup.tar.gz /usr/src/app
```

## 🚨 Troubleshooting

### Common Issues

#### Pipeline Failures
```bash
# Check Jenkins console output
# Verify credentials configuration
# Ensure all required tools are installed on Jenkins agents

# Test locally before pipeline
npm test
docker build . 
sonar-scanner
```

#### Deployment Issues
```bash
# SSH connectivity
ssh -i ~/.ssh/id_rsa azureuser@your-vm-ip

# Container issues
docker ps -a
docker logs container-name

# Network connectivity
netstat -tulpn | grep :3000
netstat -tulpn | grep :5000
```

#### Azure Resource Issues
```bash
# Check resource group
az group show --name "mern-devops-rg"

# Check VM status
az vm get-instance-view --resource-group "mern-devops-rg" --name "mern-app-vm"

# Check ACR
az acr repository list --name "merndevopsacr"
```

## 🎯 Success Criteria

### Deployment Validation
- ✅ Jenkins pipeline completes successfully
- ✅ All tests pass with >80% coverage
- ✅ SonarQube quality gate passes
- ✅ Security scans show no critical vulnerabilities
- ✅ Docker images pushed to Azure Container Registry
- ✅ Application deployed and accessible
- ✅ Health checks passing
- ✅ Monitoring and backup systems operational

### Performance Metrics
- **Build Time**: < 10 minutes end-to-end
- **Deployment Time**: < 5 minutes
- **Application Startup**: < 30 seconds
- **Health Check Response**: < 1 second

## 📈 Next Steps

1. **Execute Pipeline**: Run the Jenkins pipeline end-to-end
2. **Validate Quality Gates**: Test coverage and security thresholds
3. **Azure Deployment**: Deploy to Azure infrastructure
4. **Production Setup**: Configure production environment
5. **Monitoring**: Set up application and infrastructure monitoring
6. **Scaling**: Configure auto-scaling and load balancing

This comprehensive approach ensures a robust, secure, and scalable deployment pipeline for your MERN application on Azure!

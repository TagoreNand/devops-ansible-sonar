# Jenkins Test Cases for MERN DevOps Project

This document outlines the comprehensive test cases and validation steps for the Jenkins CI/CD pipeline.

## 🧪 Test Case Categories

### 1. **Unit Testing & Coverage**

- ✅ Frontend React component tests
- ✅ Backend API endpoint tests  
- ✅ Coverage threshold validation (80%)
- ✅ Test result reporting

### 2. **Code Quality & Security**

- ✅ SonarQube quality gate validation
- ✅ Security vulnerability scanning
- ✅ Dependency audit checks
- ✅ Code smell detection

### 3. **Build & Containerization**

- ✅ Docker image building (multi-stage)
- ✅ Image optimization verification
- ✅ Container security scanning
- ✅ SBOM generation

### 4. **Deployment & Integration**

- ✅ Azure Container Registry push
- ✅ Ansible deployment automation
- ✅ Post-deployment health checks
- ✅ Smoke testing

## 🔧 Jenkins Setup Requirements

### Required Jenkins Plugins

```bash
# Essential plugins to install
- Pipeline
- Docker Pipeline
- SonarQube Scanner
- Azure CLI
- Ansible
- HTML Publisher
- Email Extension
- Credentials Binding
```

### Required Tools on Jenkins Agent

```bash
# Install on Jenkins build agents
sudo apt-get update
sudo apt-get install -y nodejs npm docker.io ansible azure-cli

# Install SonarQube Scanner
wget https://binaries.sonarsource.com/Distribution/sonar-scanner-cli/sonar-scanner-cli-4.8.0.2856-linux.zip
unzip sonar-scanner-cli-4.8.0.2856-linux.zip
sudo mv sonar-scanner-4.8.0.2856-linux /opt/sonar-scanner
sudo ln -s /opt/sonar-scanner/bin/sonar-scanner /usr/local/bin/sonar-scanner

# Install Trivy for security scanning
wget https://github.com/aquasecurity/trivy/releases/download/v0.50.1/trivy_0.50.1_Linux-64bit.deb
sudo dpkg -i trivy_0.50.1_Linux-64bit.deb

# Install Syft for SBOM generation
curl -sSfL https://raw.githubusercontent.com/anchore/syft/main/install.sh | sh -s -- -b /usr/local/bin
```

## 📋 Test Execution Plan

### Phase 1: Pipeline Validation Tests

#### Test Case 1: Basic Pipeline Execution

```yaml
Objective: Verify pipeline executes without errors
Steps:
  1. Trigger pipeline with valid code
  2. Verify all stages complete successfully
  3. Check artifact generation
Expected: All stages pass, artifacts created
```

#### Test Case 2: Test Coverage Failure

```yaml
Objective: Verify pipeline fails on low coverage
Steps:
  1. Comment out test assertions to reduce coverage below 80%
  2. Trigger pipeline
  3. Verify pipeline fails at coverage check
Expected: Pipeline fails with coverage error message
```

#### Test Case 3: SonarQube Quality Gate Failure

```yaml
Objective: Verify pipeline respects quality gate
Steps:
  1. Introduce code smells/bugs
  2. Trigger pipeline
  3. Verify pipeline fails at SonarQube stage
Expected: Pipeline fails with quality gate error
```

### Phase 2: Security & Compliance Tests

#### Test Case 4: Dependency Vulnerability Check

```yaml
Objective: Verify security scanning detects vulnerabilities
Steps:
  1. Add vulnerable dependency
  2. Trigger pipeline
  3. Check security scan results
Expected: Vulnerabilities detected and reported
```

#### Test Case 5: Docker Image Security Scan

```yaml
Objective: Verify container image security
Steps:
  1. Build Docker images
  2. Run Trivy scan
  3. Check for critical vulnerabilities
Expected: No critical vulnerabilities in production images
```

### Phase 3: Deployment Tests

#### Test Case 6: Azure Container Registry Push

```yaml
Objective: Verify images push to ACR successfully
Steps:
  1. Build Docker images
  2. Login to ACR
  3. Push images
  4. Verify images in registry
Expected: Images available in ACR with correct tags
```

#### Test Case 7: Ansible Deployment

```yaml
Objective: Verify deployment automation
Steps:
  1. Provision Azure infrastructure
  2. Run Ansible deployment
  3. Verify services are running
  4. Test application endpoints
Expected: Application accessible and functional
```

## 🏃‍♂️ Running the Tests

### Local Jenkins Testing

```bash
# 1. Start local Jenkins (if testing locally)
docker run -p 8080:8080 -p 50000:50000 -v jenkins_home:/var/jenkins_home jenkins/jenkins:lts

# 2. Configure Jenkins with required plugins and tools

# 3. Create pipeline job pointing to your Jenkinsfile

# 4. Set up required credentials:
#    - ACR_LOGIN_SERVER, ACR_USERNAME, ACR_PASSWORD
#    - SONAR_HOST_URL, SONAR_TOKEN  
#    - AZURE_* credentials for deployment
```

### Credential Configuration in Jenkins

```bash
# Required Jenkins credentials (Manage Jenkins > Credentials)
1. ACR_LOGIN_SERVER (Secret Text) - your-acr.azurecr.io
2. ACR_USERNAME (Secret Text) - ACR username
3. ACR_PASSWORD (Secret Text) - ACR password
4. SONAR_HOST_URL (Secret Text) - http://your-sonar-server:9000
5. SONAR_TOKEN (Secret Text) - SonarQube access token
6. AZURE_SUBSCRIPTION_ID (Secret Text)
7. AZURE_CLIENT_ID (Secret Text)  
8. AZURE_CLIENT_SECRET (Secret Text)
9. AZURE_TENANT_ID (Secret Text)
10. GPG_PRIVATE_KEY (Secret File) - GPG key for artifact signing
11. ANSIBLE_VAULT_PASSWORD (Secret File) - Ansible vault password
```

## ✅ Test Scenarios to Execute

### Scenario 1: Happy Path - Full Pipeline Success

1. Clean codebase with good coverage
2. All tests passing
3. Security scans clean
4. Successful deployment

### Scenario 2: Quality Gate Failure

1. Reduce test coverage below threshold
2. Pipeline should fail at coverage check
3. Fix tests and re-run
4. Pipeline should succeed

### Scenario 3: Security Vulnerability Detection

1. Add vulnerable dependency
2. Pipeline should detect and report
3. Fix vulnerability
4. Pipeline should succeed

### Scenario 4: Deployment Verification

1. Deploy to staging environment
2. Run health checks
3. Verify application functionality
4. Deploy to production

## 📊 Expected Results & Validation

### Success Criteria

- ✅ All unit tests pass with >80% coverage
- ✅ SonarQube quality gate passes
- ✅ No critical security vulnerabilities
- ✅ Docker images build successfully
- ✅ Images push to Azure Container Registry
- ✅ Ansible deployment completes without errors
- ✅ Application health checks pass
- ✅ SBOM and signed artifacts generated

### Failure Scenarios

- ❌ Test coverage below 80% → Pipeline fails
- ❌ SonarQube quality gate fails → Pipeline fails  
- ❌ Critical vulnerabilities found → Pipeline fails
- ❌ Docker build fails → Pipeline fails
- ❌ Deployment health checks fail → Pipeline fails

## 🔍 Monitoring & Reporting

### Jenkins Pipeline Reports

- Test coverage reports (HTML Publisher)
- Security scan results
- SonarQube quality metrics
- Deployment status
- Artifact inventory

### Notifications

- Email notifications on success/failure
- Slack/Teams integration (optional)
- Dashboard monitoring

## 📝 Next Steps

1. **Execute Test Case 1**: Run basic pipeline validation
2. **Execute Test Case 2**: Test coverage failure scenario  
3. **Execute Test Case 3**: SonarQube quality gate testing
4. **Azure Setup**: Configure Azure resources and credentials
5. **Production Deployment**: Deploy to production environment

This comprehensive testing approach ensures your Jenkins pipeline is robust, secure, and production-ready!

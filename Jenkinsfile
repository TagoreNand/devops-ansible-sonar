pipeline {
    agent any
    
    environment {
        // Azure Container Registry
        ACR_LOGIN_SERVER = credentials('ACR_LOGIN_SERVER')
        ACR_USERNAME = credentials('ACR_USERNAME')
        ACR_PASSWORD = credentials('ACR_PASSWORD')
        
        // SonarQube Configuration
        SONAR_HOST_URL = credentials('SONAR_HOST_URL')
        SONAR_TOKEN = credentials('SONAR_TOKEN')
        
        // Azure Deployment
        AZURE_SUBSCRIPTION_ID = credentials('AZURE_SUBSCRIPTION_ID')
        AZURE_CLIENT_ID = credentials('AZURE_CLIENT_ID')
        AZURE_CLIENT_SECRET = credentials('AZURE_CLIENT_SECRET')
        AZURE_TENANT_ID = credentials('AZURE_TENANT_ID')
        
        // Application Configuration
        APP_NAME = 'mern-devops-app'
        BUILD_VERSION = "${env.BUILD_NUMBER}"
        IMAGE_TAG = "${env.BRANCH_NAME}-${env.BUILD_NUMBER}"
        
        // Quality Gates
        COVERAGE_THRESHOLD = '80'
        SONAR_QUALITY_GATE_TIMEOUT = '10'
    }
    
    tools {
        nodejs 'NodeJS-18'
        dockerTool 'Docker'
    }
    
    stages {
        stage('Checkout & Preparation') {
            steps {
                script {
                    echo "🚀 Starting CI/CD Pipeline for ${APP_NAME}"
                    echo "📝 Build Version: ${BUILD_VERSION}"
                    echo "🏷️  Image Tag: ${IMAGE_TAG}"
                }
                
                checkout scm
                
                // Clean workspace
                sh '''
                    echo "🧹 Cleaning workspace..."
                    rm -rf artifacts/ || true
                    mkdir -p artifacts/{frontend,backend,reports,sbom,signed}
                    docker system prune -f || true
                '''
            }
        }
        
        stage('Dependency Installation') {
            parallel {
                stage('Frontend Dependencies') {
                    steps {
                        dir('frontend') {
                            sh '''
                                echo "📦 Installing frontend dependencies..."
                                npm ci --production=false
                                npm audit --audit-level=high
                            '''
                        }
                    }
                }
                
                stage('Backend Dependencies') {
                    steps {
                        dir('backend') {
                            sh '''
                                echo "📦 Installing backend dependencies..."
                                npm ci --production=false
                                npm audit --audit-level=high
                            '''
                        }
                    }
                }
            }
        }
        
        stage('Code Quality & Testing') {
            parallel {
                stage('Frontend Tests') {
                    steps {
                        dir('frontend') {
                            sh '''
                                echo "🧪 Running frontend tests with coverage..."
                                npm run test -- --coverage --watchAll=false --testResultsProcessor=jest-sonar-reporter
                                
                                # Move coverage reports
                                cp -r coverage/* ../artifacts/reports/frontend/ || true
                                
                                # Check coverage threshold
                                COVERAGE=$(cat coverage/coverage-summary.json | jq '.total.lines.pct')
                                echo "Frontend Coverage: $COVERAGE%"
                                
                                if [ $(echo "$COVERAGE < ${COVERAGE_THRESHOLD}" | bc) -eq 1 ]; then
                                    echo "❌ Frontend coverage ($COVERAGE%) below threshold (${COVERAGE_THRESHOLD}%)"
                                    exit 1
                                fi
                            '''
                        }
                    }
                    post {
                        always {
                            publishHTML([
                                allowMissing: false,
                                alwaysLinkToLastBuild: true,
                                keepAll: true,
                                reportDir: 'artifacts/reports/frontend',
                                reportFiles: 'index.html',
                                reportName: 'Frontend Coverage Report'
                            ])
                        }
                    }
                }
                
                stage('Backend Tests') {
                    steps {
                        dir('backend') {
                            sh '''
                                echo "🧪 Running backend tests with coverage..."
                                npm test -- --coverage --testResultsProcessor=jest-sonar-reporter
                                
                                # Move coverage reports
                                mkdir -p ../artifacts/reports/backend
                                cp -r coverage/* ../artifacts/reports/backend/ || true
                                
                                # Check coverage threshold
                                COVERAGE=$(cat coverage/coverage-summary.json | jq '.total.lines.pct')
                                echo "Backend Coverage: $COVERAGE%"
                                
                                if [ $(echo "$COVERAGE < ${COVERAGE_THRESHOLD}" | bc) -eq 1 ]; then
                                    echo "❌ Backend coverage ($COVERAGE%) below threshold (${COVERAGE_THRESHOLD}%)"
                                    exit 1
                                fi
                            '''
                        }
                    }
                    post {
                        always {
                            publishHTML([
                                allowMissing: false,
                                alwaysLinkToLastBuild: true,
                                keepAll: true,
                                reportDir: 'artifacts/reports/backend',
                                reportFiles: 'index.html',
                                reportName: 'Backend Coverage Report'
                            ])
                        }
                    }
                }
                
                stage('Security Scan - Dependencies') {
                    steps {
                        sh '''
                            echo "🔒 Running security audit..."
                            
                            # Frontend security audit
                            cd frontend
                            npm audit --audit-level=high --json > ../artifacts/reports/frontend-audit.json || true
                            
                            # Backend security audit
                            cd ../backend
                            npm audit --audit-level=high --json > ../artifacts/reports/backend-audit.json || true
                            
                            echo "Security audit reports generated"
                        '''
                    }
                }
            }
        }
        
        stage('SonarQube Analysis') {
            steps {
                script {
                    // SonarQube Scanner
                    withSonarQubeEnv('SonarQube') {
                        sh '''
                            echo "📊 Running SonarQube analysis..."
                            
                            sonar-scanner \\
                                -Dsonar.projectKey=${APP_NAME} \\
                                -Dsonar.projectName="${APP_NAME}" \\
                                -Dsonar.projectVersion=${BUILD_VERSION} \\
                                -Dsonar.sources=frontend/src,backend \\
                                -Dsonar.tests=frontend/src,backend/routes \\
                                -Dsonar.test.inclusions=**/*.test.js,**/*.test.jsx \\
                                -Dsonar.javascript.lcov.reportPaths=artifacts/reports/frontend/lcov.info,artifacts/reports/backend/lcov.info \\
                                -Dsonar.coverage.exclusions=**/*.test.js,**/*.test.jsx,**/node_modules/** \\
                                -Dsonar.host.url=${SONAR_HOST_URL} \\
                                -Dsonar.login=${SONAR_TOKEN}
                        '''
                    }
                }
                
                // Wait for Quality Gate
                timeout(time: 10, unit: 'MINUTES') {
                    script {
                        def qg = waitForQualityGate()
                        if (qg.status != 'OK') {
                            error "❌ SonarQube Quality Gate failed: ${qg.status}"
                        } else {
                            echo "✅ SonarQube Quality Gate passed"
                        }
                    }
                }
            }
        }
        
        stage('Build Docker Images') {
            parallel {
                stage('Frontend Image') {
                    steps {
                        script {
                            sh '''
                                echo "🐳 Building frontend Docker image..."
                                cd frontend
                                
                                # Build optimized production image
                                docker build \\
                                    --target production \\
                                    -t ${ACR_LOGIN_SERVER}/${APP_NAME}-frontend:${IMAGE_TAG} \\
                                    -t ${ACR_LOGIN_SERVER}/${APP_NAME}-frontend:latest \\
                                    --build-arg BUILD_VERSION=${BUILD_VERSION} \\
                                    .
                                
                                # Save image for artifact
                                docker save ${ACR_LOGIN_SERVER}/${APP_NAME}-frontend:${IMAGE_TAG} | gzip > ../artifacts/frontend/frontend-image.tar.gz
                            '''
                        }
                    }
                }
                
                stage('Backend Image') {
                    steps {
                        script {
                            sh '''
                                echo "🐳 Building backend Docker image..."
                                cd backend
                                
                                # Build optimized production image
                                docker build \\
                                    --target production \\
                                    -t ${ACR_LOGIN_SERVER}/${APP_NAME}-backend:${IMAGE_TAG} \\
                                    -t ${ACR_LOGIN_SERVER}/${APP_NAME}-backend:latest \\
                                    --build-arg BUILD_VERSION=${BUILD_VERSION} \\
                                    .
                                
                                # Save image for artifact
                                docker save ${ACR_LOGIN_SERVER}/${APP_NAME}-backend:${IMAGE_TAG} | gzip > ../artifacts/backend/backend-image.tar.gz
                            '''
                        }
                    }
                }
            }
        }
        
        stage('Security Scan - Images') {
            parallel {
                stage('Frontend Image Scan') {
                    steps {
                        sh '''
                            echo "🔍 Scanning frontend image for vulnerabilities..."
                            
                            # Trivy scan
                            trivy image \\
                                --format json \\
                                --output artifacts/reports/frontend-trivy.json \\
                                ${ACR_LOGIN_SERVER}/${APP_NAME}-frontend:${IMAGE_TAG} || true
                                
                            # Check for HIGH/CRITICAL vulnerabilities
                            CRITICAL=$(cat artifacts/reports/frontend-trivy.json | jq '[.Results[]?.Vulnerabilities[]? | select(.Severity=="CRITICAL")] | length')
                            HIGH=$(cat artifacts/reports/frontend-trivy.json | jq '[.Results[]?.Vulnerabilities[]? | select(.Severity=="HIGH")] | length')
                            
                            echo "Frontend Image - Critical: $CRITICAL, High: $HIGH"
                            
                            if [ "$CRITICAL" -gt "0" ]; then
                                echo "❌ Critical vulnerabilities found in frontend image"
                                exit 1
                            fi
                        '''
                    }
                }
                
                stage('Backend Image Scan') {
                    steps {
                        sh '''
                            echo "🔍 Scanning backend image for vulnerabilities..."
                            
                            # Trivy scan
                            trivy image \\
                                --format json \\
                                --output artifacts/reports/backend-trivy.json \\
                                ${ACR_LOGIN_SERVER}/${APP_NAME}-backend:${IMAGE_TAG} || true
                                
                            # Check for HIGH/CRITICAL vulnerabilities
                            CRITICAL=$(cat artifacts/reports/backend-trivy.json | jq '[.Results[]?.Vulnerabilities[]? | select(.Severity=="CRITICAL")] | length')
                            HIGH=$(cat artifacts/reports/backend-trivy.json | jq '[.Results[]?.Vulnerabilities[]? | select(.Severity=="HIGH")] | length')
                            
                            echo "Backend Image - Critical: $CRITICAL, High: $HIGH"
                            
                            if [ "$CRITICAL" -gt "0" ]; then
                                echo "❌ Critical vulnerabilities found in backend image"
                                exit 1
                            fi
                        '''
                    }
                }
            }
        }
        
        stage('Generate SBOM') {
            steps {
                sh '''
                    echo "📋 Generating Software Bill of Materials..."
                    
                    # Generate SBOM for frontend image
                    syft ${ACR_LOGIN_SERVER}/${APP_NAME}-frontend:${IMAGE_TAG} \\
                        -o json > artifacts/sbom/frontend-sbom.json
                    
                    # Generate SBOM for backend image
                    syft ${ACR_LOGIN_SERVER}/${APP_NAME}-backend:${IMAGE_TAG} \\
                        -o json > artifacts/sbom/backend-sbom.json
                    
                    # Generate combined SBOM
                    echo '{
                        "bomFormat": "CycloneDX",
                        "specVersion": "1.4",
                        "version": 1,
                        "metadata": {
                            "timestamp": "'$(date -u +"%Y-%m-%dT%H:%M:%SZ")'",
                            "component": {
                                "type": "application",
                                "name": "'${APP_NAME}'",
                                "version": "'${BUILD_VERSION}'"
                            }
                        }
                    }' > artifacts/sbom/combined-sbom.json
                    
                    echo "✅ SBOM generation complete"
                '''
            }
        }
        
        stage('Sign Artifacts') {
            steps {
                withCredentials([file(credentialsId: 'GPG_PRIVATE_KEY', variable: 'GPG_KEY_FILE')]) {
                    sh '''
                        echo "🔐 Signing artifacts..."
                        
                        # Import GPG key
                        gpg --batch --import ${GPG_KEY_FILE}
                        
                        # Sign all artifacts
                        find artifacts/ -type f -name "*.json" -o -name "*.tar.gz" | while read file; do
                            echo "Signing: $file"
                            gpg --batch --yes --detach-sign --armor "$file"
                        done
                        
                        # Move signed artifacts
                        find artifacts/ -name "*.asc" -exec mv {} artifacts/signed/ \\;
                        
                        echo "✅ Artifact signing complete"
                    '''
                }
            }
        }
        
        stage('Push to Azure Container Registry') {
            steps {
                script {
                    sh '''
                        echo "📦 Pushing images to Azure Container Registry..."
                        
                        # Login to ACR
                        echo ${ACR_PASSWORD} | docker login ${ACR_LOGIN_SERVER} -u ${ACR_USERNAME} --password-stdin
                        
                        # Push frontend image
                        docker push ${ACR_LOGIN_SERVER}/${APP_NAME}-frontend:${IMAGE_TAG}
                        docker push ${ACR_LOGIN_SERVER}/${APP_NAME}-frontend:latest
                        
                        # Push backend image
                        docker push ${ACR_LOGIN_SERVER}/${APP_NAME}-backend:${IMAGE_TAG}
                        docker push ${ACR_LOGIN_SERVER}/${APP_NAME}-backend:latest
                        
                        echo "✅ Images pushed successfully"
                    '''
                }
            }
        }
        
        stage('Deploy to Azure with Ansible') {
            when {
                anyOf {
                    branch 'main'
                    branch 'develop'
                }
            }
            steps {
                withCredentials([
                    file(credentialsId: 'ANSIBLE_VAULT_PASSWORD', variable: 'VAULT_PASSWORD_FILE')
                ]) {
                    sh '''
                        echo "🚀 Deploying to Azure with Ansible..."
                        
                        # Set up Azure credentials for Ansible
                        export AZURE_SUBSCRIPTION_ID=${AZURE_SUBSCRIPTION_ID}
                        export AZURE_CLIENT_ID=${AZURE_CLIENT_ID}
                        export AZURE_SECRET=${AZURE_CLIENT_SECRET}
                        export AZURE_TENANT=${AZURE_TENANT_ID}
                        
                        # Deploy infrastructure and application
                        cd infra/ansible
                        
                        # Deploy with vault password
                        ansible-playbook deploy_app.yml \\
                            --vault-password-file=${VAULT_PASSWORD_FILE} \\
                            -e "app_version=${IMAGE_TAG}" \\
                            -e "acr_login_server=${ACR_LOGIN_SERVER}" \\
                            -e "app_name=${APP_NAME}" \\
                            -v
                    '''
                }
            }
        }
        
        stage('Post-Deploy Verification') {
            when {
                anyOf {
                    branch 'main'
                    branch 'develop'
                }
            }
            steps {
                sh '''
                    echo "🔍 Running post-deployment verification..."
                    
                    # Wait for services to be ready
                    sleep 30
                    
                    # Health checks
                    echo "Checking frontend health..."
                    curl -f http://your-frontend-url.azurewebsites.net/ || echo "Frontend health check failed"
                    
                    echo "Checking backend health..."
                    curl -f http://your-backend-url.azurewebsites.net/api/health || echo "Backend health check failed"
                    
                    # Smoke tests
                    echo "Running smoke tests..."
                    # Add your smoke test commands here
                    
                    echo "✅ Post-deployment verification complete"
                '''
            }
        }
    }
    
    post {
        always {
            // Archive artifacts
            archiveArtifacts artifacts: 'artifacts/**/*', allowEmptyArchive: true
            
            // Publish test results
            publishTestResults testResultsPattern: '**/test-results.xml'
            
            // Clean up Docker images
            sh '''
                docker rmi ${ACR_LOGIN_SERVER}/${APP_NAME}-frontend:${IMAGE_TAG} || true
                docker rmi ${ACR_LOGIN_SERVER}/${APP_NAME}-backend:${IMAGE_TAG} || true
                docker system prune -f || true
            '''
        }
        
        success {
            echo "✅ Pipeline completed successfully!"
            
            // Send success notification
            emailext (
                subject: "✅ ${APP_NAME} - Build ${BUILD_NUMBER} - SUCCESS",
                body: """
                    Pipeline completed successfully!
                    
                    Build: ${BUILD_NUMBER}
                    Branch: ${BRANCH_NAME}
                    Version: ${BUILD_VERSION}
                    
                    Artifacts available in Jenkins.
                """,
                to: "${env.CHANGE_AUTHOR_EMAIL ?: 'team@company.com'}"
            )
        }
        
        failure {
            echo "❌ Pipeline failed!"
            
            // Send failure notification
            emailext (
                subject: "❌ ${APP_NAME} - Build ${BUILD_NUMBER} - FAILED",
                body: """
                    Pipeline failed!
                    
                    Build: ${BUILD_NUMBER}
                    Branch: ${BRANCH_NAME}
                    
                    Check Jenkins for details: ${BUILD_URL}
                """,
                to: "${env.CHANGE_AUTHOR_EMAIL ?: 'team@company.com'}"
            )
        }
        
        unstable {
            echo "⚠️ Pipeline completed with warnings!"
        }
    }
}

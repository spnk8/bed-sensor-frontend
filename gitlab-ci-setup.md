# GitLab CI/CD Variables Setup

ตั้งค่า Variables ใน GitLab Repository:
**Settings > CI/CD > Variables**

## Required Variables:

### SSH Deployment Variables:
```
STAGING_SSH_PRIVATE_KEY     = [SSH Private Key for staging server]
STAGING_HOST               = staging.your-domain.com
STAGING_USER               = deploy-user
STAGING_PATH               = /var/www/html/staging

PRODUCTION_SSH_PRIVATE_KEY = [SSH Private Key for production server]  
PRODUCTION_HOST            = your-domain.com
PRODUCTION_USER            = deploy-user
PRODUCTION_PATH            = /var/www/html/production
```

### Netlify Deployment Variables:
```
NETLIFY_AUTH_TOKEN         = [Netlify Personal Access Token]
NETLIFY_SITE_ID           = [Your Netlify Site ID]
```

### Vercel Deployment Variables:
```
VERCEL_TOKEN              = [Vercel Token]
VERCEL_ORG_ID             = [Vercel Organization ID]
VERCEL_PROJECT_ID         = [Vercel Project ID]
```

### Docker Registry Variables:
```
CI_REGISTRY               = registry.gitlab.com
CI_REGISTRY_USER          = gitlab-ci-token
CI_REGISTRY_PASSWORD      = $CI_JOB_TOKEN (automatic)
CI_REGISTRY_IMAGE         = registry.gitlab.com/your-group/your-project
```

## Setup Instructions:

### 1. SSH Deployment Setup:
```bash
# Generate SSH key pair
ssh-keygen -t rsa -b 4096 -C "gitlab-ci@your-domain.com"

# Add public key to server
ssh-copy-id deploy-user@your-server.com

# Add private key to GitLab Variables
cat ~/.ssh/id_rsa | pbcopy
```

### 2. Netlify Setup:
```bash
# Go to Netlify Dashboard
# User Settings > Applications > Personal Access Tokens
# Create new token

# Get Site ID from Site Settings > General > Site Details
```

### 3. Vercel Setup:
```bash
# Install Vercel CLI
npm i -g vercel

# Login and get token
vercel login
vercel --token

# Get project details
vercel ls
```

## Pipeline Stages:

1. **Test Stage**: Run linting and tests
2. **Build Stage**: Build Quasar application 
3. **Deploy Stage**: Deploy to staging/production

## Manual Deployment:
- Staging: Auto-trigger on `develop` branch (manual approval)
- Production: Auto-trigger on `main` branch (manual approval)

## Branch Strategy:
- `main`: Production deployment
- `develop`: Staging deployment  
- `feature/*`: Testing only

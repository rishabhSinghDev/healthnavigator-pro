# 🔄 Git Push Guide - HealthNavigator Pro

## Quick Push Commands

### 1. Check Current Status
```bash
git status
```

### 2. Add All Changes
```bash
git add .
```

### 3. Commit with Message
```bash
git commit -m "feat: Complete backend integration with .NET Core API

- Add .NET Core backend with JWT authentication
- Implement AI voice call service with mock responses
- Add pre-certification with ICD/CPT code mapping
- Integrate all Angular components with backend API
- Add HttpClientModule and fix component errors
- Implement member and provider dashboards
- Add real-time vitals monitoring
- Complete appointment booking workflow
- Ready for hackathon demo"
```

### 4. Push to GitHub
```bash
git push origin main
```

Or if your branch is named differently:
```bash
git push origin master
```

## Alternative: Single Command
```bash
git add . && git commit -m "feat: Complete hackathon demo with full backend integration" && git push origin main
```

## If You Need to Set Remote
If you haven't set up the remote yet:
```bash
# Check current remote
git remote -v

# Add remote if not present
git remote add origin https://github.com/YOUR_USERNAME/healthnavigator-pro.git

# Or update existing remote
git remote set-url origin https://github.com/YOUR_USERNAME/healthnavigator-pro.git
```

## Files Being Pushed

### Backend Files
- `/backend/*.cs` - All C# controllers and models
- `/backend/*.csproj` - Project configuration
- `/backend/Program.cs` - Application entry point
- `/backend/appsettings.json` - Configuration

### Frontend Updates
- `/ui/src/app/app.module.ts` - Added HttpClientModule
- `/ui/src/app/services/api.service.ts` - API integration
- `/ui/src/app/pages/login/` - Updated login component
- `/ui/src/app/pages/provider-dashboard/` - Pre-cert functionality
- `/ui/src/app/modules/autonav/pages/search/` - Fixed booking
- `/ui/src/app/modules/precover/pages/dashboard/` - Backend integration

### Documentation
- `README.md` - Project documentation
- `BACKEND_API_TEST.md` - API testing guide
- `HACKATHON_DEMO_GUIDE.md` - Demo instructions
- `INTEGRATION_STATUS.md` - Integration status
- `FINAL_STATUS.md` - Final checklist
- `GIT_SETUP_GUIDE.md` - Git setup instructions

## Check Before Pushing

✅ Backend compiles: `cd backend && dotnet build`
✅ Frontend compiles: `cd ui && npm run build`
✅ No sensitive data in code
✅ .env files in .gitignore
✅ node_modules in .gitignore

## Troubleshooting

### Issue: "Permission denied"
```bash
# Use SSH instead of HTTPS
git remote set-url origin git@github.com:YOUR_USERNAME/healthnavigator-pro.git
```

### Issue: "Updates were rejected"
```bash
# Pull latest changes first
git pull origin main --rebase
git push origin main
```

### Issue: Large files
```bash
# Check file sizes
find . -type f -size +50M

# Use Git LFS for large files if needed
git lfs install
git lfs track "*.dll"
```

## Create .gitignore (if not exists)

```bash
cat > .gitignore << 'EOF'
# Node
node_modules/
npm-debug.log
.angular/

# .NET
bin/
obj/
*.user
*.suo
*.cache
*.dll
*.exe

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Logs
*.log
logs/

# Environment
.env
.env.local

# Build output
dist/
build/
EOF
```

## Verify Push Success
```bash
# After pushing, verify on GitHub
# Visit: https://github.com/YOUR_USERNAME/healthnavigator-pro

# Or check locally
git log --oneline -5
git remote show origin
```

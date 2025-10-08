# Git Setup & Push Guide

This guide will help you push your HealthNavigator Pro project to GitHub so your teammates can collaborate.

## 📋 Prerequisites

- Git installed on your system ([Download](https://git-scm.com/))
- GitHub account created
- Terminal/Command Prompt access

## 🚀 Step-by-Step Guide

### Step 1: Initialize Git Repository (if not already done)

Open terminal in your project directory:

```bash
cd /Users/rishabh.singh/Documents/Hackathon_2.0
```

Check if Git is already initialized:

```bash
git status
```

If you see "fatal: not a git repository", initialize Git:

```bash
git init
```

### Step 2: Create .gitignore File

Before committing, ensure you have a proper `.gitignore` file to exclude unnecessary files:

```bash
# Create .gitignore in the root directory
cat > .gitignore << 'EOF'
# Node modules
node_modules/
npm-debug.log
yarn-error.log

# Angular
/ui/dist/
/ui/tmp/
/ui/out-tsc/
/ui/.angular/

# IDE
.idea/
.vscode/
*.swp
*.swo
*~
.DS_Store

# Environment files
.env
.env.local
.env.*.local

# Build files
*.log
*.pid
*.seed
*.pid.lock

# Testing
/ui/coverage/
.nyc_output/

# Misc
.cache/
EOF
```

### Step 3: Add All Files to Git

```bash
# Add all files
git add .

# Check what will be committed
git status
```

You should see files like:
- README.md
- PROJECT_CONTEXT.md
- GIT_SETUP_GUIDE.md
- ui/ directory
- And other project files

### Step 4: Make Your First Commit

```bash
git commit -m "Initial commit: HealthNavigator Pro MVP complete with Member and Provider portals"
```

### Step 5: Create a New Repository on GitHub

1. Go to [GitHub](https://github.com)
2. Click the **"+"** icon in the top right
3. Select **"New repository"**
4. Fill in the details:
   - **Repository name**: `healthnavigator-pro` (or your preferred name)
   - **Description**: "AI-Powered Healthcare Platform with Member Portal, Provider Search, and Provider Management"
   - **Visibility**: Choose Public or Private
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
5. Click **"Create repository"**

### Step 6: Connect Your Local Repository to GitHub

GitHub will show you commands. Use the "push an existing repository" section:

```bash
# Add the remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/healthnavigator-pro.git

# Verify the remote was added
git remote -v
```

### Step 7: Push to GitHub

```bash
# Push your code to GitHub
git push -u origin main
```

If you get an error about "master" vs "main", rename your branch:

```bash
git branch -M main
git push -u origin main
```

### Step 8: Verify on GitHub

1. Go to your repository URL: `https://github.com/YOUR_USERNAME/healthnavigator-pro`
2. You should see all your files
3. README.md will be displayed on the homepage

---

## 👥 For Your Teammates

Once you've pushed the code, share this with your teammates:

### Cloning the Repository

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/healthnavigator-pro.git

# Navigate into the project
cd healthnavigator-pro

# Navigate to the UI directory
cd ui

# Install dependencies
npm install

# Start the development server
ng serve
```

### Setting Up Their Environment

1. **Install Node.js**: [Download](https://nodejs.org/) (v18 or higher)
2. **Install Angular CLI**:
   ```bash
   npm install -g @angular/cli
   ```
3. **Clone the repository** (as shown above)
4. **Install dependencies**: `npm install` in the `ui` directory
5. **Start the server**: `ng serve`
6. **Access the app**: http://localhost:4200

### Login Credentials
- **Member**: `member123` / `memberpassword`
- **Provider**: `provider123` / `providerpassword`

---

## 🔄 Daily Git Workflow for Team

### Before Starting Work

```bash
# Pull latest changes
git pull origin main
```

### While Working

```bash
# Check status frequently
git status

# Add specific files
git add path/to/file

# Or add all changes
git add .

# Commit with descriptive message
git commit -m "Add feature: patient vitals chart"
```

### After Completing a Feature

```bash
# Push your changes
git push origin main
```

### Working on Features (Recommended)

```bash
# Create a new branch for your feature
git checkout -b feature/your-feature-name

# Make your changes and commit
git add .
git commit -m "Implement your feature"

# Push the branch
git push origin feature/your-feature-name

# Create a Pull Request on GitHub
# After review and approval, merge to main
```

---

## 🔧 Common Git Commands

### Checking Status
```bash
git status                    # See what's changed
git log                       # View commit history
git log --oneline            # Compact commit history
```

### Undoing Changes
```bash
git checkout -- filename     # Discard changes in a file
git reset HEAD filename      # Unstage a file
git reset --hard HEAD        # Discard all local changes (careful!)
```

### Branch Management
```bash
git branch                   # List branches
git branch feature-name      # Create new branch
git checkout feature-name    # Switch to branch
git checkout -b feature-name # Create and switch to branch
git branch -d feature-name   # Delete branch
```

### Syncing with Remote
```bash
git fetch origin            # Fetch changes without merging
git pull origin main        # Fetch and merge changes
git push origin main        # Push your changes
```

### Resolving Conflicts
```bash
# If you get merge conflicts:
1. Open the conflicted files
2. Look for <<<<<<< HEAD markers
3. Resolve the conflicts manually
4. Remove the conflict markers
5. git add <resolved-files>
6. git commit -m "Resolve merge conflicts"
7. git push origin main
```

---

## 🛡️ Best Practices

### Commit Messages
- Use present tense: "Add feature" not "Added feature"
- Be descriptive: "Add patient vitals monitoring chart" not "Update component"
- Reference issues: "Fix #123: Resolve login bug"

### What to Commit
✅ **DO commit:**
- Source code
- Configuration files
- Documentation
- Package.json (dependencies list)

❌ **DON'T commit:**
- node_modules/ (too large, installed via npm)
- Build artifacts (dist/, .angular/)
- IDE settings (.vscode/, .idea/)
- Environment secrets (.env files)
- Log files

### Branch Strategy
- `main`: Production-ready code
- `develop`: Integration branch (optional)
- `feature/*`: New features
- `bugfix/*`: Bug fixes
- `hotfix/*`: Urgent fixes

---

## 🚨 Troubleshooting

### "Permission denied (publickey)"
```bash
# Generate SSH key
ssh-keygen -t ed25519 -C "your_email@example.com"

# Add to SSH agent
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519

# Copy public key
cat ~/.ssh/id_ed25519.pub

# Add to GitHub: Settings → SSH and GPG keys → New SSH key
```

### "Repository not found"
- Check the repository URL
- Ensure you have access to the repository
- Verify your GitHub username in the URL

### "Failed to push some refs"
```bash
# Pull first, then push
git pull origin main --rebase
git push origin main
```

### Large Files Error
```bash
# If you accidentally committed large files:
git rm --cached path/to/large/file
git commit -m "Remove large file"
git push origin main
```

---

## 📞 Need Help?

- **Git Documentation**: https://git-scm.com/doc
- **GitHub Guides**: https://guides.github.com/
- **Git Cheat Sheet**: https://education.github.com/git-cheat-sheet-education.pdf

---

## ✅ Checklist for First Push

- [ ] Git installed and configured
- [ ] .gitignore file created
- [ ] All files added to Git
- [ ] Initial commit made
- [ ] GitHub repository created
- [ ] Remote origin added
- [ ] Code pushed to GitHub
- [ ] Repository URL shared with team
- [ ] README.md visible on GitHub
- [ ] Teammates can clone and run the project

---

**Once completed, your team can collaborate seamlessly on the project!** 🎉

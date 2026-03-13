#!/bin/bash

echo "========================================"
echo "AdminHub Frontend - Git Check-in Script"
echo "========================================"
echo

# Check if we're in a git repository
if ! git status >/dev/null 2>&1; then
    echo "❌ Not a git repository!"
    echo "Please run this script from a git repository directory."
    exit 1
fi

echo "Current branch:"
git branch --show-current
echo

echo "Current status:"
git status --short
echo

# Check if there are any changes to commit
if git diff --quiet && git diff --cached --quiet; then
    echo "ℹ️  No changes to commit."
    echo "Working directory is clean."
    exit 0
fi

echo "========================================"
echo "Step 1: Adding Changes"
echo "========================================"
echo

echo "Adding all changes..."
git add .

if [ $? -ne 0 ]; then
    echo "❌ Failed to add changes!"
    exit 1
fi

echo "✅ Changes added successfully!"
echo

echo "========================================"
echo "Step 2: Commit Message"
echo "========================================"
echo

read -p "Enter commit message: " commit_message
if [ -z "$commit_message" ]; then
    echo "❌ Commit message cannot be empty!"
    exit 1
fi

echo
echo "Committing changes with message: \"$commit_message\""
git commit -m "$commit_message"

if [ $? -ne 0 ]; then
    echo "❌ Failed to commit changes!"
    exit 1
fi

echo "✅ Changes committed successfully!"
echo

echo "========================================"
echo "Step 3: Push to Remote"
echo "========================================"
echo

read -p "Push to remote? (y/n): " push_remote
if [ "$push_remote" = "y" ] || [ "$push_remote" = "Y" ]; then
    echo
    echo "Pushing to remote repository..."
    git push
    
    if [ $? -ne 0 ]; then
        echo "❌ Failed to push to remote!"
        echo "Please check your remote configuration and try again."
        exit 1
    fi
    
    echo "✅ Successfully pushed to remote!"
else
    echo "ℹ️  Skipping push to remote."
fi

echo
echo "========================================"
echo "✅ Check-in completed successfully!"
echo "========================================"
echo

echo "Summary:"
echo "  - Changes added: ✅"
echo "  - Changes committed: ✅"
if [ "$push_remote" = "y" ] || [ "$push_remote" = "Y" ]; then
    echo "  - Changes pushed: ✅"
else
    echo "  - Changes pushed: ⏭️  Skipped"
fi

echo
echo "Current status:"
git status --short

echo

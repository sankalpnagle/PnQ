@echo off
echo ========================================
echo AdminHub Frontend - Git Check-in Script
echo ========================================
echo.

REM Check if we're in a git repository
git status >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Not a git repository!
    echo Please run this script from a git repository directory.
    pause
    exit /b 1
)

echo Current branch:
git branch --show-current
echo.

echo Current status:
git status --short
echo.

REM Check if there are any changes to commit
git diff --quiet
if %ERRORLEVEL% EQU 0 (
    git diff --cached --quiet
    if %ERRORLEVEL% EQU 0 (
        echo ℹ️  No changes to commit.
        echo Working directory is clean.
        pause
        exit /b 0
    )
)

echo ========================================
echo Step 1: Adding Changes
echo ========================================
echo.

echo Adding all changes...
git add .

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to add changes!
    pause
    exit /b 1
)

echo ✅ Changes added successfully!
echo.

echo ========================================
echo Step 2: Commit Message
echo ========================================
echo.

set /p commit_message="Enter commit message: "
if "%commit_message%"=="" (
    echo ❌ Commit message cannot be empty!
    pause
    exit /b 1
)

echo.
echo Committing changes with message: "%commit_message%"
git commit -m "%commit_message%"

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to commit changes!
    pause
    exit /b 1
)

echo ✅ Changes committed successfully!
echo.

echo ========================================
echo Step 3: Push to Remote
echo ========================================
echo.

set /p push_remote="Push to remote? (y/n): "
if /i "%push_remote%"=="y" (
    echo.
    echo Pushing to remote repository...
    git push
    
    if %ERRORLEVEL% NEQ 0 (
        echo ❌ Failed to push to remote!
        echo Please check your remote configuration and try again.
        pause
        exit /b 1
    )
    
    echo ✅ Successfully pushed to remote!
) else (
    echo ℹ️  Skipping push to remote.
)

echo.
echo ========================================
echo ✅ Check-in completed successfully!
echo ========================================
echo.

echo Summary:
echo   - Changes added: ✅
echo   - Changes committed: ✅
if /i "%push_remote%"=="y" (
    echo   - Changes pushed: ✅
) else (
    echo   - Changes pushed: ⏭️  Skipped
)

echo.
echo Current status:
git status --short

echo.
pause

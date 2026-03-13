@echo off
echo ========================================
echo AdminHub Frontend - Run Docker Container
echo ========================================
echo.

REM Read version from file
if not exist version.txt (
    echo Creating version.txt with initial version 1.0.0
    echo 1.0.0 > version.txt
)

set /p IMAGE_TAG=<version.txt
set IMAGE_NAME=adminfrontend
set FULL_IMAGE_NAME=%IMAGE_NAME%:%IMAGE_TAG%

REM Docker Hub settings
set DOCKERHUB_USERNAME=kumarpnq
set DOCKERHUB_REPO=%DOCKERHUB_USERNAME%/adminfrontend

echo Current version: %IMAGE_TAG%
echo.

REM Stop and remove existing containers
echo Stopping existing containers...
docker stop adminfrontend 2>nul
docker rm adminfrontend 2>nul

REM Check for any container using port 3000
echo Checking for containers using port 3000...
for /f "tokens=1" %%i in ('docker ps -q --filter "publish=3000" 2^>nul') do (
    echo Found container using port 3000: %%i
    docker stop %%i 2>nul
    docker rm %%i 2>nul
    echo Stopped and removed container %%i
)

echo.
echo ========================================
echo Step 1: Pulling Latest Image
echo ========================================
echo.

echo Pulling latest image from Docker Hub...
docker pull %DOCKERHUB_REPO%:%IMAGE_TAG%
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to pull image!
    echo Please check if the image exists and you have access.
    pause
    exit /b 1
)

echo ✅ Image pulled successfully!
echo.

echo ========================================
echo Step 2: Running Container
echo ========================================
echo.

echo Starting container with the following configuration:
echo   - Image: %DOCKERHUB_REPO%:%IMAGE_TAG%
echo   - Container Name: adminfrontend
echo   - Port: 3000:3000
echo   - Environment: .env
echo.

REM Run the container
docker run -d ^
    --name adminfrontend ^
    --restart unless-stopped ^
    -p 3000:3000 ^
    --env-file .env ^
    %DOCKERHUB_REPO%:%IMAGE_TAG%

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to start container!
    echo Please check the error messages above.
    pause
    exit /b 1
)

echo.
echo ✅ Container started successfully!
echo.

echo ========================================
echo Container Status
echo ========================================
echo.

docker ps --filter "name=adminfrontend"

echo.
echo ========================================
echo ✅ AdminHub Frontend is now running!
echo ========================================
echo.
echo Access the frontend at: http://localhost:3000
echo.
echo To view logs: docker logs adminfrontend
echo To stop: docker stop adminfrontend
echo To restart: docker restart adminfrontend
echo.

pause

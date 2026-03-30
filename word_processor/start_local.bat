@echo off
title Word Processor [port 8080]
cd /d "%~dp0"

echo.
echo  ── Word Processor (Local Dev) ───────────────────────────
echo.

:: ── Option 1: use system Maven if available ──────────────────
where mvn >nul 2>&1
if %errorlevel% equ 0 (
    echo  [INFO] Using system Maven (mvn)
    call mvn spring-boot:run
    goto :done
)

:: ── Option 2: fix and use Maven Wrapper ──────────────────────
echo  [INFO] System Maven not found. Setting up Maven Wrapper...

if not exist ".mvn\wrapper\" mkdir ".mvn\wrapper"

:: Write maven-wrapper.properties if missing
if not exist ".mvn\wrapper\maven-wrapper.properties" (
    echo  Writing maven-wrapper.properties...
    (
        echo distributionUrl=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.9/apache-maven-3.9.9-bin.zip
        echo wrapperUrl=https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.3.2/maven-wrapper-3.3.2.jar
    ) > ".mvn\wrapper\maven-wrapper.properties"
)

:: Download maven-wrapper.jar if missing
if not exist ".mvn\wrapper\maven-wrapper.jar" (
    echo  Downloading maven-wrapper.jar (one-time download)...
    powershell -NoProfile -Command "Invoke-WebRequest -Uri 'https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.3.2/maven-wrapper-3.3.2.jar' -OutFile '.mvn\wrapper\maven-wrapper.jar'" 2>nul
)

if exist ".mvn\wrapper\maven-wrapper.jar" (
    echo  [INFO] Using Maven Wrapper (mvnw.cmd)
    call mvnw.cmd spring-boot:run
    goto :done
)

:: ── Option 3: try pre-built JAR ──────────────────────────────
for /f "delims=" %%f in ('dir /s /b "target\*.jar" 2^>nul') do (
    echo  [INFO] Running pre-built JAR: %%f
    java -jar "%%f"
    goto :done
)

:: ── Nothing worked ───────────────────────────────────────────
echo.
echo  [WARN] Word Processor could not start.
echo         This service is OPTIONAL - the main app works without it.
echo.
echo  To enable it, install Maven: https://maven.apache.org/download.cgi
echo  and ensure JAVA_HOME and PATH are set correctly.
echo.

:done
pause

@echo off
for /f "tokens=*" %%a in ('gh auth token') do set GITHUB_PERSONAL_ACCESS_TOKEN=%%a
if "%GITHUB_PERSONAL_ACCESS_TOKEN%"=="" (
    echo ERROR: Could not retrieve GitHub token from gh CLI. Run "gh auth login" first. >&2
    exit /b 1
)
npx -y @modelcontextprotocol/server-github %*

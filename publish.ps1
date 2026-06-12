$ErrorActionPreference = "Stop"

$logPath = Join-Path $PSScriptRoot "publish-log.txt"
Start-Transcript -Path $logPath -Force | Out-Null

try {
  Write-Host "Publishing tech blog to GitHub..." -ForegroundColor Cyan
  Write-Host "Working directory: $PSScriptRoot"
  Set-Location $PSScriptRoot

  Write-Host ""
  Write-Host "Local Git status:" -ForegroundColor Cyan
  git status -sb

  Write-Host ""
  Write-Host "Remote:" -ForegroundColor Cyan
  git remote -v

  Write-Host ""
  Write-Host "Pushing to GitHub..." -ForegroundColor Cyan
  git push -u origin main

  Write-Host ""
  Write-Host "Checking remote branch..." -ForegroundColor Cyan
  git ls-remote --heads origin main

  Write-Host ""
  Write-Host "Repository:" -ForegroundColor Green
  Write-Host "https://github.com/Shanfeng666/tech-blog"
  Write-Host ""
  Write-Host "Pages URL:" -ForegroundColor Green
  Write-Host "https://shanfeng666.github.io/tech-blog/"
  Write-Host ""
  Write-Host "If the Pages URL is not ready yet, wait 1-3 minutes and refresh." -ForegroundColor Yellow
}
catch {
  Write-Host ""
  Write-Host "Publish failed." -ForegroundColor Red
  Write-Host $_.Exception.Message -ForegroundColor Red
  Write-Host ""
  Write-Host "Common fix: run this script in a normal PowerShell window and complete the GitHub login prompt." -ForegroundColor Yellow
  Write-Host "Log file: $logPath" -ForegroundColor Yellow
  throw
}
finally {
  Stop-Transcript | Out-Null
}

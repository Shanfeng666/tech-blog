$ErrorActionPreference = "Stop"

$logPath = Join-Path $PSScriptRoot "publish-log.txt"
Start-Transcript -Path $logPath -Force | Out-Null

function Invoke-Git {
  param(
    [Parameter(ValueFromRemainingArguments = $true)]
    [string[]]$Arguments
  )

  & git @Arguments
  if ($LASTEXITCODE -ne 0) {
    throw "git $($Arguments -join ' ') failed with exit code $LASTEXITCODE"
  }
}

try {
  Write-Host "Publishing tech blog to GitHub..." -ForegroundColor Cyan
  Write-Host "Working directory: $PSScriptRoot"
  Set-Location $PSScriptRoot

  $safePath = $PSScriptRoot.Replace("\", "/")
  Write-Host ""
  Write-Host "Trusting repository directory for this Windows user:" -ForegroundColor Cyan
  Write-Host $safePath
  Invoke-Git config --global --add safe.directory $safePath

  Write-Host ""
  Write-Host "Local Git status:" -ForegroundColor Cyan
  Invoke-Git status -sb

  Write-Host ""
  Write-Host "Remote:" -ForegroundColor Cyan
  Invoke-Git remote -v

  Write-Host ""
  Write-Host "Pushing to GitHub..." -ForegroundColor Cyan
  Invoke-Git push -u origin main

  Write-Host ""
  Write-Host "Checking remote branch..." -ForegroundColor Cyan
  Invoke-Git ls-remote --heads origin main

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

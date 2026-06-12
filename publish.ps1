$ErrorActionPreference = "Stop"

Write-Host "Publishing tech blog to GitHub..." -ForegroundColor Cyan
git status -sb
git push -u origin main

Write-Host ""
Write-Host "Repository:" -ForegroundColor Green
Write-Host "https://github.com/Shanfeng666/tech-blog"
Write-Host ""
Write-Host "Pages URL:" -ForegroundColor Green
Write-Host "https://shanfeng666.github.io/tech-blog/"
Write-Host ""
Write-Host "If the Pages URL is not ready yet, wait 1-3 minutes and refresh." -ForegroundColor Yellow

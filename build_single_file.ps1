# SULREBETA Single File Builder (PowerShell)
Write-Host "👑 SULREBETA - Single File Builder" -ForegroundColor Yellow
Write-Host "=" * 50

$baseDir = $PSScriptRoot
$outputFile = Join-Path $baseDir "sulrebeta-standalone.html"

Write-Host "🔨 SULREBETA 단일 파일 빌드 시작..." -ForegroundColor Green
Write-Host "📁 작업 디렉토리: $baseDir"

# 파일 경로들
$htmlFile = Join-Path $baseDir "index.html"
$cssFile = Join-Path $baseDir "styles.css"
$jsFiles = @(
    "tlv-parser.js",
    "oid-database.js", 
    "examples.js",
    "app.js"
)

# HTML 파일 읽기
Write-Host "📄 HTML 파일 읽는 중..." -ForegroundColor Cyan
if (-not (Test-Path $htmlFile)) {
    Write-Host "❌ index.html 파일을 찾을 수 없습니다." -ForegroundColor Red
    Read-Host "아무 키나 누르세요"
    exit 1
}

$html = Get-Content $htmlFile -Raw -Encoding UTF8

# CSS 파일 읽기
Write-Host "🎨 CSS 파일 읽는 중..." -ForegroundColor Cyan
$css = ""
if (Test-Path $cssFile) {
    $css = Get-Content $cssFile -Raw -Encoding UTF8
    Write-Host "✅ CSS 읽기 완료: $($css.Length) 문자" -ForegroundColor Green
} else {
    Write-Host "⚠️  styles.css 파일을 찾을 수 없습니다." -ForegroundColor Yellow
}

# JavaScript 파일들 합치기
Write-Host "📜 JavaScript 파일들 읽는 중..." -ForegroundColor Cyan
$combinedJs = ""

foreach ($jsFileName in $jsFiles) {
    $jsPath = Join-Path $baseDir $jsFileName
    Write-Host "   - $jsFileName" -ForegroundColor Gray
    
    if (Test-Path $jsPath) {
        $jsContent = Get-Content $jsPath -Raw -Encoding UTF8
        $combinedJs += "`n`n// ========== $jsFileName ==========`n"
        $combinedJs += $jsContent
        Write-Host "     ✅ 추가됨" -ForegroundColor Green
    } else {
        Write-Host "     ⚠️  파일을 찾을 수 없습니다." -ForegroundColor Yellow
    }
}

Write-Host "✅ JavaScript 합치기 완료: $($combinedJs.Length) 문자" -ForegroundColor Green

# HTML에서 외부 링크 제거 및 인라인 삽입
Write-Host "🔗 외부 링크를 인라인으로 변환 중..." -ForegroundColor Cyan

# CSS 링크를 인라인으로 교체
if ($css -ne "") {
    $cssTag = "<style>`n$css`n</style>"
    $html = $html -replace '<link rel="stylesheet" href="styles.css">', $cssTag
}

# JavaScript 파일들을 인라인으로 교체
if ($combinedJs -ne "") {
    # script 태그들 제거
    $html = $html -replace '<script src="tlv-parser.js"></script>', ''
    $html = $html -replace '<script src="oid-database.js"></script>', ''
    $html = $html -replace '<script src="examples.js"></script>', ''
    $html = $html -replace '<script src="app.js"></script>', ''
    
    # 마지막에 합쳐진 JavaScript 추가
    $jsTag = "<script>`n$combinedJs`n</script>"
    $html = $html -replace '</body>', "$jsTag`n</body>"
}

# 빌드 정보 추가
$buildTime = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
$buildInfo = "`n<!-- SULREBETA Standalone Version - Generated on: $buildTime -->"
$html = $html -replace '<head>', "<head>$buildInfo"

# 파일 저장
Write-Host "💾 단일 파일 생성 중: sulrebeta-standalone.html" -ForegroundColor Cyan

try {
    $html | Out-File $outputFile -Encoding UTF8
    
    $fileInfo = Get-Item $outputFile
    $fileSize = $fileInfo.Length
    
    Write-Host "✅ 성공! 파일 크기: $($fileSize.ToString('N0')) bytes" -ForegroundColor Green
    Write-Host "📍 파일 위치: $($fileInfo.FullName)" -ForegroundColor Green
    
    Write-Host "`n" + "=" * 50
    Write-Host "🎉 빌드 완료!" -ForegroundColor Yellow
    Write-Host "📋 이제 'sulrebeta-standalone.html' 파일 하나만으로" -ForegroundColor White
    Write-Host "   어디서든 SULREBETA를 실행할 수 있습니다!" -ForegroundColor White
    
    # 파일 열기 옵션
    $openFile = Read-Host "`n📱 생성된 파일을 바로 열까요? (y/N)"
    if ($openFile -eq "y" -or $openFile -eq "Y") {
        Start-Process $outputFile
    }
    
} catch {
    Write-Host "❌ 파일 저장 오류: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🔧 다음에 실행하려면:" -ForegroundColor Gray
Write-Host "   .\build_single_file.ps1" -ForegroundColor Gray

Read-Host "`n⏸️  아무 키나 누르면 종료됩니다"

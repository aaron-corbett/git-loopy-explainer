$ErrorActionPreference = "Stop"
$src = Join-Path $PSScriptRoot "src"
$out = Join-Path $PSScriptRoot "index.html"
$enc = New-Object System.Text.UTF8Encoding($false)
$css = [IO.File]::ReadAllText("$src\style.css") + "`n" + [IO.File]::ReadAllText("$src\style2.css")
$js = (@("data-steps.js", "data-steps2.js", "data-subs.js", "data-sim.js", "app.js") | ForEach-Object { [IO.File]::ReadAllText("$src\$_") }) -join "`n"
if (Get-Command node -ErrorAction SilentlyContinue) {
  $tmp = Join-Path ([IO.Path]::GetTempPath()) "git-loopy-explainer-bundle.js"
  [IO.File]::WriteAllText($tmp, $js, $enc)
  node --check $tmp; $ok = $LASTEXITCODE -eq 0; Remove-Item $tmp
  if (-not $ok) { throw "JavaScript syntax error" }
}
$html = [IO.File]::ReadAllText("$src\shell.html").Replace("/*CSS*/", $css).Replace("/*JS*/", $js)
$html = $html.Replace([string][char]0xFEFF, "")
[IO.File]::WriteAllText($out, $html, $enc)
"built index.html ({0:N0} bytes)" -f (Get-Item $out).Length
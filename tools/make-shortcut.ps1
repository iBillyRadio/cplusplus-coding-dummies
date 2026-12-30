# Puts "C++ for Dummies" on the desktop and in the Start menu.
$root = Split-Path $PSScriptRoot
$node = (Get-Command node.exe -ErrorAction Stop).Source
$shell = New-Object -ComObject WScript.Shell
foreach ($place in 'Desktop', 'Programs') {
  $file = Join-Path ([Environment]::GetFolderPath($place)) 'C++ for Dummies.lnk'
  $s = $shell.CreateShortcut($file)
  $s.TargetPath = "$env:SystemRoot\System32\conhost.exe"
  $s.Arguments = "--headless `"$node`" `"$root\tools\app.mjs`""
  $s.WorkingDirectory = $root
  $s.IconLocation = "$root\public\icon.ico"
  $s.Description = 'Learn C++ as if you are 8'
  $s.Save()
  $file
}

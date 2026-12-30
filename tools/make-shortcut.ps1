# Puts "ABCplusplus" on the desktop and in the Start menu.
$root = Split-Path $PSScriptRoot
$node = (Get-Command node.exe -ErrorAction Stop).Source
$shell = New-Object -ComObject WScript.Shell
foreach ($place in 'Desktop', 'Programs') {
  $file = Join-Path ([Environment]::GetFolderPath($place)) 'ABCplusplus.lnk'
  # the app had another name before: take away its old shortcut, but only if it is ours
  $old = Join-Path ([Environment]::GetFolderPath($place)) 'C++ for Dummies.lnk'
  if ((Test-Path $old) -and $shell.CreateShortcut($old).Arguments -like '*tools\app.mjs*') { Remove-Item $old }
  $s = $shell.CreateShortcut($file)
  $s.TargetPath = "$env:SystemRoot\System32\conhost.exe"
  $s.Arguments = "--headless `"$node`" `"$root\tools\app.mjs`""
  $s.WorkingDirectory = $root
  $s.IconLocation = "$root\public\icon.ico"
  $s.Description = 'Learn C++ as if you are 8'
  $s.Save()
  $file
}

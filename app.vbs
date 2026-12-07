Option Explicit

Dim shell, fso, projectRoot, frontendUrl, backendUrl, psCommand
Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")

projectRoot = fso.GetParentFolderName(WScript.ScriptFullName)
frontendUrl = "http://127.0.0.1:5180"
backendUrl = "http://127.0.0.1:5010/api/health"

If Not fso.FileExists(projectRoot & "\package.json") Then
  MsgBox "This launcher must stay inside the E-Learning-Website project folder.", vbCritical, "LearnHub Launcher"
  WScript.Quit 1
End If

Function PsQuote(value)
  PsQuote = "'" & Replace(value, "'", "''") & "'"
End Function

psCommand = "$root = " & PsQuote(projectRoot) & "; " & _
  "Set-Location -LiteralPath $root; " & _
  "$backend = '" & backendUrl & "'; " & _
  "$frontend = '" & frontendUrl & "'; " & _
  "function Test-Url($url) { try { $r = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 2; return ($r.StatusCode -ge 200 -and $r.StatusCode -lt 500) } catch { return $false } }; " & _
  "if (-not (Test-Url $backend)) { Start-Process -FilePath 'npm.cmd' -ArgumentList @('--workspace','server','run','dev') -WorkingDirectory $root -WindowStyle Hidden }; " & _
  "if (-not (Test-Url $frontend)) { Start-Process -FilePath 'npm.cmd' -ArgumentList @('--workspace','client','run','dev') -WorkingDirectory $root -WindowStyle Hidden }; " & _
  "for ($i = 0; $i -lt 25; $i++) { if (Test-Url $frontend) { break }; Start-Sleep -Seconds 1 }; " & _
  "Start-Process $frontend"

shell.Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -Command " & Chr(34) & psCommand & Chr(34), 0, False
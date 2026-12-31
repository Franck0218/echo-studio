$ErrorActionPreference = 'Stop'
$root = 'C:\Users\39838\Desktop\phonetics-trainer'
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add('http://localhost:8080/')
$listener.Start()
Write-Output 'HTTP server running at http://localhost:8080/'
try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    try {
      $path = $ctx.Request.Url.AbsolutePath
      if ($path -eq '/') { $path = '/index.html' }
      $file = Join-Path $root ($path.TrimStart('/') -replace '/', '\')
      if ((Test-Path $file -PathType Leaf) -and (([IO.FileInfo]$file).FullName.StartsWith($root))) {
        $bytes = [IO.File]::ReadAllBytes($file)
        $ext = [IO.Path]::GetExtension($file).ToLower()
        $mimeMap = @{
          '.html' = 'text/html; charset=utf-8'
          '.js'   = 'application/javascript; charset=utf-8'
          '.css'  = 'text/css; charset=utf-8'
          '.json' = 'application/json; charset=utf-8'
          '.png'  = 'image/png'
          '.md'   = 'text/plain; charset=utf-8'
        }
        if (-not $mimeMap.ContainsKey($ext)) { $mimeMap[$ext] = 'application/octet-stream' }
        $ctx.Response.ContentType = $mimeMap[$ext]
        $ctx.Response.AddHeader('Cache-Control', 'no-cache')
        $ctx.Response.ContentLength64 = $bytes.Length
        $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
      } else {
        $ctx.Response.StatusCode = 404
      }
    } catch {}
    $ctx.Response.OutputStream.Close()
  }
} finally { $listener.Close() }

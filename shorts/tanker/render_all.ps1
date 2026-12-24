$ErrorActionPreference = "Stop"
Set-Location "C:\Users\pavan\.gemini\antigravity\scratch\cartoon-shorts-kit"
New-Item -ItemType Directory -Force -Path "out/tanker_parts", "logs" | Out-Null

$batches = @(
  @{ name = "p1"; range = "0-459";     drop = 0 },
  @{ name = "p2"; range = "455-914";   drop = 5 },
  @{ name = "p3"; range = "910-1369";  drop = 5 },
  @{ name = "p4"; range = "1365-1816"; drop = 5 }
)

foreach ($b in $batches) {
  $outRaw = "out/tanker_parts/$($b.name)_raw.mp4"
  Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Rendering $($b.name) frames $($b.range)..."
  npx.cmd remotion render shorts/tanker/index.ts Tanker $outRaw --frames=$($b.range) --scale=1 --crf=16 --gl=angle --concurrency=2 --timeout=180000 --log=error > "logs/tanker_$($b.name).log" 2>&1
  if ($LASTEXITCODE -ne 0) {
    Get-Content "logs/tanker_$($b.name).log" -Tail 20
    throw "Remotion failed on $($b.name)"
  }
}

Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Trimming warmups, concatenating & muxing audio..."
ffmpeg -y `
  -i out/tanker_parts/p1_raw.mp4 `
  -i out/tanker_parts/p2_raw.mp4 `
  -i out/tanker_parts/p3_raw.mp4 `
  -i out/tanker_parts/p4_raw.mp4 `
  -i shorts/tanker/mix_en.wav `
  -filter_complex "[0:v]setpts=PTS-STARTPTS[v0];[1:v]trim=start_frame=5,setpts=PTS-STARTPTS[v1];[2:v]trim=start_frame=5,setpts=PTS-STARTPTS[v2];[3:v]trim=start_frame=5,setpts=PTS-STARTPTS[v3];[v0][v1][v2][v3]concat=n=4:v=1:a=0[vout]" `
  -map "[vout]" -map "4:a" `
  -c:v libx264 -crf 15 -preset medium -pix_fmt yuv420p -r 30 `
  -c:a aac -b:a 192k -shortest `
  out/tanker_en_1080.mp4 > logs/tanker_mux.log 2>&1

if ($LASTEXITCODE -ne 0) {
  Get-Content logs/tanker_mux.log -Tail 20
  throw "FFmpeg concat/mux failed"
}
Write-Host "[$(Get-Date -Format 'HH:mm:ss')] DONE -> out/tanker_en_1080.mp4"

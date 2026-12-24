$ErrorActionPreference = "Stop"
Set-Location "C:\Users\pavan\.gemini\antigravity\scratch\cartoon-shorts-kit"
New-Item -ItemType Directory -Force -Path "out/pink_parts", "logs" | Out-Null

Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Rendering PinkCell batch 1 (0-305)..."
npx.cmd remotion render shorts/pink_cell/index.ts PinkCell out/pink_parts/p1_raw.mp4 --frames=0-305 --scale=1 --crf=16 --gl=angle --concurrency=2 --timeout=180000 --log=error > logs/pink_p1.log 2>&1
if ($LASTEXITCODE -ne 0) { Get-Content logs/pink_p1.log -Tail 20; throw "p1 failed" }

Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Rendering PinkCell batch 2 (301-604)..."
npx.cmd remotion render shorts/pink_cell/index.ts PinkCell out/pink_parts/p2_raw.mp4 --frames=301-604 --scale=1 --crf=16 --gl=angle --concurrency=2 --timeout=180000 --log=error > logs/pink_p2.log 2>&1
if ($LASTEXITCODE -ne 0) { Get-Content logs/pink_p2.log -Tail 20; throw "p2 failed" }

Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Concatenating & muxing mix_en.wav..."
$ErrorActionPreference = "Continue"
cmd /c "ffmpeg -y -i out\pink_parts\p1_raw.mp4 -i out\pink_parts\p2_raw.mp4 -i shorts\pink_cell\mix_en.wav -filter_complex `"[0:v]setpts=PTS-STARTPTS[v0];[1:v]trim=start_frame=5,setpts=PTS-STARTPTS[v1];[v0][v1]concat=n=2:v=1:a=0[vout]`" -map `"[vout]`" -map `"2:a`" -c:v libx264 -crf 15 -preset medium -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -shortest out\pink_cell_20s_1080.mp4 > logs\pink_mux.log 2>&1"
if ($LASTEXITCODE -ne 0) { Get-Content logs/pink_mux.log -Tail 20; throw "mux failed" }

ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=width,height,nb_read_frames,r_frame_rate -show_entries format=duration,size -of default=nw=1 out/pink_cell_20s_1080.mp4
cmd /c "ffmpeg -i out\pink_cell_20s_1080.mp4 -af loudnorm=print_format=summary -f null - 2>&1 | findstr /C:`"Input Integrated`" /C:`"Input True Peak`""

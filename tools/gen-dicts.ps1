# Echo Studio - wordbook data generator (ASCII only; display names live in js/vocab.js DICT_CATALOG)
$ErrorActionPreference='Continue'
$base='https://raw.githubusercontent.com/kajweb/dict/master/book/'
$outDir='C:\Users\39838\Desktop\phonetics-trainer\js\dicts'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$books=@(
  @{id='primary';file='1521164632445_PEPXiaoXue6_2.zip'},
  @{id='junior';file='1521164647926_ChuZhong_2.zip'},
  @{id='gaokao';file='1521164679263_GaoZhong_3.zip'},
  @{id='cet4';file='1521164635506_CET4_2.zip'},
  @{id='cet6';file='1521164633851_CET6_3.zip'},
  @{id='kaoyan';file='1521164654696_KaoYan_2.zip'},
  @{id='tem4';file='1521164647417_Level4_1.zip'},
  @{id='tem8';file='1521164635290_Level8_1.zip'},
  @{id='ielts';file='1521164657744_IELTS_2.zip'},
  @{id='toefl';file='1521164640451_TOEFL_2.zip'}
)
$tmp="$env:TEMP\echo_dict_dl"
New-Item -ItemType Directory -Force -Path $tmp | Out-Null
foreach($b in $books){
  try{
    $dest=Join-Path $tmp $b.file
    if(-not (Test-Path $dest)){
      Invoke-WebRequest -Uri ($base+$b.file) -OutFile $dest -UseBasicParsing
    }
    $ex=Join-Path $tmp ($b.id+'_ex')
    Expand-Archive -Path $dest -DestinationPath $ex -Force
    $jf=Get-ChildItem $ex -Recurse -Filter *.json | Select-Object -First 1
    $lines=[IO.File]::ReadAllLines($jf.FullName,[Text.Encoding]::UTF8) | Where-Object { $_.Trim() }
    $seen=@{}
    $words=@()
    foreach($l in $lines){
      try{
        $o=ConvertFrom-Json $l
        $w=$o.headWord
        if(-not $w -or $seen.ContainsKey($w)){ continue }
        $wc=$o.content.word.wordContent
        if(-not $wc){ $wc=$o.content.word.content }
        $trans=@()
        if($wc -and $wc.trans){ $trans=$wc.trans }
        $zhParts = @()
        foreach ($t0 in $trans) {
          $t = $null
          if ($t0.tranCn) { $t = $t0.tranCn } elseif ($t0.tran) { $t = $t0.tran }
          if ($t) { $zhParts += ($t.Trim() -replace '\s{2,}', ' ') }
        }
        $zh = ($zhParts | Where-Object { $_ }) -join [char]0xFF1B
        if(-not $zh){ continue }
        $seen[$w]=1
        $words+=[PSCustomObject]@{ w=$w; zh=$zh }
      }catch{}
    }
    $dict=[PSCustomObject]@{ words=$words }
    $js="window.ECHO_DICT_DATA = window.ECHO_DICT_DATA || {};`nECHO_DICT_DATA['"+$b.id+"'] = " + (ConvertTo-Json $dict -Depth 5 -Compress) + ";"
    [IO.File]::WriteAllText((Join-Path $outDir ($b.id+'.js')), $js, (New-Object System.Text.UTF8Encoding $false))
    Write-Output ("OK {0} words={1} KB={2}" -f $b.id, $words.Count, [Math]::Round((Get-Item (Join-Path $outDir ($b.id+'.js'))).Length/1KB,0))
  }catch{
    Write-Output ("FAIL {0} {1}" -f $b.id, $_.Exception.Message)
  }
}
Write-Output "ALL_DONE"

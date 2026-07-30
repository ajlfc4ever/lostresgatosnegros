# Los Tres Gatos Negros - asset build
# Regenerates every web image in assets/img from the originals in assets/img/raw.
# Requires ImageMagick 7 (magick on PATH). Safe to re-run.

$ErrorActionPreference = 'Stop'
$root  = Split-Path -Parent $PSScriptRoot
$raw   = Join-Path $root 'assets\img\raw'
$out   = Join-Path $root 'assets\img'
$brand = Join-Path $out 'brand'

New-Item -ItemType Directory -Force $brand | Out-Null
Set-Location $raw

# ---------------------------------------------------------------- brand marks
# Black line art on white -> transparent PNG, tinted black or white.
# Lanczos upscale keeps the curves smooth; sigmoidal contrast puts the bite back
# into the edges without binarising them into a staircase.
function Make-Mark($src, $name, $width) {
  foreach ($v in @(@('', 0), @('-light', '100%'))) {
    $suffix, $level = $v
    magick $src -colorspace Gray -filter Lanczos -resize "${width}x" `
      -sigmoidal-contrast 14,50% `
      -negate -alpha copy -channel RGB -evaluate set $level +channel `
      -strip (Join-Path $brand "$name$suffix.png")
  }
}

# --- derive the brand intermediates from the raw downloads -------------------
# ig3.jpg is the highest-resolution copy of her full hand-drawn lockup.
# The crop offsets below are tuned to the 542x293 trim of that exact file.
magick ig3.jpg -fuzz 18% -trim +repage lockup_src.png

# the lockup carries a stray ink dot in the bottom-right that defeats the trim
magick lockup_src.png -fill white -draw "rectangle 500,255 542,293" +repage `
  -fuzz 18% -trim +repage lockup_clean.png

# isolate the three-cats mark out of the lockup, then drop the letter fragment
# of the "S" that sits above it
magick lockup_src.png -crop 200x108+330+52 +repage -fuzz 18% -trim +repage `
  -crop 134x74+18+24 +repage -fuzz 18% -trim +repage `
  -fill white -draw "rectangle 103,0 130,8" +repage cats_clean.png

# c09 is already a transparent PNG whose RGB is solid black and whose shape
# lives in the alpha channel -- flatten it onto white so it matches the others
magick c09_p1.png -background white -alpha remove -alpha off `
  -fuzz 12% -trim +repage stacked_src.png

Make-Mark 'cats_clean.png'   'cats'    520
Make-Mark 'lockup_clean.png' 'lockup'  1084
Make-Mark 'stacked_src.png'  'stacked' 918

# favicons / touch icon: cats on the brand cream, padded
foreach ($s in 32, 180, 512) {
  magick (Join-Path $brand 'cats.png') -background '#FAF7F2' -alpha remove -alpha off `
    -resize "$([int]($s*0.78))x$([int]($s*0.78))>" -gravity center -extent "${s}x${s}" `
    -strip (Join-Path $brand "icon-$s.png")
}

# ---------------------------------------------------------------- photographs
# name | source | optional crop (WxH+X+Y) | max width
$photos = @(
  @('hero-cake',      'c19_p6.jpg', '',              1600),
  @('truffles-gold',  'c02_p1.jpg', '',              1200),
  @('shots',          'c17_p4.jpg', '',              1000),
  @('marzipan',       'c16_p4.jpg', '',              1000),
  @('pavlovas',       'c15_p4.jpg', '',              1000),
  @('plate',          'c14_p4.jpg', '',              1000),
  @('event-table',    'c10_p3.jpg', '',              1000),
  @('wedding',        'c20_p7.jpg', '',              1000),
  @('alfajores',      'c01_p1.jpg', '',              1000),
  @('coconut',        'c03_p1.jpg', '',              1000),
  @('reveal',         'c21_p7.jpg', '',              1000),
  @('cake-interior',  'c04_p1.jpg', '',              1000),
  @('hojaldre',       'c06_p1.jpg', '',              1000),
  @('deditos',        'c07_p1.jpg', '',              1000),
  @('tiramisu',       'c22_p7.jpg', '660x600+40+0',  1000),
  @('burgers',        'c13_p3.jpg', '',               900),
  @('corporate',      'c12_p3.jpg', '',              1000),
  @('empanadas',      'c08_p1.jpg', '',              1000),
  @('charcuterie',    'c24_p8.jpg', '700x520+50+45', 1000),
  @('papas',          'c23_p8.jpg', '',               900)
)

# Sources are phone photographs, most of them only 600-800px on the long edge,
# so outputs are named by role rather than by width: "<name>" is the largest
# the source honestly supports and "<name>-sm" is half that for gallery thumbs.
$manifest = @{}

foreach ($p in $photos) {
  $name, $src, $crop, $max = $p
  foreach ($v in @(@('', $max), @('-sm', [int]($max / 2)))) {
    $suffix, $w = $v

    $a = @($src)
    if ($crop) { $a += @('-crop', $crop, '+repage') }
    # -strip removes EXIF, including any GPS the phone recorded
    $a += @('-auto-orient', '-resize', "${w}x>", '-unsharp', '0x0.7+0.5+0.02',
            '-strip', '-interlace', 'Plane', '-sampling-factor', '4:2:0', '-quality', '82')
    magick @a (Join-Path $out "$name$suffix.jpg")

    $b = @($src)
    if ($crop) { $b += @('-crop', $crop, '+repage') }
    $b += @('-auto-orient', '-resize', "${w}x>", '-unsharp', '0x0.7+0.5+0.02',
            '-strip', '-quality', '78', '-define', 'webp:method=6')
    magick @b (Join-Path $out "$name$suffix.webp")
  }

  $dim = (magick identify -format "%w %h" (Join-Path $out "$name.jpg")) -split ' '
  $sdim = (magick identify -format "%w %h" (Join-Path $out "$name-sm.jpg")) -split ' '
  $manifest[$name] = [ordered]@{
    w = [int]$dim[0]; h = [int]$dim[1]
    smw = [int]$sdim[0]; smh = [int]$sdim[1]
  }
}

$manifest | ConvertTo-Json -Depth 4 | Set-Content (Join-Path $PSScriptRoot 'image-manifest.json') -Encoding UTF8

Write-Output "Built: $((Get-ChildItem $out -File).Count) images in assets/img, $((Get-ChildItem $brand -File).Count) brand files."

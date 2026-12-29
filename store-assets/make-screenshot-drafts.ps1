$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$output = Join-Path $PSScriptRoot 'screenshot-drafts'
New-Item -ItemType Directory -Force -Path $output | Out-Null

$slides = @(
  @{ Source = 'today-list-light.png'; Title = 'Daily reading checklist'; Subtitle = 'See your daily reading at a glance' },
  @{ Source = 'reading-english-scripture.png'; Title = 'Read Scripture daily'; Subtitle = 'Follow a date based reading plan' },
  @{ Source = 'catechism-question-detail.png'; Title = 'Study the Catechism'; Subtitle = 'Read a daily selection at your pace' },
  @{ Source = 'reading-audio-player.png'; Title = 'Listen as you read'; Subtitle = 'Adjust the pace of spoken passages' }
)

foreach ($slide in $slides) {
  $bitmap = [System.Drawing.Bitmap]::new(1320, 2868)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml('#15392c'))
  $titleFont = [System.Drawing.Font]::new('Segoe UI', 62, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $subtitleFont = [System.Drawing.Font]::new('Segoe UI', 34, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $titleBrush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#fff9e9'))
  $subtitleBrush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#d5e5d8'))
  $format = [System.Drawing.StringFormat]::new()
  $format.Alignment = [System.Drawing.StringAlignment]::Center
  $graphics.DrawString($slide.Title, $titleFont, $titleBrush, [System.Drawing.RectangleF]::new(50, 72, 1220, 90), $format)
  $graphics.DrawString($slide.Subtitle, $subtitleFont, $subtitleBrush, [System.Drawing.RectangleF]::new(50, 172, 1220, 60), $format)
  $source = [System.Drawing.Image]::FromFile((Join-Path $root ('screenshots/' + $slide.Source)))
  $graphics.DrawImage($source, [System.Drawing.Rectangle]::new(135, 300, 1050, 2282))
  $name = [System.IO.Path]::GetFileNameWithoutExtension($slide.Source) + '-draft.png'
  $bitmap.Save((Join-Path $output $name), [System.Drawing.Imaging.ImageFormat]::Png)
  $source.Dispose()
  $format.Dispose()
  $titleBrush.Dispose()
  $subtitleBrush.Dispose()
  $titleFont.Dispose()
  $subtitleFont.Dispose()
  $graphics.Dispose()
  $bitmap.Dispose()
}

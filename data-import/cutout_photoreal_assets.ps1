Add-Type -AssemblyName System.Drawing

$csharp = @"
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class PhotorealCutout
{
    // 4-Corner BFS background removal with soft anti-aliased edge feathering + defringe
    public static Bitmap RemoveWhiteBackground(string inputPath, int bgThreshold, int softRange, int maxWidth)
    {
        using (var srcRaw = new Bitmap(inputPath))
        {
            int w = srcRaw.Width;
            int h = srcRaw.Height;
            if (w > maxWidth)
            {
                h = (int)Math.Round(h * (maxWidth / (double)w));
                w = maxWidth;
            }

            var bmp = new Bitmap(w, h, PixelFormat.Format32bppArgb);
            using (var g = Graphics.FromImage(bmp))
            {
                g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                g.SmoothingMode = SmoothingMode.HighQuality;
                g.DrawImage(srcRaw, 0, 0, w, h);
            }

            var rect = new Rectangle(0, 0, w, h);
            var data = bmp.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
            int stride = data.Stride;
            byte[] buf = new byte[stride * h];
            Marshal.Copy(data.Scan0, buf, 0, buf.Length);

            // Sample average border color (handles #FFFFFF or #F7F7F7 studio sweep seamlessly)
            long sumR = 0, sumG = 0, sumB = 0;
            int samples = 0;
            for (int x = 0; x < w; x += Math.Max(1, w / 30))
            {
                int iTop = x * 4;
                sumB += buf[iTop]; sumG += buf[iTop + 1]; sumR += buf[iTop + 2]; samples++;
                int iBot = (h - 1) * stride + x * 4;
                sumB += buf[iBot]; sumG += buf[iBot + 1]; sumR += buf[iBot + 2]; samples++;
            }
            int refR = (int)(sumR / samples);
            int refG = (int)(sumG / samples);
            int refB = (int)(sumB / samples);

            // Compute distance from background reference for every pixel
            int[] dist = new int[w * h];
            for (int y = 0; y < h; y++)
            {
                int rowOff = y * stride;
                for (int x = 0; x < w; x++)
                {
                    int idx = rowOff + x * 4;
                    int b = buf[idx];
                    int g = buf[idx + 1];
                    int r = buf[idx + 2];
                    int dr = r - refR;
                    int dg = g - refG;
                    int db = b - refB;
                    // Also check neutrality so warm cream yarn isn't eaten
                    int chroma = Math.Max(r, Math.Max(g, b)) - Math.Min(r, Math.Min(g, b));
                    int d = (int)Math.Sqrt(dr * dr + dg * dg + db * db) + Math.Max(0, chroma - 10);
                    dist[y * w + x] = d;
                }
            }

            // BFS flood fill from all 4 outer edges for pixels within (bgThreshold + softRange)
            bool[] visited = new bool[w * h];
            var q = new Queue<int>();
            int floodLimit = bgThreshold + softRange;

            Action<int, int> tryEnqueue = (x, y) =>
            {
                int p = y * w + x;
                if (!visited[p] && dist[p] <= floodLimit)
                {
                    visited[p] = true;
                    q.Enqueue(p);
                }
            };

            for (int x = 0; x < w; x++) { tryEnqueue(x, 0); tryEnqueue(x, h - 1); }
            for (int y = 0; y < h; y++) { tryEnqueue(0, y); tryEnqueue(w - 1, y); }

            int[] dx = { -1, 1, 0, 0 };
            int[] dy = { 0, 0, -1, 1 };

            while (q.Count > 0)
            {
                int cur = q.Dequeue();
                int cx = cur % w;
                int cy = cur / w;
                for (int k = 0; k < 4; k++)
                {
                    int nx = cx + dx[k];
                    int ny = cy + dy[k];
                    if (nx >= 0 && nx < w && ny >= 0 && ny < h)
                    {
                        int np = ny * w + nx;
                        if (!visited[np] && dist[np] <= floodLimit)
                        {
                            visited[np] = true;
                            q.Enqueue(np);
                        }
                    }
                }
            }

            // Apply smooth alpha ramp & gentle edge defringe on exterior visited pixels
            for (int y = 0; y < h; y++)
            {
                int rowOff = y * stride;
                for (int x = 0; x < w; x++)
                {
                    int p = y * w + x;
                    if (!visited[p]) continue;
                    int idx = rowOff + x * 4;
                    int d = dist[p];
                    if (d <= bgThreshold)
                    {
                        buf[idx + 3] = 0;
                    }
                    else
                    {
                        double t = (d - bgThreshold) / (double)Math.Max(1, softRange);
                        t = Math.Max(0.0, Math.Min(1.0, t));
                        byte a = (byte)(t * t * 255.0);
                        buf[idx + 3] = a;
                        // Subtle white-halo defringe on semi-transparent border pixels
                        if (a > 0 && a < 220)
                        {
                            buf[idx] = (byte)Math.Max(0, buf[idx] - (1.0 - t) * 18);
                            buf[idx + 1] = (byte)Math.Max(0, buf[idx + 1] - (1.0 - t) * 18);
                            buf[idx + 2] = (byte)Math.Max(0, buf[idx + 2] - (1.0 - t) * 18);
                        }
                    }
                }
            }

            Marshal.Copy(buf, 0, data.Scan0, buf.Length);
            bmp.UnlockBits(data);
            return bmp;
        }
    }

    // Crop tight around non-transparent pixels with proportional padding
    public static Bitmap TrimWithPadding(Bitmap src, int padPx)
    {
        int w = src.Width, h = src.Height;
        var rect = new Rectangle(0, 0, w, h);
        var data = src.LockBits(rect, ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        byte[] buf = new byte[data.Stride * h];
        Marshal.Copy(data.Scan0, buf, 0, buf.Length);
        src.UnlockBits(data);

        int minX = w, minY = h, maxX = 0, maxY = 0;
        for (int y = 0; y < h; y++)
        {
            int rowOff = y * data.Stride;
            for (int x = 0; x < w; x++)
            {
                if (buf[rowOff + x * 4 + 3] > 25)
                {
                    if (x < minX) minX = x;
                    if (x > maxX) maxX = x;
                    if (y < minY) minY = y;
                    if (y > maxY) maxY = y;
                }
            }
        }
        if (maxX <= minX || maxY <= minY) return (Bitmap)src.Clone();

        int cw = (maxX - minX + 1) + padPx * 2;
        int ch = (maxY - minY + 1) + padPx * 2;
        var outBmp = new Bitmap(cw, ch, PixelFormat.Format32bppArgb);
        using (var g = Graphics.FromImage(outBmp))
        {
            g.DrawImage(src, new Rectangle(padPx, padPx, maxX - minX + 1, maxY - minY + 1),
                new Rectangle(minX, minY, maxX - minX + 1, maxY - minY + 1), GraphicsUnit.Pixel);
        }
        return outBmp;
    }

    // Recolor ONLY the flower bloom pixels (leaves & green stems stay 100% untouched!)
    public static Bitmap CreatePetalColorVariant(Bitmap src, double targetR, double targetG, double targetB, double strength, bool invertFromDark, double maxBloomYRatio)
    {
        var bmp = (Bitmap)src.Clone();
        int w = bmp.Width, h = bmp.Height;
        var rect = new Rectangle(0, 0, w, h);
        var data = bmp.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
        byte[] buf = new byte[data.Stride * h];
        Marshal.Copy(data.Scan0, buf, 0, buf.Length);

        for (int y = 0; y < h; y++)
        {
            int rowOff = y * data.Stride;
            for (int x = 0; x < w; x++)
            {
                int idx = rowOff + x * 4;
                byte a = buf[idx + 3];
                if (a < 10) continue;

                double b = buf[idx];
                double g = buf[idx + 1];
                double r = buf[idx + 2];

                // Protect green stem & leaves strictly
                bool isGreen = (g > r + 2 && g > b + 4) || (y > h * maxBloomYRatio);
                if (isGreen) continue;

                double lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0;
                if (invertFromDark)
                {
                    double norm = Math.Max(0.0, Math.Min(1.0, (lum - 0.12) / 0.58));
                    double creamLum = 0.62 + norm * 0.36;
                    r = Math.Min(255, creamLum * targetR);
                    g = Math.Min(255, creamLum * targetG);
                    b = Math.Min(255, creamLum * targetB);
                }
                else
                {
                    double nr = Math.Min(255, lum * targetR * 1.12);
                    double ng = Math.Min(255, lum * targetG * 1.12);
                    double nb = Math.Min(255, lum * targetB * 1.12);
                    r = r * (1.0 - strength) + nr * strength;
                    g = g * (1.0 - strength) + ng * strength;
                    b = b * (1.0 - strength) + nb * strength;
                }

                buf[idx] = (byte)Math.Max(0, Math.Min(255, b));
                buf[idx + 1] = (byte)Math.Max(0, Math.Min(255, g));
                buf[idx + 2] = (byte)Math.Max(0, Math.Min(255, r));
            }
        }

        Marshal.Copy(buf, 0, data.Scan0, buf.Length);
        bmp.UnlockBits(data);
        return bmp;
    }

    // Smoothly tint ONLY the kraft outer paper while preserving inner cream tissue & satin ribbon seamlessly!
    public static Bitmap TintWrappingPaper(Bitmap src, double tr, double tg, double tb, double lumBoost, bool addVintageText)
    {
        var bmp = (Bitmap)src.Clone();
        int w = bmp.Width, h = bmp.Height;
        var rect = new Rectangle(0, 0, w, h);
        var data = bmp.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
        byte[] buf = new byte[data.Stride * h];
        Marshal.Copy(data.Scan0, buf, 0, buf.Length);

        for (int y = 0; y < h; y++)
        {
            double ny = y / (double)h;
            int rowOff = y * data.Stride;
            for (int x = 0; x < w; x++)
            {
                double nx = x / (double)w;
                int idx = rowOff + x * 4;
                byte a = buf[idx + 3];
                if (a < 10) continue;

                double b = buf[idx];
                double g = buf[idx + 1];
                double r = buf[idx + 2];
                double lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0;
                double sat = (r - b) / 255.0;

                // Smoothly keep bright ivory tissue paper & glossy cream satin ribbon completely clean (zero blotches!)
                bool inTissueZone = (ny > 0.12 && ny < 0.43 && nx > 0.29 && nx < 0.69 && lum > 0.66 && sat < 0.22);
                bool inRibbonZone = (ny > 0.58 && ny < 0.89 && lum > 0.68 && sat < 0.22);
                bool isDarkThroat = (lum < 0.22 && ny > 0.40 && ny < 0.58 && nx > 0.42 && nx < 0.58);
                if (inTissueZone || inRibbonZone || isDarkThroat) continue;

                // Smooth weight based on kraft warmth vs bright highlights so transitions are buttery smooth
                double weight = Math.Max(0.0, Math.Min(1.0, (0.86 - lum) / 0.14));
                if (sat > 0.14) weight = Math.Max(weight, Math.Min(1.0, (sat - 0.12) / 0.12));

                double adjLum = Math.Max(0.18, Math.Min(1.02, lum * lumBoost));
                double nr = Math.Min(255, adjLum * tr);
                double ng = Math.Min(255, adjLum * tg);
                double nb = Math.Min(255, adjLum * tb);

                buf[idx] = (byte)Math.Max(0, Math.Min(255, b * (1 - weight) + nb * weight));
                buf[idx + 1] = (byte)Math.Max(0, Math.Min(255, g * (1 - weight) + ng * weight));
                buf[idx + 2] = (byte)Math.Max(0, Math.Min(255, r * (1 - weight) + nr * weight));
            }
        }

        Marshal.Copy(buf, 0, data.Scan0, buf.Length);
        bmp.UnlockBits(data);

        if (addVintageText)
        {
            // Overlay subtle vintage serif lines onto opaque upper paper folds only
            using (var textLayer = new Bitmap(w, h, PixelFormat.Format32bppArgb))
            using (var g = Graphics.FromImage(textLayer))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var font = new Font("Georgia", (float)(w * 0.02), FontStyle.Italic))
                using (var brush = new SolidBrush(Color.FromArgb(62, 92, 72, 52)))
                {
                    for (int row = (int)(h * 0.14); row < h * 0.86; row += (int)(h * 0.048))
                    {
                        g.DrawString("DecoreX Atelier • Handmade Crochet Flowers • Edition 2026 •", font, brush, (float)(w * 0.22), row);
                    }
                }
                // Mask vintage text strictly to opaque kraft regions (avoid ribbon & transparent bg)
                var d1 = bmp.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
                var d2 = textLayer.LockBits(rect, ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
                byte[] b1 = new byte[d1.Stride * h];
                byte[] b2 = new byte[d2.Stride * h];
                Marshal.Copy(d1.Scan0, b1, 0, b1.Length);
                Marshal.Copy(d2.Scan0, b2, 0, b2.Length);
                for (int i = 0; i < b1.Length; i += 4)
                {
                    if (b1[i + 3] > 200 && b2[i + 3] > 5)
                    {
                        double lum = (0.299 * b1[i + 2] + 0.587 * b1[i + 1] + 0.114 * b1[i]) / 255.0;
                        if (lum < 0.84)
                        {
                            double alpha = b2[i + 3] / 255.0;
                            b1[i] = (byte)(b1[i] * (1 - alpha) + b2[i] * alpha);
                            b1[i + 1] = (byte)(b1[i + 1] * (1 - alpha) + b2[i + 1] * alpha);
                            b1[i + 2] = (byte)(b1[i + 2] * (1 - alpha) + b2[i + 2] * alpha);
                        }
                    }
                }
                Marshal.Copy(b1, 0, d1.Scan0, b1.Length);
                bmp.UnlockBits(d1);
                textLayer.UnlockBits(d2);
            }
        }

        return bmp;
    }

    // Split empty kraft bouquet cone along its real V-neck front flap lip into the FRONT overlay PNG!
    // Everything ABOVE the V-neck stays transparent in front.png so flowers sit BEHIND the front V-flaps & IN FRONT of the back tissue!
    public static Bitmap ExtractFrontConeOverlay(Bitmap fullCone)
    {
        var front = (Bitmap)fullCone.Clone();
        int w = front.Width, h = front.Height;
        var rect = new Rectangle(0, 0, w, h);
        var data = front.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
        byte[] buf = new byte[data.Stride * h];
        Marshal.Copy(data.Scan0, buf, 0, buf.Length);

        for (int y = 0; y < h; y++)
        {
            double ny = y / (double)h;
            int rowOff = y * data.Stride;
            for (int x = 0; x < w; x++)
            {
                double nx = x / (double)w;
                // Compute the exact natural V-neck seam of empty_kraft_bouquet_cone:
                // Center V-dip apex at (0.50, 0.556), rising symmetrically along front kraft folds to (0.39, 0.34) & (0.61, 0.34),
                // then sloping gently down outer cuffs to (0.28, 0.40) & (0.72, 0.40)
                double dxCenter = Math.Abs(nx - 0.50);
                double seamY;
                if (dxCenter <= 0.11)
                {
                    // Inside the V-neck throat: linear slope from (0, 0.555) up to (0.11, 0.335)
                    seamY = 0.555 - (dxCenter / 0.11) * (0.555 - 0.335);
                }
                else
                {
                    // Outer folded shoulder cuff: slopes gently downward from 0.335 to 0.42
                    seamY = 0.335 + Math.Min(1.0, (dxCenter - 0.11) / 0.14) * 0.085;
                }

                int idx = rowOff + x * 4;
                if (ny < seamY - 0.008)
                {
                    buf[idx + 3] = 0;
                }
                else if (ny < seamY + 0.008)
                {
                    double t = (ny - (seamY - 0.008)) / 0.016;
                    buf[idx + 3] = (byte)(buf[idx + 3] * t);
                }
            }
        }

        Marshal.Copy(buf, 0, data.Scan0, buf.Length);
        front.UnlockBits(data);
        return front;
    }
}
"@

Add-Type -TypeDefinition $csharp -ReferencedAssemblies System.Drawing

$brain = "C:\Users\Bach\.gemini\antigravity\brain\4795b115-c749-4ba2-9cad-012d440ce3e6"
$outDir = "C:\Users\Bach\.gemini\antigravity\scratch\thiet-ke-web-hoa-len\public\images\builder"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

# 1. Cut out all 9 real photographed crochet stems & amigurumi picks
$stems = @(
    @{ src = "crochet_tulip_cream_beige_centered_1795614916855.jpg"; out = "tulip-cream.png"; th = 18; soft = 26 },
    @{ src = "crochet_tulip_stem_centered_1795614919721.jpg"; out = "tulip-pink.png"; th = 20; soft = 28 },
    @{ src = "crochet_sunflower_stem_full_1795614922019.jpg"; out = "sunflower.png"; th = 20; soft = 28 },
    @{ src = "crochet_spiral_rose_burgundy_framed_1795614922029.jpg"; out = "rose-burgundy.png"; th = 22; soft = 28 },
    @{ src = "crochet_white_daisy_stem_framed_1795614922429.jpg"; out = "daisy.png"; th = 14; soft = 22 },
    @{ src = "crochet_eucalyptus_sprig_v2_1795614951362.jpg"; out = "eucalyptus.png"; th = 20; soft = 28 },
    @{ src = "crochet_hydrangea_stem_1795614937444.jpg"; out = "hydrangea.png"; th = 16; soft = 24 },
    @{ src = "crochet_bunny_bouquet_pick_1795614940082.jpg"; out = "bunny.png"; th = 16; soft = 24 },
    @{ src = "crochet_teddy_bear_pick_1795614946779.jpg"; out = "bear.png"; th = 20; soft = 28 }
)

foreach ($item in $stems) {
    $inPath = Join-Path $brain $item.src
    $bmp = [PhotorealCutout]::RemoveWhiteBackground($inPath, $item.th, $item.soft, 680)
    $trimmed = [PhotorealCutout]::TrimWithPadding($bmp, 14)
    $trimmed.Save((Join-Path $outDir $item.out), [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    $trimmed.Dispose()
    Write-Host "Saved stem:" $item.out
}

# 2. Generate photorealistic petal color variants from our real macro crochet PNGs
$tulipCreamBmp = New-Object System.Drawing.Bitmap (Join-Path $outDir "tulip-cream.png")
$tulipYellow = [PhotorealCutout]::CreatePetalColorVariant($tulipCreamBmp, 248, 212, 108, 0.74, $false, 0.30)
$tulipYellow.Save((Join-Path $outDir "tulip-yellow.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$tulipCreamBmp.Dispose(); $tulipYellow.Dispose()

$roseRedBmp = New-Object System.Drawing.Bitmap (Join-Path $outDir "rose-burgundy.png")
$roseCream = [PhotorealCutout]::CreatePetalColorVariant($roseRedBmp, 248, 236, 218, 1.0, $true, 0.36)
$roseCream.Save((Join-Path $outDir "rose-cream.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$roseRedBmp.Dispose(); $roseCream.Dispose()

$daisyBmp = New-Object System.Drawing.Bitmap (Join-Path $outDir "daisy.png")
$forgetMeNot = [PhotorealCutout]::CreatePetalColorVariant($daisyBmp, 174, 205, 236, 0.65, $false, 0.42)
$forgetMeNot.Save((Join-Path $outDir "forget-me-not.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$daisyBmp.Dispose(); $forgetMeNot.Dispose()

# 3. Cut out real Kraft wrapping cone & generate all 6 real photographed 2-layer wrapping paper styles!
$coneIn = Join-Path $brain "empty_kraft_bouquet_cone_1795614895163.jpg"
$kraftBase = [PhotorealCutout]::RemoveWhiteBackground($coneIn, 18, 26, 900)

$papers = @(
    @{ id = "kraft-moc"; tint = $false; r = 0; g = 0; b = 0; boost = 1.0; vintage = $false },
    @{ id = "lua-kem-sua"; tint = $true; r = 248; g = 242; b = 232; boost = 1.48; vintage = $false },
    @{ id = "bao-vintage"; tint = $true; r = 234; g = 221; b = 198; boost = 1.38; vintage = $true },
    @{ id = "hong-phan-dat"; tint = $true; r = 232; g = 186; b = 184; boost = 1.32; vintage = $false },
    @{ id = "xanh-xo-thom"; tint = $true; r = 184; g = 200; b = 175; boost = 1.32; vintage = $false },
    @{ id = "phoi-hai-lop"; tint = $true; r = 138; g = 104; b = 82; boost = 1.02; vintage = $false }
)

foreach ($p in $papers) {
    $backBmp = if ($p.tint) {
        [PhotorealCutout]::TintWrappingPaper($kraftBase, $p.r, $p.g, $p.b, $p.boost, $p.vintage)
    } else {
        $kraftBase.Clone()
    }
    $frontBmp = [PhotorealCutout]::ExtractFrontConeOverlay($backBmp)

    $backBmp.Save((Join-Path $outDir ("wrap-" + $p.id + "-back.png")), [System.Drawing.Imaging.ImageFormat]::Png)
    $frontBmp.Save((Join-Path $outDir ("wrap-" + $p.id + "-front.png")), [System.Drawing.Imaging.ImageFormat]::Png)
    $backBmp.Dispose()
    $frontBmp.Dispose()
    Write-Host "Saved 2-layer real wrap:" $p.id
}

$kraftBase.Dispose()
Get-ChildItem $outDir | Select-Object Name, Length

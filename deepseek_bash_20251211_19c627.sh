# 创建icons文件夹
mkdir icons

# 生成iOS所需的各种尺寸图标（需要安装ImageMagick）
convert -size 192x192 xc:#3a6bc9 -fill white -pointsize 80 -font Arial -gravity center -draw "text 0,0 'T'" icons/icon-192.png
convert -size 512x512 xc:#3a6bc9 -fill white -pointsize 200 -font Arial -gravity center -draw "text 0,0 'T'" icons/icon-512.png
convert icons/icon-192.png -resize 152x152 icons/icon-152.png
convert icons/icon-192.png -resize 167x167 icons/icon-167.png
convert icons/icon-192.png -resize 180x180 icons/icon-180.png
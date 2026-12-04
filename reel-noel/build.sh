#!/usr/bin/env bash
# Montage du reel « Noël s'installe » — usage : RUSH=/chemin/vers/rushs ./build.sh
set -euo pipefail
RUSH=${RUSH:?indiquer le dossier des rushs}
OUT=build; rm -rf $OUT; mkdir -p $OUT
# clip  début  durée  vitesse   — note
SEGMENTS="
2676 0.00 0.70 1    boule sur le bureau, elle s'échappe
2678 1.00 1.60 1    roule sur la table
2672 0.00 1.10 1    dévale les escaliers
2679 1.70 1.30 1    traverse le tapis
6008 2.40 0.90 1    passe devant le fauteuil
2666 0.90 1.80 1    devant le panneau Groupe National Immobilier
6004 1.30 2.20 1    rattrapée
5972 1.50 3.50 1.25 le sapin arrive (+ le chien)
5985 1.40 3.80 1.25 les deux filles apportent le sapin
5977 2.40 1.70 1    guirlande lumineuse
5983 0.90 1.70 1    les boules arrivent
5986 3.80 0.90 1    sac rouge
5989 0.40 1.00 1    le chien en bonnet de Noël
6001 0.30 1.00 1    boule rouge sur le sapin décoré
6030 0.20 1.10 1    pied du sapin, boules à facettes
6034 0.40 2.70 1    le sapin terminé (révélation)
"
i=0; : > $OUT/list.txt
while read -r clip ss dur speed note; do
  [ -z "$clip" ] && continue
  i=$((i+1)); f=$(printf "%s/%02d.mp4" $OUT $i)
  ffmpeg -nostdin -v error -y -ss $ss -t $dur -i "$RUSH/IMG_$clip.MOV" -an \
    -vf "setpts=PTS/$speed,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1,eq=saturation=1.08:contrast=1.03,format=yuv420p" \
    -c:v libx264 -crf 17 -preset medium $f
  echo "file '$(basename $f)'" >> $OUT/list.txt
done <<< "$SEGMENTS"
# carton final (2,8 s, léger zoom)
ffmpeg -nostdin -v error -y -loop 1 -t 2.8 -i assets/endcard.png \
  -vf "scale=1188:2112,zoompan=z='1+0.03*on/84':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,setsar=1,format=yuv420p" \
  -c:v libx264 -crf 17 $OUT/99.mp4
echo "file '99.mp4'" >> $OUT/list.txt
ffmpeg -nostdin -v error -y -f concat -safe 0 -i $OUT/list.txt -f lavfi -i anullsrc=r=44100:cl=stereo -shortest \
  -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -c:a aac -movflags +faststart GNI-reel-noel-v4.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 GNI-reel-noel-v4.mp4

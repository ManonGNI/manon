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
5983 0.90 1.70 1    les boules arrivent
5986 3.80 0.90 1    sac rouge
5989 0.40 1.00 1    le chien en bonnet de Noël
6001 0.30 1.00 1    boule rouge sur le sapin décoré
6035 0.40 2.60 1    le sapin terminé (la caméra avance)
6037 0.20 1.80 1    panneau lumineux GNI devant le sapin
"
# Les rushs iPhone sont en HDR (HLG / BT.2020) : conversion en SDR BT.709 pour des couleurs justes sur Instagram
SDR="zscale=tin=arib-std-b67:min=bt2020nc:pin=bt2020:rin=tv:t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
TAGS="-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
i=0; : > $OUT/list.txt
while read -r clip ss dur speed note; do
  [ -z "$clip" ] && continue
  i=$((i+1)); f=$(printf "%s/%02d.mp4" $OUT $i)
  EXTRA=""
  # Escalier : horizon redressé (penchait de 1,8°) et cadre resserré x1,45 sur l'escalier et la porte (moins de sol vide)
  [ "$clip" = "2672" ] && EXTRA="rotate=-1.8*PI/180,crop=744:1324:138:24,"
  ffmpeg -nostdin -v error -y -ss $ss -t $dur -i "$RUSH/IMG_$clip.MOV" -an \
    -vf "setpts=PTS/$speed,$SDR,${EXTRA}scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1" \
    -c:v libx264 -crf 17 -preset medium $TAGS $f
  echo "file '$(basename $f)'" >> $OUT/list.txt
done <<< "$SEGMENTS"
# carton final animé (3 s) : neige douce sur fond marine charte, converti en BT.709
python3 -I endcard.py $OUT/end 3
ffmpeg -nostdin -v error -y -framerate 30 -i $OUT/end/%03d.png \
  -vf "scale=out_color_matrix=bt709:out_range=tv,setsar=1,format=yuv420p" \
  -c:v libx264 -crf 14 $TAGS $OUT/99.mp4
echo "file '99.mp4'" >> $OUT/list.txt
ffmpeg -nostdin -v error -y -f concat -safe 0 -i $OUT/list.txt -f lavfi -i anullsrc=r=44100:cl=stereo -shortest \
  -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p $TAGS -c:a aac -movflags +faststart GNI-reel-noel-v10.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 GNI-reel-noel-v10.mp4

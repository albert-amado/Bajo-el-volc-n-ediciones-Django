#!/usr/bin/env bash
# Script de build para despliegue en Render — Bajo el Volcán Ediciones
set -o errexit

python -m pip install --upgrade pip
pip install -r requirements.txt

python manage.py collectstatic --noinput
python manage.py migrate --noinput

#!/bin/sh
# Publica la build (www/) en un bucket S3 con alojamiento web estático.
# Funciona contra LocalStack (AWS_ENDPOINT_URL) o contra AWS real si no se define.
set -eu

BUCKET="${S3_BUCKET:-logitrack-express}"
REGION="${AWS_DEFAULT_REGION:-eu-west-1}"
SRC="${SRC_DIR:-/www}"

echo ">> Endpoint: ${AWS_ENDPOINT_URL:-AWS real}  Bucket: $BUCKET"

if ! aws s3api head-bucket --bucket "$BUCKET" >/dev/null 2>&1; then
  aws s3api create-bucket --bucket "$BUCKET" --region "$REGION" \
    --create-bucket-configuration LocationConstraint="$REGION" >/dev/null
fi

aws s3 website "s3://$BUCKET" --index-document index.html --error-document index.html
aws s3 sync "$SRC" "s3://$BUCKET" --delete --only-show-errors
aws s3api put-bucket-policy --bucket "$BUCKET" --policy "{\"Version\":\"2012-10-17\",\"Statement\":[{\"Effect\":\"Allow\",\"Principal\":\"*\",\"Action\":\"s3:GetObject\",\"Resource\":\"arn:aws:s3:::$BUCKET/*\"}]}"

echo ">> Ficheros publicados:"
aws s3 ls "s3://$BUCKET" --recursive --summarize | tail -2
echo ">> Web: http://$BUCKET.s3-website.localhost.localstack.cloud:4566/"

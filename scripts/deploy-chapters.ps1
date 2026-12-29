# Builds both archive repos (branch static-archive) and publishes them to chapters.ryaneng.land.
param(
    [string]$Site = (Join-Path $PSScriptRoot '..\..\chapters'),
    [string]$Demo = (Join-Path $PSScriptRoot '..\..\demo-chaptersdata')
)
$ErrorActionPreference = 'Stop'
function Assert-Ok($what) { if ($LASTEXITCODE -ne 0) { throw "$what failed." } }
$env:NEXT_TURBOPACK_EXPERIMENTAL_USE_SYSTEM_TLS_CERTS = '1'

foreach ($repo in $Site, $Demo) {
    Push-Location $repo
    try { npm ci; Assert-Ok "npm ci in $repo"; npm run build; Assert-Ok "build in $repo" } finally { Pop-Location }
}

$template = Join-Path $PSScriptRoot '..\services\chapters\template.yaml'
aws cloudformation deploy --template-file (Join-Path $PSScriptRoot '..\services\chapters\ses.yaml') --stack-name chapters-ses --region us-west-2 --no-fail-on-empty-changeset; Assert-Ok 'SES identity deploy'
# Lambda code goes through SAM's managed bucket in us-east-1.
$artifacts = aws s3api list-buckets --query "Buckets[?starts_with(Name, 'aws-sam-cli-managed')].Name" --output text
$artifacts = -split $artifacts | Where-Object { (aws s3api get-bucket-location --bucket $_ --query LocationConstraint --output text) -eq 'None' } | Select-Object -First 1
if (-not $artifacts) { throw 'No SAM artifact bucket in us-east-1.' }
$packaged = Join-Path $env:TEMP 'chapters-packaged.yaml'
aws cloudformation package --template-file $template --s3-bucket $artifacts --output-template-file $packaged | Out-Null; Assert-Ok 'Package'
# First deploy only: add --parameter-overrides ContactRecipient=<verified address>; later runs keep it.
aws cloudformation deploy --template-file $packaged --stack-name chapters-site --region us-east-1 --capabilities CAPABILITY_IAM --no-fail-on-empty-changeset; Assert-Ok 'Stack deploy'
$out = @{}
aws cloudformation describe-stacks --stack-name chapters-site --region us-east-1 --query 'Stacks[0].Outputs' --output json |
    ConvertFrom-Json | ForEach-Object { $_ } | ForEach-Object { $out[$_.OutputKey] = $_.OutputValue }
Assert-Ok 'Reading stack outputs'

aws s3 sync (Join-Path $Site 'out') "s3://$($out.Bucket)" --delete --exclude 'demo/*'; Assert-Ok 'Site upload'
aws s3 sync (Join-Path $Demo 'out') "s3://$($out.Bucket)/demo" --delete; Assert-Ok 'Demo upload'
aws cloudfront create-invalidation --distribution-id $out.DistributionId --paths '/*' | Out-Null; Assert-Ok 'Invalidation'

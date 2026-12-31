# Deploys the intake survey backend, writes its URL into intake.html and asks for the survey password.
# First run: -Recipient <verified SES address>. Every run sets the password again.
# Remove afterwards: aws cloudformation delete-stack --stack-name intake --region us-west-2
param([string]$Recipient)
$ErrorActionPreference = 'Stop'
function Assert-Ok($what) { if ($LASTEXITCODE -ne 0) { throw "$what failed." } }
$root = Split-Path $PSScriptRoot -Parent

$bucket = -split (aws s3api list-buckets --query "Buckets[?starts_with(Name, 'aws-sam-cli-managed')].Name" --output text) |
    Where-Object { (aws s3api get-bucket-location --bucket $_ --query LocationConstraint --output text) -eq 'us-west-2' } |
    Select-Object -First 1
if (-not $bucket) { throw 'No SAM artifact bucket in us-west-2.' }
$packaged = Join-Path $env:TEMP 'intake-packaged.yaml'
aws cloudformation package --template-file (Join-Path $root 'services\intake\template.yaml') --s3-bucket $bucket --output-template-file $packaged | Out-Null; Assert-Ok 'Package'

# Prompted, so the password stays out of the repo and shell history.
$secure = Read-Host 'Password for the survey (12+ characters, no spaces or double quotes)' -AsSecureString
$password = (New-Object Net.NetworkCredential('', $secure)).Password
if ($password -notmatch '^[!#-~]{12,}$') { throw 'That password does not meet the rules.' }
$overrides = @("IntakeKey=$password")
if ($Recipient) { $overrides += "Recipient=$Recipient" }
aws cloudformation deploy --template-file $packaged --stack-name intake --region us-west-2 --capabilities CAPABILITY_IAM --parameter-overrides @overrides; Assert-Ok 'Stack deploy'
$url = aws cloudformation describe-stacks --stack-name intake --region us-west-2 --query 'Stacks[0].Outputs[0].OutputValue' --output text; Assert-Ok 'Reading stack output'

$page = Join-Path $root 'intake.html'
$html = [IO.File]::ReadAllText($page)
$line = 'const API = ["''][^"'']*["''];'  # either quote style, a formatter may change it
if ($html -notmatch $line) { throw 'No API line in intake.html.' }
$html = $html -replace $line, "const API = '$url';"
[IO.File]::WriteAllText($page, $html, (New-Object Text.UTF8Encoding($false)))
Write-Output "Commit and push intake.html, then send https://ryaneng.land/intake.html and, separately, the password."

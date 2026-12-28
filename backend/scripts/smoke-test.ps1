param(
  [string]$BaseUrl = "http://localhost:8080",
  [string]$Email = "smoke_$(Get-Random)@example.com",
  [string]$Password = "SmokePass123!"
)
$ErrorActionPreference = "Stop"

Write-Host "1. Registering $Email..."
$reg = Invoke-RestMethod -Method Post -Uri "$BaseUrl/api/auth/register" 
  -ContentType "application/json" 
  -Body (@{ name = "Smoke Test"; email = $Email; password = $Password } | ConvertTo-Json)
$headers = @{ Authorization = "Bearer $($reg.token)" }

Write-Host "2. Listing categories..."
$cats = Invoke-RestMethod -Method Get -Uri "$BaseUrl/api/categories" -Headers $headers
if ($cats.Count -lt 1) { throw "Expected seeded categories" }

Write-Host "3. Creating a document..."
$doc = Invoke-RestMethod -Method Post -Uri "$BaseUrl/api/documents" 
  -Headers $headers -ContentType "application/json" 
  -Body (@{
    title = "Smoke Test Passport"
    documentNumber = "SMK-001"
    categoryId = $cats[0].id
    issuer = "Test Authority"
    issueDate = (Get-Date).AddYears(-1).ToString("yyyy-MM-dd")
    expiryDate = (Get-Date).AddDays(15).ToString("yyyy-MM-dd")
    reminderDays = 30
    notes = "Temporary smoke test document"
    renewal = $false
  } | ConvertTo-Json)

Write-Host "4. Deleting smoke test document #$($doc.id)..."
Invoke-RestMethod -Method Delete -Uri "$BaseUrl/api/documents/$($doc.id)" -Headers $headers | Out-Null

Write-Host "Smoke test PASSED."
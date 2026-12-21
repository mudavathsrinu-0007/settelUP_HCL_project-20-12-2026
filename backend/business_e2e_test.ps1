param(
    [string]$BaseUrl = 'http://localhost:8080'
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Net.Http

$baseUrl = $BaseUrl
$ts = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
$pass = "TestPass!$ts"

$srinuEmail    = "srinu.$ts@settleup.local"
$rahulEmail    = "rahul.$ts@settleup.local"
$raviEmail     = "ravi.$ts@settleup.local"
$outsiderEmail = "outsider.$ts@settleup.local"
$guestEmail    = "guest.$ts@settleup.local"

function New-Session {
    $handler = New-Object System.Net.Http.HttpClientHandler
    $handler.UseCookies = $true
    $handler.CookieContainer = New-Object System.Net.CookieContainer
    $client = New-Object System.Net.Http.HttpClient($handler)
    $client.BaseAddress = [Uri]$baseUrl
    return @{ Client = $client; Handler = $handler }
}

function Invoke-Api {
    param(
        $Session,
        [string]$Method,
        [string]$Path,
        [object]$Body = $null,
        [switch]$AutoXsrf
    )
    $req = New-Object System.Net.Http.HttpRequestMessage([System.Net.Http.HttpMethod]::new($Method), $Path)
    if ($AutoXsrf) {
        $null = $Session.Client.GetAsync('/api/auth/csrf').GetAwaiter().GetResult()
        $cookies = $Session.Handler.CookieContainer.GetCookies([Uri]$baseUrl)
        $xsrf = $cookies['XSRF-TOKEN']
        if ($xsrf) {
            $req.Headers.Add('X-XSRF-TOKEN', [Uri]::UnescapeDataString($xsrf.Value))
        }
    }
    if ($null -ne $Body) {
        $json = $Body | ConvertTo-Json -Depth 10 -Compress
        $req.Content = New-Object System.Net.Http.StringContent($json, [System.Text.Encoding]::UTF8, 'application/json')
    }
    $resp = $Session.Client.SendAsync($req).GetAwaiter().GetResult()
    $respBody = $resp.Content.ReadAsStringAsync().GetAwaiter().GetResult()
    return @{
        Status = [int]$resp.StatusCode
        Body = $respBody
        Cookies = $Session.Handler.CookieContainer.GetCookies([Uri]$baseUrl)
    }
}

$results = New-Object System.Collections.Generic.List[object]
function Add-Result($id, $scenario, $endpoint, $expected, $actual, $passFlag, $note = '') {
    $results.Add([PSCustomObject]@{
        ID       = $id
        Scenario = $scenario
        Endpoint = $endpoint
        Expected = $expected
        Actual   = $actual
        Status   = if ($passFlag) { 'PASS' } else { 'FAIL' }
        Note     = $note
    })
}

# Sessions
$sessSrinu    = New-Session
$sessRahul    = New-Session
$sessRavi     = New-Session
$sessOutsider = New-Session

# 1. Register Srinu, Rahul, Ravi, Outsider
$regS = Invoke-Api -Session $sessSrinu    -Method 'POST' -Path '/api/auth/register' -AutoXsrf -Body @{ name='Srinu';    email=$srinuEmail;    password=$pass }
$regH = Invoke-Api -Session $sessRahul    -Method 'POST' -Path '/api/auth/register' -AutoXsrf -Body @{ name='Rahul';    email=$rahulEmail;    password=$pass }
$regV = Invoke-Api -Session $sessRavi     -Method 'POST' -Path '/api/auth/register' -AutoXsrf -Body @{ name='Ravi';     email=$raviEmail;     password=$pass }
$regO = Invoke-Api -Session $sessOutsider -Method 'POST' -Path '/api/auth/register' -AutoXsrf -Body @{ name='Outsider'; email=$outsiderEmail; password=$pass }
$all201 = ($regS.Status -eq 201 -and $regH.Status -eq 201 -and $regV.Status -eq 201 -and $regO.Status -eq 201)
Add-Result 1 'Register Srinu, Rahul, Ravi, Outsider' 'POST /api/auth/register' '201 (x4)' "$($regS.Status),$($regH.Status),$($regV.Status),$($regO.Status)" $all201

$srinuUserId    = ($regS.Body | ConvertFrom-Json).id
$rahulUserId    = ($regH.Body | ConvertFrom-Json).id
$raviUserId     = ($regV.Body | ConvertFrom-Json).id
$outsiderUserId = ($regO.Body | ConvertFrom-Json).id

# 2. Login with separate authenticated sessions
$sessSrinu    = New-Session
$sessRahul    = New-Session
$sessRavi     = New-Session
$sessOutsider = New-Session
$logS = Invoke-Api -Session $sessSrinu    -Method 'POST' -Path '/api/auth/login' -AutoXsrf -Body @{ email=$srinuEmail;    password=$pass }
$logH = Invoke-Api -Session $sessRahul    -Method 'POST' -Path '/api/auth/login' -AutoXsrf -Body @{ email=$rahulEmail;    password=$pass }
$logV = Invoke-Api -Session $sessRavi     -Method 'POST' -Path '/api/auth/login' -AutoXsrf -Body @{ email=$raviEmail;     password=$pass }
$logO = Invoke-Api -Session $sessOutsider -Method 'POST' -Path '/api/auth/login' -AutoXsrf -Body @{ email=$outsiderEmail; password=$pass }
$all200 = ($logS.Status -eq 200 -and $logH.Status -eq 200 -and $logV.Status -eq 200 -and $logO.Status -eq 200)
$cookiesOk = ($null -ne $logS.Cookies['access_token'] -and $null -ne $logH.Cookies['access_token'] -and $null -ne $logV.Cookies['access_token'] -and $null -ne $logO.Cookies['access_token'])
Add-Result 2 'Login with separate sessions & JWT cookies' 'POST /api/auth/login' '200 + cookies' "$($logS.Status),$($logH.Status),$($logV.Status),$($logO.Status)" ($all200 -and $cookiesOk)

# Ensure linked Member profiles exist for Rahul, Ravi, Outsider via GET /api/members
$srinuId    = ((Invoke-Api -Session $sessSrinu    -Method 'GET' -Path '/api/members').Body | ConvertFrom-Json | Where-Object { $_.linkedUserId -eq $srinuUserId }).id
$rahulId    = ((Invoke-Api -Session $sessRahul    -Method 'GET' -Path '/api/members').Body | ConvertFrom-Json | Where-Object { $_.linkedUserId -eq $rahulUserId }).id
$raviId     = ((Invoke-Api -Session $sessRavi     -Method 'GET' -Path '/api/members').Body | ConvertFrom-Json | Where-Object { $_.linkedUserId -eq $raviUserId }).id
$outsiderId = ((Invoke-Api -Session $sessOutsider -Method 'GET' -Path '/api/members').Body | ConvertFrom-Json | Where-Object { $_.linkedUserId -eq $outsiderUserId }).id

# 3. Create Goa Trip group as Srinu
$grpResp = Invoke-Api -Session $sessSrinu -Method 'POST' -Path '/api/groups' -AutoXsrf -Body @{ name="Goa Trip $ts"; description='Goa expenses' }
$grpJson = if ($grpResp.Body) { $grpResp.Body | ConvertFrom-Json } else { $null }
$groupId = if ($grpJson) { $grpJson.id } else { 0 }
Add-Result 3 'Create Goa Trip group as Srinu' 'POST /api/groups' '201' $grpResp.Status ($grpResp.Status -eq 201)

# 4. Verify creator is automatically added
$creatorAdded = ($null -ne $grpJson) -and (@($grpJson.members | Where-Object { $_.id -eq $srinuId }).Count -eq 1)
Add-Result 4 'Verify creator automatically added to members' 'POST /api/groups' 'Creator in members' "inMembers=$creatorAdded" $creatorAdded

# 5. Add Rahul and Ravi
$addH = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$groupId/members" -AutoXsrf -Body @{ email=$rahulEmail }
$addV = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$groupId/members" -AutoXsrf -Body @{ email=$raviEmail }
Add-Result 5 'Add Rahul and Ravi to group' "POST /api/groups/$groupId/members" '200 (x2)' "$($addH.Status),$($addV.Status)" ($addH.Status -eq 200 -and $addV.Status -eq 200)

# 6. Duplicate member rejection
$addDup = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$groupId/members" -AutoXsrf -Body @{ email=$rahulEmail }
Add-Result 6 'Duplicate member rejection' "POST /api/groups/$groupId/members" '409' $addDup.Status ($addDup.Status -eq 409)

# 7. Unregistered participant rejection
$addUnreg = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$groupId/members" -AutoXsrf -Body @{ email="missing.$ts@settleup.local" }
Add-Result 7 'Unregistered participant rejection' "POST /api/groups/$groupId/members" '404' $addUnreg.Status ($addUnreg.Status -eq 404)

# 8. Retrieve my groups
$myGrps = Invoke-Api -Session $sessRahul -Method 'GET' -Path '/api/groups'
$myGrpsOk = ($myGrps.Status -eq 200) -and (@(($myGrps.Body | ConvertFrom-Json) | Where-Object { $_.id -eq $groupId }).Count -eq 1)
Add-Result 8 'Retrieve authenticated user groups' 'GET /api/groups' '200 + group present' $myGrps.Status $myGrpsOk

# 9. Retrieve group details
$grpDet = Invoke-Api -Session $sessRavi -Method 'GET' -Path "/api/groups/$groupId"
$grpDetOk = ($grpDet.Status -eq 200) -and ((($grpDet.Body | ConvertFrom-Json).members).Count -eq 3)
Add-Result 9 'Retrieve group details' "GET /api/groups/$groupId" '200 + 3 members' $grpDet.Status $grpDetOk

# 10. Equal expense: Srinu pays 1200
$exp1 = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$groupId/expenses" -AutoXsrf -Body @{
    description='Dinner'; amount=1200; paidById=$srinuId; splitType='EQUAL'
    splits=@(@{memberId=$srinuId}, @{memberId=$rahulId}, @{memberId=$raviId})
}
Add-Result 10 'Create equal split expense (1200)' "POST /api/groups/$groupId/expenses" '201' $exp1.Status ($exp1.Status -eq 201)

# 11. Exact expense: Rahul pays 3000 (1500, 1000, 500)
$exp2 = Invoke-Api -Session $sessRahul -Method 'POST' -Path "/api/groups/$groupId/expenses" -AutoXsrf -Body @{
    description='Hotel'; amount=3000; paidById=$rahulId; splitType='EXACT'
    splits=@(@{memberId=$srinuId; value=1500}, @{memberId=$rahulId; value=1000}, @{memberId=$raviId; value=500})
}
Add-Result 11 'Create exact split expense (3000)' "POST /api/groups/$groupId/expenses" '201' $exp2.Status ($exp2.Status -eq 201)

# 12. Percentage expense: Ravi pays 1000 (50%, 30%, 20%)
$exp3 = Invoke-Api -Session $sessRavi -Method 'POST' -Path "/api/groups/$groupId/expenses" -AutoXsrf -Body @{
    description='Transport'; amount=1000; paidById=$raviId; splitType='PERCENTAGE'
    splits=@(@{memberId=$srinuId; value=50}, @{memberId=$rahulId; value=30}, @{memberId=$raviId; value=20})
}
Add-Result 12 'Create percentage split expense (1000)' "POST /api/groups/$groupId/expenses" '201' $exp3.Status ($exp3.Status -eq 201)

# 13. Rounding test in separate group: 1000 / 3
$grpRnd = Invoke-Api -Session $sessSrinu -Method 'POST' -Path '/api/groups' -AutoXsrf -Body @{ name="Rounding $ts"; description='Rounding test' }
$grpRndId = ($grpRnd.Body | ConvertFrom-Json).id
$null = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$grpRndId/members" -AutoXsrf -Body @{ memberId=$rahulId }
$null = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$grpRndId/members" -AutoXsrf -Body @{ memberId=$raviId }
$expRnd = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$grpRndId/expenses" -AutoXsrf -Body @{
    description='Split 1000 by 3'; amount=1000; paidById=$srinuId; splitType='EQUAL'
    splits=@(@{memberId=$srinuId}, @{memberId=$rahulId}, @{memberId=$raviId})
}
$rndOk = $false
$rndSum = 0
if ($expRnd.Status -eq 201) {
    $rndSplits = ($expRnd.Body | ConvertFrom-Json).splits
    $rndSum = ($rndSplits | Measure-Object -Property amount -Sum).Sum
    $rndOk = ([decimal]$rndSum -eq 1000.00)
}
Add-Result 13 'Monetary rounding (1000 / 3 = 1000.00)' "POST /api/groups/$grpRndId/expenses" '201 + sum=1000' "$($expRnd.Status) sum=$rndSum" $rndOk

# 14. Invalid exact split total
$badExact = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$groupId/expenses" -AutoXsrf -Body @{
    description='Bad Exact'; amount=500; paidById=$srinuId; splitType='EXACT'
    splits=@(@{memberId=$srinuId; value=200}, @{memberId=$rahulId; value=200})
}
Add-Result 14 'Reject invalid exact split total' "POST /api/groups/$groupId/expenses" '400' $badExact.Status ($badExact.Status -eq 400)

# 15. Invalid percentage total
$badPct = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$groupId/expenses" -AutoXsrf -Body @{
    description='Bad Pct'; amount=500; paidById=$srinuId; splitType='PERCENTAGE'
    splits=@(@{memberId=$srinuId; value=50}, @{memberId=$rahulId; value=40})
}
Add-Result 15 'Reject invalid percentage total' "POST /api/groups/$groupId/expenses" '400' $badPct.Status ($badPct.Status -eq 400)

# 16. Duplicate expense participants
$badDupPart = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$groupId/expenses" -AutoXsrf -Body @{
    description='Dup Part'; amount=500; paidById=$srinuId; splitType='EQUAL'
    splits=@(@{memberId=$srinuId}, @{memberId=$srinuId})
}
Add-Result 16 'Reject duplicate expense participants' "POST /api/groups/$groupId/expenses" '400' $badDupPart.Status ($badDupPart.Status -eq 400)

# 17. Negative expense amount
$badNeg = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$groupId/expenses" -AutoXsrf -Body @{
    description='Neg Amt'; amount=-100; paidById=$srinuId; splitType='EQUAL'
    splits=@(@{memberId=$srinuId}, @{memberId=$rahulId})
}
Add-Result 17 'Reject negative expense amount' "POST /api/groups/$groupId/expenses" '400' $badNeg.Status ($badNeg.Status -eq 400)

# 18. Retrieve expense history
$expHist = Invoke-Api -Session $sessSrinu -Method 'GET' -Path "/api/groups/$groupId/expenses"
$expCount = if ($expHist.Status -eq 200) { ($expHist.Body | ConvertFrom-Json).Count } else { 0 }
Add-Result 18 'Retrieve expense history (3 valid expenses)' "GET /api/groups/$groupId/expenses" '200 + count=3' "$($expHist.Status) count=$expCount" ($expHist.Status -eq 200 -and $expCount -eq 3)

# 19. Verify net balances: Srinu -1200, Rahul +1300, Ravi -100
$bal1 = Invoke-Api -Session $sessSrinu -Method 'GET' -Path "/api/groups/$groupId/balances"
$bal1List = if ($bal1.Status -eq 200) { $bal1.Body | ConvertFrom-Json } else { @() }
$bS = ($bal1List | Where-Object { $_.memberId -eq $srinuId }).netBalance
$bH = ($bal1List | Where-Object { $_.memberId -eq $rahulId }).netBalance
$bV = ($bal1List | Where-Object { $_.memberId -eq $raviId }).netBalance
$bal1Ok = ($bal1.Status -eq 200 -and [decimal]$bS -eq -1200 -and [decimal]$bH -eq 1300 -and [decimal]$bV -eq -100)
Add-Result 19 'Verify net balances (-1200, +1300, -100)' "GET /api/groups/$groupId/balances" '200 (-1200,+1300,-100)' "$($bal1.Status) ($bS,$bH,$bV)" $bal1Ok

# 20. Verify simplified debts: Srinu->Rahul 1200, Ravi->Rahul 100
$debt1 = Invoke-Api -Session $sessSrinu -Method 'GET' -Path "/api/groups/$groupId/debts"
$debt1List = if ($debt1.Status -eq 200) { $debt1.Body | ConvertFrom-Json } else { @() }
$d1Ok = ($debt1.Status -eq 200 -and @($debt1List).Count -eq 2 -and
    (@($debt1List | Where-Object { $_.fromMemberId -eq $srinuId -and $_.toMemberId -eq $rahulId -and [decimal]$_.amount -eq 1200 }).Count -eq 1) -and
    (@($debt1List | Where-Object { $_.fromMemberId -eq $raviId -and $_.toMemberId -eq $rahulId -and [decimal]$_.amount -eq 100 }).Count -eq 1))
Add-Result 20 'Verify simplified debts (1200, 100)' "GET /api/groups/$groupId/debts" '200 + 2 debts' "$($debt1.Status) count=$($debt1List.Count)" $d1Ok

# 21. Partial settlement 500 Srinu -> Rahul
$set1 = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$groupId/settlements" -AutoXsrf -Body @{
    paidById=$srinuId; paidToId=$rahulId; amount=500
}
Add-Result 21 'Record partial settlement (500)' "POST /api/groups/$groupId/settlements" '201' $set1.Status ($set1.Status -eq 201)

# 22. Verify updated balances (-700, +800, -100)
$bal2 = Invoke-Api -Session $sessSrinu -Method 'GET' -Path "/api/groups/$groupId/balances"
$bal2List = $bal2.Body | ConvertFrom-Json
$b2S = ($bal2List | Where-Object { $_.memberId -eq $srinuId }).netBalance
$b2H = ($bal2List | Where-Object { $_.memberId -eq $rahulId }).netBalance
$b2V = ($bal2List | Where-Object { $_.memberId -eq $raviId }).netBalance
$bal2Ok = ($bal2.Status -eq 200 -and [decimal]$b2S -eq -700 -and [decimal]$b2H -eq 800 -and [decimal]$b2V -eq -100)
Add-Result 22 'Verify updated balances (-700, +800, -100)' "GET /api/groups/$groupId/balances" '200 (-700,+800,-100)' "$($bal2.Status) ($b2S,$b2H,$b2V)" $bal2Ok

# 23. Remaining settlement 700 Srinu -> Rahul
$set2 = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$groupId/settlements" -AutoXsrf -Body @{
    paidById=$srinuId; paidToId=$rahulId; amount=700
}
Add-Result 23 'Record remaining settlement (700)' "POST /api/groups/$groupId/settlements" '201' $set2.Status ($set2.Status -eq 201)

# 24. Settlement 100 Ravi -> Rahul
$set3 = Invoke-Api -Session $sessRavi -Method 'POST' -Path "/api/groups/$groupId/settlements" -AutoXsrf -Body @{
    paidById=$raviId; paidToId=$rahulId; amount=100
}
Add-Result 24 'Record settlement (100 Ravi->Rahul)' "POST /api/groups/$groupId/settlements" '201' $set3.Status ($set3.Status -eq 201)

# 25. Verify all balances 0
$bal3 = Invoke-Api -Session $sessSrinu -Method 'GET' -Path "/api/groups/$groupId/balances"
$bal3List = $bal3.Body | ConvertFrom-Json
$b3S = ($bal3List | Where-Object { $_.memberId -eq $srinuId }).netBalance
$b3H = ($bal3List | Where-Object { $_.memberId -eq $rahulId }).netBalance
$b3V = ($bal3List | Where-Object { $_.memberId -eq $raviId }).netBalance
$bal3Ok = ($bal3.Status -eq 200 -and [decimal]$b3S -eq 0 -and [decimal]$b3H -eq 0 -and [decimal]$b3V -eq 0)
Add-Result 25 'Verify all net balances become zero' "GET /api/groups/$groupId/balances" '200 (0,0,0)' "$($bal3.Status) ($b3S,$b3H,$b3V)" $bal3Ok

# 26. Reject excessive settlement & self-settlement
$badExcess = Invoke-Api -Session $sessRahul -Method 'POST' -Path "/api/groups/$grpRndId/settlements" -AutoXsrf -Body @{
    paidById=$rahulId; paidToId=$srinuId; amount=9999
}
$badSelf = Invoke-Api -Session $sessRahul -Method 'POST' -Path "/api/groups/$grpRndId/settlements" -AutoXsrf -Body @{
    paidById=$rahulId; paidToId=$rahulId; amount=10
}
Add-Result 26 'Reject excessive & self-settlement' "POST /api/groups/$grpRndId/settlements" '400, 400' "$($badExcess.Status),$($badSelf.Status)" ($badExcess.Status -eq 400 -and $badSelf.Status -eq 400)

# 27. Retrieve settlement history
$setHist = Invoke-Api -Session $sessSrinu -Method 'GET' -Path "/api/groups/$groupId/settlements"
$setCount = if ($setHist.Status -eq 200) { ($setHist.Body | ConvertFrom-Json).Count } else { 0 }
Add-Result 27 'Retrieve settlement history (3 settlements)' "GET /api/groups/$groupId/settlements" '200 + count=3' "$($setHist.Status) count=$setCount" ($setHist.Status -eq 200 -and $setCount -eq 3)

# 28. Outsider cannot access group endpoints
$o1 = (Invoke-Api -Session $sessOutsider -Method 'GET' -Path "/api/groups/$groupId").Status
$o2 = (Invoke-Api -Session $sessOutsider -Method 'GET' -Path "/api/groups/$groupId/expenses").Status
$o3 = (Invoke-Api -Session $sessOutsider -Method 'GET' -Path "/api/groups/$groupId/balances").Status
$o4 = (Invoke-Api -Session $sessOutsider -Method 'GET' -Path "/api/groups/$groupId/debts").Status
$o5 = (Invoke-Api -Session $sessOutsider -Method 'GET' -Path "/api/groups/$groupId/settlements").Status
Add-Result 28 'Outsider blocked from all group endpoints' "GET /api/groups/$groupId/*" '403 (x5)' "$o1,$o2,$o3,$o4,$o5" ($o1 -eq 403 -and $o2 -eq 403 -and $o3 -eq 403 -and $o4 -eq 403 -and $o5 -eq 403)

# 29. Unauthenticated request rejected
$sessAnon = New-Session
$unauth = Invoke-Api -Session $sessAnon -Method 'GET' -Path '/api/groups'
Add-Result 29 'Unauthenticated request rejected' 'GET /api/groups' '401' $unauth.Status ($unauth.Status -eq 401)

# 30. POST without CSRF rejected
$noCsrf = Invoke-Api -Session $sessSrinu -Method 'POST' -Path '/api/groups' -Body @{ name='NoCSRF'; description='x' }
Add-Result 30 'POST without CSRF rejected' 'POST /api/groups' '403' $noCsrf.Status ($noCsrf.Status -eq 403)

# 31. Linked account holder cannot have another user record their repayment
$otherRepay = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$grpRndId/settlements" -AutoXsrf -Body @{
    paidById=$rahulId; paidToId=$srinuId; amount=10
}
Add-Result 31 'Cannot record another linked user repayment' "POST /api/groups/$grpRndId/settlements" '403' $otherRepay.Status ($otherRepay.Status -eq 403)

# 32. Outsider cannot add members to group
$outsiderAdd = Invoke-Api -Session $sessOutsider -Method 'POST' -Path "/api/groups/$groupId/members" -AutoXsrf -Body @{ email=$outsiderEmail }
Add-Result 32 'Outsider cannot add group members' "POST /api/groups/$groupId/members" '403' $outsiderAdd.Status ($outsiderAdd.Status -eq 403)

# 33. Concurrent settlement requests
$grpConc = Invoke-Api -Session $sessSrinu -Method 'POST' -Path '/api/groups' -AutoXsrf -Body @{ name="Concurrent $ts"; description='Concurrency test' }
$grpConcId = ($grpConc.Body | ConvertFrom-Json).id
$null = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$grpConcId/members" -AutoXsrf -Body @{ memberId=$rahulId }
$null = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$grpConcId/expenses" -AutoXsrf -Body @{
    description='Conc Exp'; amount=400; paidById=$srinuId; splitType='EQUAL'
    splits=@(@{memberId=$srinuId}, @{memberId=$rahulId})
}
$jobScript = {
    param($baseUrl, $email, $pass, $grpId, $paidById, $paidToId)
    Add-Type -AssemblyName System.Net.Http
    $h = New-Object System.Net.Http.HttpClientHandler
    $h.UseCookies = $true
    $h.CookieContainer = New-Object System.Net.CookieContainer
    $c = New-Object System.Net.Http.HttpClient($h)
    $c.BaseAddress = [Uri]$baseUrl
    $null = $c.GetAsync('/api/auth/csrf').GetAwaiter().GetResult()
    $xsrf = [Uri]::UnescapeDataString($h.CookieContainer.GetCookies([Uri]$baseUrl)['XSRF-TOKEN'].Value)
    $req1 = New-Object System.Net.Http.HttpRequestMessage([System.Net.Http.HttpMethod]::Post, '/api/auth/login')
    $req1.Headers.Add('X-XSRF-TOKEN', $xsrf)
    $req1.Content = New-Object System.Net.Http.StringContent((@{email=$email; password=$pass}|ConvertTo-Json -Compress), [System.Text.Encoding]::UTF8, 'application/json')
    $null = $c.SendAsync($req1).GetAwaiter().GetResult()
    $null = $c.GetAsync('/api/auth/csrf').GetAwaiter().GetResult()
    $xsrf2 = [Uri]::UnescapeDataString($h.CookieContainer.GetCookies([Uri]$baseUrl)['XSRF-TOKEN'].Value)
    $req2 = New-Object System.Net.Http.HttpRequestMessage([System.Net.Http.HttpMethod]::Post, "/api/groups/$grpId/settlements")
    $req2.Headers.Add('X-XSRF-TOKEN', $xsrf2)
    $req2.Content = New-Object System.Net.Http.StringContent((@{paidById=$paidById; paidToId=$paidToId; amount=200}|ConvertTo-Json -Compress), [System.Text.Encoding]::UTF8, 'application/json')
    $r2 = $c.SendAsync($req2).GetAwaiter().GetResult()
    return [int]$r2.StatusCode
}
$j1 = Start-Job -ScriptBlock $jobScript -ArgumentList $baseUrl, $rahulEmail, $pass, $grpConcId, $rahulId, $srinuId
$j2 = Start-Job -ScriptBlock $jobScript -ArgumentList $baseUrl, $rahulEmail, $pass, $grpConcId, $rahulId, $srinuId
$concStatuses = @(Receive-Job -Job $j1 -Wait; Receive-Job -Job $j2 -Wait)
Remove-Job $j1, $j2
$conc201Count = ($concStatuses | Where-Object { $_ -eq 201 }).Count
$concFailCount = ($concStatuses | Where-Object { $_ -ne 201 }).Count
$concBal = (Invoke-Api -Session $sessSrinu -Method 'GET' -Path "/api/groups/$grpConcId/balances").Body | ConvertFrom-Json
$concBalZero = (($concBal | Where-Object { [decimal]$_.netBalance -ne 0 }).Count -eq 0)
Add-Result 33 'Concurrent excessive settlements prevented' "POST /api/groups/$grpConcId/settlements" 'One 201, one 400, net=0' "statuses=$($concStatuses -join ','), netZero=$concBalZero" ($conc201Count -eq 1 -and $concFailCount -eq 1 -and $concBalZero)

# 34. Multi-creditor/debtor simplified debts executable
$grpDebt = Invoke-Api -Session $sessSrinu -Method 'POST' -Path '/api/groups' -AutoXsrf -Body @{ name="MultiDebt $ts"; description='Backtracking compat test' }
$grpDebtId = ($grpDebt.Body | ConvertFrom-Json).id
$null = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$grpDebtId/members" -AutoXsrf -Body @{ memberId=$rahulId }
$null = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$grpDebtId/members" -AutoXsrf -Body @{ memberId=$raviId }
$null = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$grpDebtId/members" -AutoXsrf -Body @{ memberId=$outsiderId }
$null = Invoke-Api -Session $sessRavi -Method 'POST' -Path "/api/groups/$grpDebtId/expenses" -AutoXsrf -Body @{
    description='Exp C'; amount=400; paidById=$raviId; splitType='EXACT'
    splits=@(@{memberId=$srinuId; value=250}, @{memberId=$rahulId; value=150})
}
$null = Invoke-Api -Session $sessOutsider -Method 'POST' -Path "/api/groups/$grpDebtId/expenses" -AutoXsrf -Body @{
    description='Exp D'; amount=400; paidById=$outsiderId; splitType='EXACT'
    splits=@(@{memberId=$srinuId; value=250}, @{memberId=$rahulId; value=150})
}
$multiDebts = (Invoke-Api -Session $sessSrinu -Method 'GET' -Path "/api/groups/$grpDebtId/debts").Body | ConvertFrom-Json
$allExec = $true
$execNotes = @()
foreach ($d in $multiDebts) {
    $senderSess = switch ($d.fromMemberId) {
        $srinuId { $sessSrinu }
        $rahulId { $sessRahul }
        $raviId  { $sessRavi }
        $outsiderId { $sessOutsider }
    }
    $sr = Invoke-Api -Session $senderSess -Method 'POST' -Path "/api/groups/$grpDebtId/settlements" -AutoXsrf -Body @{
        paidById=$d.fromMemberId; paidToId=$d.toMemberId; amount=$d.amount
    }
    $execNotes += "$($d.fromMemberName)->$($d.toMemberName):$($d.amount)=>$($sr.Status)"
    if ($sr.Status -ne 201) { $allExec = $false }
}
Add-Result 34 'Multi-creditor/debtor simplified debts executable' "GET/POST /api/groups/$grpDebtId/debts|settlements" 'All suggested debts 201' ($execNotes -join '; ') $allExec

# 35. Member registration without password, duplicate rejection, invalid email rejection
$mReg = Invoke-Api -Session $sessSrinu -Method 'POST' -Path '/api/members' -AutoXsrf -Body @{ name='Guest Maya'; email=$guestEmail }
$mJson = if ($mReg.Status -eq 201) { $mReg.Body | ConvertFrom-Json } else { $null }
$guestMemberId = if ($mJson) { $mJson.id } else { 0 }
$mDup = Invoke-Api -Session $sessSrinu -Method 'POST' -Path '/api/members' -AutoXsrf -Body @{ name='Guest Maya 2'; email=$guestEmail }
$mBad = Invoke-Api -Session $sessSrinu -Method 'POST' -Path '/api/members' -AutoXsrf -Body @{ name='Bad'; email='not-an-email' }
$mOk = ($mReg.Status -eq 201 -and $mJson.guest -eq $true -and $null -eq $mJson.linkedUserId -and $mDup.Status -eq 409 -and $mBad.Status -eq 400)
Add-Result 35 'Member registration (no password), duplicate & invalid email' 'POST /api/members' '201, 409, 400' "$($mReg.Status),$($mDup.Status),$($mBad.Status)" $mOk

# 36. Exact-email search for registered participant
$mSearch = Invoke-Api -Session $sessRahul -Method 'GET' -Path "/api/members/search?email=$guestEmail"
$mSearchOk = ($mSearch.Status -eq 200) -and ((($mSearch.Body | ConvertFrom-Json).id) -eq $guestMemberId)
Add-Result 36 'Exact-email search for participant' 'GET /api/members/search' '200 + guestMemberId' $mSearch.Status $mSearchOk

# 37. Non-creator group member (Rahul) adds guest participant to group & creates expenses
$grpGuest = Invoke-Api -Session $sessSrinu -Method 'POST' -Path '/api/groups' -AutoXsrf -Body @{ name="Guest Group $ts"; description='Guest test' }
$grpGuestId = ($grpGuest.Body | ConvertFrom-Json).id
$null = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$grpGuestId/members" -AutoXsrf -Body @{ memberId=$rahulId }
$addByNonCreator = Invoke-Api -Session $sessRahul -Method 'POST' -Path "/api/groups/$grpGuestId/members" -AutoXsrf -Body @{ memberId=$guestMemberId }
$expGuest = Invoke-Api -Session $sessSrinu -Method 'POST' -Path "/api/groups/$grpGuestId/expenses" -AutoXsrf -Body @{
    description='Guest Dinner'; amount=300; paidById=$srinuId; splitType='EQUAL'
    splits=@(@{memberId=$srinuId}, @{memberId=$rahulId}, @{memberId=$guestMemberId})
}
Add-Result 37 'Non-creator member adds guest & splits expense' "POST /api/groups/$grpGuestId/members|expenses" '200, 201' "$($addByNonCreator.Status),$($expGuest.Status)" ($addByNonCreator.Status -eq 200 -and $expGuest.Status -eq 201)

# 38. Authenticated group member (Rahul) records guest settlement on guest behalf with audit recordedByUserId
$guestSet = Invoke-Api -Session $sessRahul -Method 'POST' -Path "/api/groups/$grpGuestId/settlements" -AutoXsrf -Body @{
    paidById=$guestMemberId; paidToId=$srinuId; amount=100
}
$guestSetJson = if ($guestSet.Status -eq 201) { $guestSet.Body | ConvertFrom-Json } else { $null }
$guestSetOk = ($guestSet.Status -eq 201 -and $guestSetJson.recordedByUserId -eq $rahulUserId)
Add-Result 38 'Guest settlement recorded by group member with audit user' "POST /api/groups/$grpGuestId/settlements" '201 + recordedByUserId=Rahul' "$($guestSet.Status) rec=$($guestSetJson.recordedByUserId)" $guestSetOk

$results | ForEach-Object { "$($_.ID)|$($_.Status)|$($_.Endpoint)|$($_.Expected)|$($_.Actual)|$($_.Note)" }
"GOA_GROUP_ID=$groupId"
"GUEST_GROUP_ID=$grpGuestId"

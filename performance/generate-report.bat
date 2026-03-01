@echo off
REM Performance Test Report Generator for Windows
REM Run this script to generate complete performance analysis data

echo ===================================
echo Performance Test Report Generator
echo ===================================
echo.

REM Create reports directory
if not exist "performance\reports" mkdir "performance\reports"

REM Get current timestamp
for /f "tokens=2 delims==" %%I in ('wmic os get localdatetime /value') do set datetime=%%I
set TIMESTAMP=%datetime:~0,8%_%datetime:~8,6%

echo Starting performance tests...
echo Timestamp: %TIMESTAMP%
echo.

REM Run frontend load test
echo [1/3] Running frontend load test...
call npm run perf:frontend -- --output "performance/reports/frontend-%TIMESTAMP%.json"

REM Run user flows test
echo [2/3] Running user flows test...
call npx artillery run performance/user-flows.yml --output "performance/reports/flows-%TIMESTAMP%.json"

REM Run blockchain simulation
echo [3/3] Running blockchain simulation...
call npx artillery run performance/blockchain-simulation.yml --output "performance/reports/blockchain-%TIMESTAMP%.json"

REM Generate HTML reports
echo.
echo Generating HTML reports...
call npx artillery report "performance/reports/frontend-%TIMESTAMP%.json" --output "performance/reports/frontend-%TIMESTAMP%.html"
call npx artillery report "performance/reports/flows-%TIMESTAMP%.json" --output "performance/reports/flows-%TIMESTAMP%.html"
call npx artillery report "performance/reports/blockchain-%TIMESTAMP%.json" --output "performance/reports/blockchain-%TIMESTAMP%.html"

echo.
echo ===================================
echo Tests completed!
echo ===================================
echo.
echo Reports generated:
echo   - performance/reports/frontend-%TIMESTAMP%.html
echo   - performance/reports/flows-%TIMESTAMP%.html
echo   - performance/reports/blockchain-%TIMESTAMP%.html
echo.
echo Open these files in your browser to view detailed results.
pause

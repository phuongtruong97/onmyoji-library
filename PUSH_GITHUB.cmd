@echo off
setlocal DisableDelayedExpansion
chcp 65001 >nul
title Thuc Than Luc - GitHub
cd /d "%~dp0" || goto :error
if not exist ".git" goto :wrong
set "branch="
for /f "delims=" %%B in ('git symbolic-ref --quiet --short HEAD') do set "branch=%%B"
if not "%branch%"=="main" goto :wrong
set "verified="
for /f "delims=" %%R in ('git remote get-url --push --all github') do (
 if not "%%R"=="https://github.com/phuongtruong97/onmyoji-library.git" goto :wrong
 set "verified=1"
)
if not defined verified goto :wrong
for %%F in (MERGE_HEAD CHERRY_PICK_HEAD REVERT_HEAD rebase-merge rebase-apply) do if exist ".git\%%F" goto :busy
echo.
echo    THỨC THẦN LỤC  /  phuongtruong97/onmyoji-library  /  main
echo.
git --no-pager -c core.quotePath=false status --short --branch -uall || goto :error
echo.
echo Các commit đang chờ đẩy theo lần đồng bộ gần nhất
git --no-pager log --oneline github/main..HEAD || goto :error
if /i "%~1"=="--check" exit /b 0
echo.
echo Y = Commit toàn bộ thay đổi trên, gồm tệp mới và tệp đã xóa, rồi push.
echo N = Hủy, giữ nguyên trạng thái Git.
choice /c YN /n /m "Đẩy lên GitHub? [Y/N] "
if not "%errorlevel%"=="1" exit /b 0
git add -A -- . || goto :error
git diff --cached --quiet --exit-code
if errorlevel 2 goto :error
if not errorlevel 1 goto :push
git commit -m "Cập nhật Thức Thần Lục - %date% %time:~0,5%" || goto :error
:push
git push github refs/heads/main:refs/heads/main || goto :rejected
echo Đã đồng bộ nhánh main lên GitHub.
pause
exit /b 0
:wrong
echo Không tìm thấy Git, sai kho GitHub hoặc nhánh hiện tại khác main.
goto :error
:busy
echo Hãy hoàn tất thao tác Git đang dang dở trước khi push.
goto :error
:rejected
echo Push thất bại. Commit vẫn còn trên máy. Kiểm tra thông báo Git rồi thử lại.
:error
echo Chưa xác nhận được việc đồng bộ lên GitHub.
pause
exit /b 1

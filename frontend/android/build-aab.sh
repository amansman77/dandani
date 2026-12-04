#!/bin/bash
set +x
set -euo pipefail

readonly upload_valid_from=20261206134400 # 2026-12-06 22:44 KST
readonly upload_alias=upload
# 공개 인증서 dandani-upload-certificate.pem의 SHA-256 지문.
readonly upload_fingerprint='BF:BC:A6:5B:3E:B4:60:E8:1B:38:AF:EA:77:80:38:81:90:C8:DB:8C:D6:DE:CA:C0:C0:5B:9C:B3:D7:33:5D:87'

fail() {
    printf '빌드 중단 — %s\n' "$1" >&2
    exit 1
}

check_clean_tree() {
    local changes
    changes=$(git -C ../.. status --porcelain --untracked-files=all) ||
        fail 'Git 작업 트리를 확인하지 못했습니다.'
    [[ -z $changes ]] || fail '미커밋 변경을 먼저 정리하세요.'
}

check_release_config() {
    local target_sdk
    grep -Eq '^[[:space:]]*versionCode[[:space:]]+23[[:space:]]*$' app/build.gradle ||
        fail 'versionCode는 23이어야 합니다.'
    grep -Eq '^[[:space:]]*versionName[[:space:]]+"1\.1\.0"[[:space:]]*$' app/build.gradle ||
        fail 'versionName은 1.1.0이어야 합니다.'
    grep -Eq '^[[:space:]]*targetSdkVersion[[:space:]]+rootProject\.ext\.targetSdkVersion[[:space:]]*$' app/build.gradle ||
        fail '앱의 targetSdkVersion 참조를 확인하세요.'
    target_sdk=$(awk '$1 == "targetSdkVersion" && $2 == "=" && NF == 3 { print $3 }' variables.gradle)
    [[ $target_sdk =~ ^[1-9][0-9]*$ && $target_sdk -ge 36 ]] ||
        fail 'targetSdkVersion은 36 이상이어야 합니다.'
    printf 'Android 1.1.0(23), targetSdk %s 확인\n' "$target_sdk"
}

check_upload_time() {
    local now
    now=$(date -u +%Y%m%d%H%M%S) || fail '현재 UTC 시각을 읽을 수 없습니다.'
    [[ $now =~ ^[1-9][0-9]{13}$ ]] || fail '현재 UTC 시각의 형식을 확인하세요.'
    [[ $now -lt $upload_valid_from ]] || return 0
    [[ $mode == --dry-run ]] || fail '업로드 키는 2026-12-06 22:44 KST부터 유효합니다.'
    printf '예정 — 2026-12-06 22:44 KST부터 업로드 키 사용 가능\n'
}

certificate_fingerprint() {
    LC_ALL=C keytool -J-Duser.language=en -J-Duser.country=US -printcert "$@" 2>/dev/null |
        awk '$1 == "SHA256:" { print $2 }'
}

load_upload_key() {
    [[ $keystore == /* ]] || fail '업로드 키스토어의 절대 경로를 지정하세요.'
    [[ -f $keystore && -r $keystore ]] || fail '업로드 키스토어 파일을 읽을 수 없습니다.'
    if [[ -z $password ]]; then
        password=$(security find-generic-password -a dandani -s dandani-upload-key -w 2>/dev/null) ||
            fail '키체인 또는 DANDANI_AAB_STORE_PASSWORD에서 업로드 키 암호를 읽을 수 없습니다.'
    fi
    [[ -n $password ]] || fail '업로드 키 암호가 비어 있습니다.'

    local certificate
    certificate=$(DANDANI_AAB_STORE_PASSWORD="$password" keytool -exportcert         -storetype PKCS12 -keystore "$keystore" -alias "$upload_alias"         -storepass:env DANDANI_AAB_STORE_PASSWORD 2>/dev/null | certificate_fingerprint) ||
        fail '키스토어 암호와 upload 별칭을 확인하세요.'
    [[ $certificate == "$upload_fingerprint" ]] ||
        fail '키스토어 지문이 새 업로드 인증서와 일치하지 않습니다.'
}

verify_bundle() {
    local certificate
    [[ -s $bundle ]] || fail 'AAB가 생성되지 않았습니다.'
    # AAB는 JAR 서명을 사용합니다. 업로드 인증서를 신뢰점으로 사용해 자체 서명도 검사합니다.
    DANDANI_AAB_STORE_PASSWORD="$password" jarsigner -verify -strict         -storetype PKCS12 -keystore "$keystore" -storepass:env DANDANI_AAB_STORE_PASSWORD         "$bundle" "$upload_alias" >/dev/null 2>&1 || fail 'AAB 서명 검증에 실패했습니다.'
    certificate=$(certificate_fingerprint -jarfile "$bundle") ||
        fail 'AAB의 서명 인증서를 읽을 수 없습니다.'
    [[ $certificate == "$upload_fingerprint" ]] ||
        fail 'AAB 서명 지문이 새 업로드 인증서와 일치하지 않습니다.'
}

cleanup() {
    if [[ $discard_bundle == yes ]]; then
        rm -f -- "$bundle"
    fi
    rmdir -- "$lock"
}

build_bundle() {
    mkdir -p -- build
    mkdir -- "$lock" 2>/dev/null || fail '이 작업 트리에서 AAB 빌드 잠금을 획득하지 못했습니다.'
    trap cleanup EXIT
    trap 'exit 130' INT
    trap 'exit 143' TERM

    (cd .. && npm run build && npx --no-install cap sync android) ||
        fail '웹 빌드 또는 Android 동기화에 실패했습니다.'
    check_clean_tree
    rm -f -- "$bundle"
    discard_bundle=yes
    DANDANI_AAB_KEYSTORE="$keystore" DANDANI_AAB_STORE_PASSWORD="$password" \
        ./gradlew --no-daemon --no-configuration-cache --no-build-cache :app:bundleRelease ||
        fail 'Gradle bundleRelease가 실패했습니다.'
    verify_bundle

    local checksum
    checksum=$(shasum -a 256 -- "$bundle") || fail 'AAB SHA-256 계산에 실패했습니다.'
    discard_bundle=no
    printf 'AAB 경로 %s\nSHA-256 %s\n' "$bundle" "${checksum%% *}"
}

mode=${1:-}
[[ $# -eq 0 || ( $# -eq 1 && $mode == --dry-run ) ]] ||
    fail '사용법은 frontend/android/build-aab.sh [--dry-run]입니다.'

# 웹 빌드와 Capacitor에 서명 암호를 상속하지 않습니다.
unset password
password=${DANDANI_AAB_STORE_PASSWORD:-}
unset DANDANI_AAB_STORE_PASSWORD
keystore=${DANDANI_AAB_KEYSTORE:-"$HOME/Library/Application Support/yetimates/keys/dandani-upload.jks"}
unset DANDANI_AAB_KEYSTORE

check_upload_time
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
check_clean_tree
check_release_config
if [[ $mode == --dry-run ]]; then
    printf '사전 점검 완료 — 키 접근, 웹 빌드, 동기화, Gradle 및 서명 생략\n'
    exit 0
fi

if [[ -n ${JAVA_HOME:-} ]]; then
    export PATH="$JAVA_HOME/bin:$PATH"
fi
for tool in keytool jarsigner shasum npm npx; do
    command -v "$tool" >/dev/null || fail "필요한 명령을 찾을 수 없습니다 ($tool)."
done
load_upload_key

readonly bundle="$PWD/app/build/outputs/bundle/release/app-release.aab"
readonly lock="$PWD/build/aab-release.lock"
discard_bundle=no
build_bundle

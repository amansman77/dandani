#!/bin/bash
set -euo pipefail

source_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
fixture=$(mktemp -d)
trap 'rm -rf -- "$fixture"' EXIT
mkdir -p "$fixture/bin" "$fixture/frontend/android/app"
cd -- "$fixture/frontend/android"
cp "$source_dir"/{build-aab.sh,variables.gradle} .
cp "$source_dir/app/build.gradle" app/
touch "$fixture/sample key.p12"

export TRACE="$fixture/trace"
export JAVA_HOME="$fixture"
export DANDANI_AAB_KEYSTORE="$fixture/sample key.p12"
export TEST_NOW=20261206134359
export TEST_CHANGES=
export TEST_BAD_SIGNER=no
unset DANDANI_AAB_STORE_PASSWORD

cat > "$fixture/bin/stub" <<'STUB'
#!/bin/bash
set -euo pipefail
tool=${0##*/}
case "$tool" in
    date) [[ $* == '-u +%Y%m%d%H%M%S' ]]; printf '%s\n' "$TEST_NOW"; exit ;;
    git) printf '%s' "$TEST_CHANGES"; exit ;;
esac

printf '%s\n' "$tool" >> "$TRACE"
case "$tool" in
    security) printf '%s\n' 'fixture password' ;;
    keytool)
        if [[ $1 == -exportcert ]]; then
            [[ $DANDANI_AAB_STORE_PASSWORD == 'fixture password' && $* == *'-alias upload'* ]]
            printf 'fixture certificate'
        else
            if [[ $* == *-jarfile* ]]; then
                if [[ $TEST_BAD_SIGNER == yes ]]; then
                    printf 'SHA256: mismatched certificate\n'
                    exit
                fi
            else
                [[ $(cat) == 'fixture certificate' ]]
            fi
            printf 'SHA256: BF:BC:A6:5B:3E:B4:60:E8:1B:38:AF:EA:77:80:38:81:90:C8:DB:8C:D6:DE:CA:C0:C0:5B:9C:B3:D7:33:5D:87\n'
        fi
        ;;
    npm|npx)
        [[ -z ${DANDANI_AAB_STORE_PASSWORD+x} && $PWD == */frontend ]]
        if [[ $tool == npm ]]; then
            [[ $* == 'run build' ]]
        else
            [[ $* == '--no-install cap sync android' ]]
        fi
        ;;
    gradlew)
        [[ $DANDANI_AAB_STORE_PASSWORD == 'fixture password' && -f $DANDANI_AAB_KEYSTORE ]]
        [[ $* == *':app:bundleRelease' ]]
        mkdir -p app/build/outputs/bundle/release
        printf 'fixture artifact' > app/build/outputs/bundle/release/app-release.aab
        ;;
    jarsigner)
        [[ $DANDANI_AAB_STORE_PASSWORD == 'fixture password' && $* == '-verify -strict '* && $* == *' upload' ]]
        ;;
esac
STUB
chmod +x "$fixture/bin/stub"
for tool in date git security keytool npm npx jarsigner; do
    ln -s stub "$fixture/bin/$tool"
done
ln -s "$fixture/bin/stub" gradlew
export PATH="$fixture/bin:$PATH"

expect_failure() {
    local expected=$1
    shift
    if bash build-aab.sh "$@" > "$fixture/output" 2>&1; then
        printf '실패를 예상한 검사에서 성공했습니다 (%s).\n' "$expected" >&2
        exit 1
    fi
    grep -q "$expected" "$fixture/output"
}

bash build-aab.sh --dry-run > "$fixture/output"
grep -q 'targetSdk 36 확인' "$fixture/output"
grep -q '예정' "$fixture/output"
test ! -e "$TRACE"
expect_failure '2026-12-06 22:44 KST'
TEST_CHANGES='?? untracked' expect_failure '미커밋 변경' --dry-run
cp app/build.gradle "$fixture/app.gradle"
sed 's/versionCode 23/versionCode 22/' "$fixture/app.gradle" > app/build.gradle
expect_failure 'versionCode는 23' --dry-run
mv "$fixture/app.gradle" app/build.gradle
cp variables.gradle "$fixture/variables.gradle"
sed 's/targetSdkVersion = 36/targetSdkVersion = 35/' "$fixture/variables.gradle" > variables.gradle
expect_failure 'targetSdkVersion은 36 이상' --dry-run
mv "$fixture/variables.gradle" variables.gradle
test ! -e "$TRACE"

export TEST_NOW=20261206134400
bash build-aab.sh > "$fixture/output"
grep -q '^AAB 경로 .*app-release.aab$' "$fixture/output"
grep -Eq '^SHA-256 [a-f0-9]{64}$' "$fixture/output"
[[ $(cat "$fixture/output") != *'fixture password'* ]]
grep -v '^keytool$' "$TRACE" | diff -u - <(printf '%s\n' security npm npx gradlew jarsigner)
test ! -e build/aab-release.lock

TEST_BAD_SIGNER=yes DANDANI_AAB_STORE_PASSWORD='fixture password' \
    expect_failure 'AAB 서명 지문이 새 업로드 인증서와 일치하지 않습니다'
[[ $(cat "$fixture/output") != *'fixture password'* ]]
test ! -e app/build/outputs/bundle/release/app-release.aab
test ! -e build/aab-release.lock
printf 'Android AAB 빌드 스크립트 테스트 통과\n'

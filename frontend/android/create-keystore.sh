#!/bin/bash
set +x
set -eu
umask 077

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
keystore_path=app/dandani-release-key.jks
properties_path=keystore.properties
key_alias=dandani-key

if [[ -e $keystore_path || -e $properties_path ]]; then
    echo '키스토어 또는 서명 설정 파일이 이미 있습니다.' >&2
    exit 1
fi

password=${KEYSTORE_PASSWORD:-}
unset KEYSTORE_PASSWORD
# PKCS12 uses the same password for the keystore and the key.
if [[ -z $password ]]; then
    if ! IFS= read -rsp '키스토어 및 키 암호: ' password; then
        echo '키스토어 암호를 입력하거나 KEYSTORE_PASSWORD를 설정하세요.' >&2
        exit 1
    fi
    printf '\n' >&2
fi
if ! (LC_ALL=C; [[ ${#password} -ge 6 && $password != *[![:print:]]* ]]); then
    echo '암호는 출력 가능한 ASCII 문자 6자 이상이어야 합니다.' >&2
    exit 1
fi

mkdir -p build
staging_dir=$(mktemp -d build/keystore.XXXXXXXX)
keystore_name=${keystore_path##*/}
trap 'rm -rf -- "$staging_dir"' EXIT
if ! KEYSTORE_PASSWORD="$password" keytool -genkeypair \
    -storetype PKCS12 -keystore "$staging_dir/$keystore_name" \
    -alias "$key_alias" -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass:env KEYSTORE_PASSWORD \
    -dname 'CN=Dandani Team, OU=Development, O=Yetimates, L=Seoul, ST=Seoul, C=KR' </dev/null; then
    echo '키스토어 생성에 실패했습니다.' >&2
    exit 1
fi

# Gradle reads these values with java.util.Properties.
escaped_password=${password//\\/\\\\}
escaped_password=${escaped_password// /\\ }
printf 'storeFile=%s\nstorePassword=%s\nkeyAlias=%s\nkeyPassword=%s\n' \
    "$keystore_path" "$escaped_password" "$key_alias" "$escaped_password" > "$staging_dir/$properties_path"

ln "$staging_dir/$keystore_name" app/
if ! ln "$staging_dir/$properties_path" .; then
    rm -f -- "$keystore_path"
    exit 1
fi
echo "키스토어 생성 완료: $keystore_path"

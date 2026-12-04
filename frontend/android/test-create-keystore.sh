#!/bin/bash
set -eu

script_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
test_dir=$(mktemp -d)
trap 'rm -rf -- "$test_dir"' EXIT
mkdir -p "$test_dir/bin" "$test_dir/project/app"
cp "$script_dir/create-keystore.sh" "$test_dir/project/"
cd "$test_dir"

cat > bin/keytool <<'KEYTOOL'
#!/bin/bash
set -eu
[[ ${KEYSTORE_PASSWORD:-} == '  sample\value' ]] || exit 2
while [[ $# -gt 0 ]]; do
    case "$1" in
        -storepass:env) [[ $2 == KEYSTORE_PASSWORD ]] || exit 2; shift ;;
        -storepass|-keypass) exit 2 ;;
        -keystore) output=$2; shift ;;
    esac
    shift
done
[[ ${FAIL_KEYTOOL:-0} == 0 ]] || exit 1
touch "$output"
KEYTOOL
chmod +x bin/keytool
export PATH="$test_dir/bin:$PATH"
export KEYSTORE_PASSWORD='  sample\value'

if FAIL_KEYTOOL=1 bash project/create-keystore.sh >/dev/null 2>&1; then
    echo 'Expected keytool failure to abort creation.' >&2
    exit 1
fi
if [[ -e project/keystore.properties || -e project/app/dandani-release-key.jks ]]; then
    echo 'Keytool failure left signing files behind.' >&2
    exit 1
fi

bash project/create-keystore.sh >/dev/null 2>&1
test -f project/app/dandani-release-key.jks
diff -q project/keystore.properties - >/dev/null <<'PROPERTIES'
storeFile=app/dandani-release-key.jks
storePassword=\ \ sample\\value
keyAlias=dandani-key
keyPassword=\ \ sample\\value
PROPERTIES

if bash project/create-keystore.sh >/dev/null 2>&1; then
    echo 'Expected existing signing files to prevent replacement.' >&2
    exit 1
fi
mkdir -p prompt-project/app
cp "$script_dir/create-keystore.sh" prompt-project/
printf '%s\n' "$KEYSTORE_PASSWORD" |
    env -u KEYSTORE_PASSWORD bash prompt-project/create-keystore.sh >/dev/null 2>&1
cmp -s project/keystore.properties prompt-project/keystore.properties
echo 'Keystore script regression test passed.'

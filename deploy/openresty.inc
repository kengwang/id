# Resolve the representation at server level. Keep try_files out of nested if locations.
set $kwid_home /index.html;
if ($http_user_agent ~* "^curl/") { set $kwid_home /me.txt; }
if ($http_accept !~* "(^$|\*/\*)") { set $kwid_home /index.html; }
if ($http_accept ~* "text/plain") { set $kwid_home /me.txt; }
if ($http_accept ~* "text/html") { set $kwid_home /index.html; }
location = / {
    gzip_static on;
    add_header Vary "Accept, User-Agent" always;
    add_header Cache-Control "no-store" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    try_files $kwid_home =404;
}
location ^~ /keys/ {
    types {
        text/html html;
        application/json json;
        text/plain pub asc pem crt;
    }
    default_type text/plain;
    charset utf-8;
    add_header Access-Control-Allow-Origin "*" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Cache-Control "no-cache" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    try_files $uri $uri/ =404;
}
location = /_nuxt/builds/latest.json {
    expires -1;
    try_files $uri =404;
}
location ^~ /_nuxt/ {
    gzip_static on;
    add_header Cache-Control "public, max-age=31536000, immutable";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    try_files $uri =404;
}
location / {
    gzip_static on;
    expires -1;
    try_files $uri $uri/ =404;
}

#!/usr/bin/env bash
# NFR-03 evidence. Usage: bash deploy/loadtest.sh <alb-dns-name>
# Writes raw outputs to loadtest-results/ so the report quotes real numbers.
set -euo pipefail
ALB="${1:?pass the ALB DNS name}"
OUT=loadtest-results; mkdir -p "$OUT"

echo "== Traffic distribution (10 requests) ==" | tee "$OUT/distribution.txt"
for i in $(seq 1 10); do curl -s "http://$ALB/health"; echo; done | tee -a "$OUT/distribution.txt"

echo "== Baseline: 500 requests, concurrency 10 ==" | tee "$OUT/ab-baseline.txt"
ab -n 500 -c 10 "http://$ALB/health" | tee -a "$OUT/ab-baseline.txt"

echo "== Higher load: 5000 requests, concurrency 100 ==" | tee "$OUT/ab-high.txt"
ab -n 5000 -c 100 "http://$ALB/health" | tee -a "$OUT/ab-high.txt"

grep -hE "Requests per second|Time per request|Failed requests|Non-2xx" "$OUT"/ab-*.txt
date -u +"Finished %Y-%m-%dT%H:%M:%SZ (use this window in CloudWatch)"

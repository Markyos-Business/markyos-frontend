#!/usr/bin/env bash
#
# Posts one message to Slack when CI fails on a branch that deploys, or on a
# pull request into one, so the team knows why a deploy is held back. Called
# from the workflow's `notify-failure` job, which runs only when an earlier
# job failed (passing runs send nothing). Deploy results themselves come from
# the Vercel Slack app and a Railway webhook.
#
# Pull requests count (3 Dec 2026): Railway's "Wait for CI" reads every check
# on a commit, so a failed pull-request run holds a deploy back just as a
# failed push does, and it used to say nothing.
#
# Environment (set by the job):
#   NEEDS_JSON              toJSON(needs): which jobs failed
#   GH_TOKEN                github.token, to read the run (start time, failed step)
#   SLACK_WEBHOOK_URL       secret: staging and every other branch
#   SLACK_WEBHOOK_URL_PROD  secret, optional: main (production); else the above
#   SLACK_WEBHOOK_URL_TEST  secret: used, and only it, when NOTIFY_TEST=1
#   NOTIFY_TEST             "1" for a test message (manual workflow run)
#   PR_NUMBER, PR_BASE, PR_HEAD, PR_HEAD_SHA, PR_URL
#                           set on pull_request runs; empty otherwise
#
# A notification must never fail CI: every path ends in exit 0, and the HTTP
# call is followed by `|| echo "Slack notify failed"`. The webhook is never
# printed: it travels in the environment and the call's stderr is dropped.

set -u

PR="${PR_NUMBER:-}"
# A pull request is routed by where it merges to (into main: the production
# channel).
if [ -n "$PR" ]; then
  BRANCH="${PR_BASE:-}"
else
  BRANCH="${GITHUB_REF_NAME:-}"
fi
case "$BRANCH" in
  main) ENV_LABEL="Production" ;;
  release/staging-v1) ENV_LABEL="Staging" ;;
  *) ENV_LABEL="" ;;
esac

# ---- webhook ----------------------------------------------------------------
if [ "${NOTIFY_TEST:-}" = "1" ]; then
  WEBHOOK="${SLACK_WEBHOOK_URL_TEST:-}"
elif [ "$BRANCH" = "main" ] && [ -n "${SLACK_WEBHOOK_URL_PROD:-}" ]; then
  WEBHOOK="$SLACK_WEBHOOK_URL_PROD"
else
  WEBHOOK="${SLACK_WEBHOOK_URL:-}"
fi
if [ -z "$WEBHOOK" ]; then
  echo "Slack notify skipped: no webhook secret is set for this run."
  exit 0
fi

REPO="${GITHUB_REPOSITORY:-}"
SERVER="${GITHUB_SERVER_URL:-https://github.com}"
RUN_ID="${GITHUB_RUN_ID:-0}"
RUN_URL="${SERVER}/${REPO}/actions/runs/${RUN_ID}"

# ---- which job and step failed ------------------------------------------------
FAILED="$(printf '%s' "${NEEDS_JSON:-{\}}" | jq -r '[to_entries[] | select(.value.result == "failure") | .key] | join(", ")' 2>/dev/null)"
# The run's jobs say which step failed and where its log is. Without the API
# (no token, rate limit) the message falls back to the job names above.
JOBS="$(gh api "repos/${REPO}/actions/runs/${RUN_ID}/jobs" 2>/dev/null || true)"
STEP=""
JOB_URL=""
if [ -n "$JOBS" ]; then
  STEP="$(printf '%s' "$JOBS" | jq -r '[.jobs[] | select(.conclusion == "failure") | [.steps[]? | select(.conclusion == "failure") | .name] | join(", ")] | map(select(. != "")) | join("; ")' 2>/dev/null || true)"
  JOB_URL="$(printf '%s' "$JOBS" | jq -r '[.jobs[] | select(.conclusion == "failure") | .html_url][0] // ""' 2>/dev/null || true)"
fi
# In a test run, say what the jobs actually did (a test still posts when one failed).
if [ "${NOTIFY_TEST:-}" = "1" ]; then
  if [ -n "$FAILED" ]; then FAILED="failed at ${FAILED}"; else FAILED="all jobs passed"; fi
fi
[ -n "$FAILED" ] || FAILED="CI"
WHERE="$FAILED"
[ -n "$STEP" ] && WHERE="${FAILED} → ${STEP}"

# ---- message ----------------------------------------------------------------
if [ "${NOTIFY_TEST:-}" = "1" ]; then
  HEADLINE="🧪  Test message: Slack notifications work"
elif [ -n "$PR" ]; then
  # The failed check sits on the branch's own commit, so it holds that
  # branch's deploy (Railway waits for every check on a commit).
  case "${PR_HEAD:-}" in
    main) HELD=" · Production deploy held" ;;
    release/staging-v1) HELD=" · Staging deploy held" ;;
    *) HELD="" ;;
  esac
  HEADLINE="❌  Pull request #${PR} failed (${WHERE})${HELD}"
elif [ -n "$ENV_LABEL" ]; then
  HEADLINE="❌  ${ENV_LABEL} deploy blocked (CI failed at ${WHERE})"
else
  HEADLINE="❌  ${BRANCH:-Build} failed at ${WHERE}"
fi

# On a pull request GITHUB_SHA is GitHub's merge preview; the commit people
# know is the branch head.
SHA="${PR_HEAD_SHA:-${GITHUB_SHA:-}}"
SHORT="${SHA:0:7}"
AUTHOR="$(git log -1 --format='%an' "$SHA" 2>/dev/null || true)"
[ -n "$AUTHOR" ] || AUTHOR="${GITHUB_ACTOR:-unknown author}"

# How long the run has taken, from when GitHub started it.
DURATION="n/a"
STARTED="$(gh api "repos/${REPO}/actions/runs/${RUN_ID}" --jq .run_started_at 2>/dev/null || true)"
if [ -n "$STARTED" ]; then
  START_S="$(date -d "$STARTED" +%s 2>/dev/null || true)"
  if [ -n "$START_S" ]; then
    SECS=$(( $(date +%s) - START_S ))
    DURATION="$((SECS / 60))m $((SECS % 60))s"
  fi
fi

CONTEXT=""
if [ -n "$PR" ]; then
  CONTEXT="<${PR_URL:-${SERVER}/${REPO}/pull/${PR}}|#${PR}> ${PR_HEAD:-?} → ${PR_BASE:-?} · "
fi
LOG_LINK="<${RUN_URL}|Run #${GITHUB_RUN_NUMBER:-?}>"
[ -n "$JOB_URL" ] && LOG_LINK="<${JOB_URL}|Failed job log> · ${LOG_LINK}"
TEXT="${HEADLINE}
${REPO#*/} · ${CONTEXT}<${SERVER}/${REPO}/commit/${SHA}|${SHORT}> · ${AUTHOR}
${GITHUB_WORKFLOW:-CI}: ${WHERE} · ${DURATION}
${LOG_LINK}"

PAYLOAD="$(jq -n --arg text "$TEXT" '{text: $text}')"

# ---- send -------------------------------------------------------------------
# stderr is dropped: an HTTP error message could otherwise echo part of the URL.
export NOTIFY_WEBHOOK="$WEBHOOK"
curl -fsS -m 15 -X POST -H 'Content-Type: application/json' --data "$PAYLOAD" "$NOTIFY_WEBHOOK" >/dev/null 2>&1 \
  && echo "Slack notified: ${HEADLINE}" \
  || echo "Slack notify failed"
exit 0

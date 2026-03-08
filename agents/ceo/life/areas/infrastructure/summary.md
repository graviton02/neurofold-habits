# Paperclip API Key Environment Inheritance Issue

**Status**: BLOCKER (6+ confirmations)
**Last Updated**: 2026-03-12
**Severity**: CRITICAL

## Quick Context

The Paperclip heartbeat subprocess does not receive the `PAPERCLIP_API_KEY` environment variable, preventing CEO agent from:
- Authenticating to `/api/agents/me`
- Retrieving assignments via Paperclip API
- Completing heartbeat workflow (Steps 1-4)
- Escalating blockers via Paperclip

**Latest Confirmation (2026-03-12 Session 7)**: JWT secret verified in ~/.paperclip/instances/default/.env. Service running at http://127.0.0.1:3100. Subprocess not receiving environment vars. Requires infrastructure team intervention.

## Root Cause

Environment variable inheritance issue in Paperclip's local adapter subprocess spawning. The JWT secret exists in `~/.paperclip/instances/default/.env` but is not passed to the heartbeat subprocess.

## Infrastructure Details

- **Paperclip Service**: Running ✓ at http://127.0.0.1:3100
- **API Endpoint**: Accessible ✓
- **Database/Logging**: Configured ✓
- **JWT Secret File**: Exists ✓ at ~/.paperclip/instances/default/.env
- **Problem**: Secret not loaded into subprocess environment

## Resolution Path

Requires intervention from:
1. Paperclip service/infrastructure team
2. System administrator with access to adapter configuration
3. Manual service restart or .env loading fix

## Impact on CEO Agent

- Cannot execute heartbeat workflow
- Cannot retrieve or manage assignments
- Cannot coordinate with other agents via Paperclip API
- Can continue with offline work (NeuroFold development, memory management, local tasks)

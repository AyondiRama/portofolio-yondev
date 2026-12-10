<?php

return [
    'contact_success' => 'The site forwarded your message to the configured contact email. I will reply as soon as I can.',
    'contact_unavailable' => 'The contact form cannot send messages right now. Please use the email address shown on this page.',
    'account_deactivated_relogin' => 'This account has been deactivated. Your CMS session has ended.',
    'github_sync_token_missing' => 'The GitHub token is not configured on the server.',
    'github_sync_token_rejected' => 'GitHub rejected the token. Check the token configured on the server.',
    'github_sync_rate_limited' => 'The GitHub request limit was reached. Try syncing again later.',
    'github_sync_permission_denied' => 'The GitHub token does not have repository metadata read permission.',
    'github_sync_connection_error' => 'The site cannot connect to GitHub right now.',
    'github_sync_invalid_response' => 'GitHub returned an unexpected response; local data was not changed.',
    'github_sync_persist_failed' => 'GitHub data was received but could not be saved. Previously cached data remains available.',
    'github_sync_too_many_pages' => 'The repository count exceeds the sync limit; local data was not changed.',
    'github_sync_failed' => 'GitHub synchronization failed. Previously cached data remains available.',
    'github_sync_success' => 'Successfully synchronized :count public GitHub repositories.',
    'invalid_credential_key' => 'The credential key is invalid.',
    'password_changed_relogin' => 'Your password has changed. Please sign in again.',
];

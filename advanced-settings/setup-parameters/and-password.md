---
description: Sets a password to view a stream or to join a room
---

# \&password

General Option! ([`&push`](../../source-settings/push.md), [`&room`](../../general-settings/room.md), [`&view`](../view-parameters/view.md), [`&director`](../../viewers-settings/director.md))

## Aliases

* `&pass`
* `&pw`
* `&p`

## Options

Example: `&password=PASSWORD123`

<table><thead><tr><th width="335">Value</th><th>Description</th></tr></thead><tbody><tr><td>(no value given)</td><td>prompts you to select a password</td></tr><tr><td>(string)</td><td>Case-sensitive password</td></tr></tbody></table>

## Details

To make your stream or your room more secure, you can set a password by adding `&password=xxx` to the URL.

If no password value is provided via the URL parameter, the system will prompt for one when connecting.

![](<../../.gitbook/assets/image (8) (4).png>)

You will want to add the password value to the URL if loading it into OBS.

Passwords apply to both Stream IDs and Room IDs.

When building a link yourself, URL-encode spaces and reserved characters in the password value.

{% hint style="info" %}
Passwords are case-sensitive. On mobile, check for automatic capitalization when entering one.
{% endhint %}

### Hiding passwords from server logs

For additional security, you can place the password in the URL **fragment** (after `#`) instead of the query string (after `?`). Fragment parameters are never sent to the server, keeping them hidden from Cloudflare logs:

```
https://vdo.ninja/?push=cam1#p=mysecretpassword
```

You can combine this with a hash fallback in case the fragment is stripped during URL sharing:

```
https://vdo.ninja/?push=cam1&hash=ecdb#p=secret
```

If the fragment survives, `p=secret` is used directly. If stripped, the user is prompted to enter a password, which is then validated against `&hash`.

See [Fragment URL Parameters](../../help/privacy-and-security-details/fragment-url-parameters.md) for more details.

### Using hashed passwords

Add [`&hash=HASH_VALUE`](../../newly-added-parameters/and-hash.md) to an invite to check the password the guest enters. Share the password separately.

The check uses the first 1 to 6 hexadecimal characters of a hash of the encoded password and site salt. On vdo.ninja the default salt is `vdo.ninja`. A shorter value reveals less of the hash but can also match a mistyped password.

Use this link to get the hash for the password:\
[https://vdo.ninja/examples/changepass.html](https://vdo.ninja/examples/changepass.html)

## Related

{% content-ref url="../../help/privacy-and-security-details/fragment-url-parameters.md" %}
[fragment-url-parameters.md](../../help/privacy-and-security-details/fragment-url-parameters.md)
{% endcontent-ref %}

{% content-ref url="../../newly-added-parameters/and-hash.md" %}
[and-hash.md](../../newly-added-parameters/and-hash.md)
{% endcontent-ref %}

{% content-ref url="../../director-settings/codirector.md" %}
[codirector.md](../../director-settings/codirector.md)
{% endcontent-ref %}

{% content-ref url="../settings-parameters/and-prompt.md" %}
[and-prompt.md](../settings-parameters/and-prompt.md)
{% endcontent-ref %}

{% content-ref url="../director-parameters/and-maindirectorpassword.md" %}
[and-maindirectorpassword.md](../director-parameters/and-maindirectorpassword.md)
{% endcontent-ref %}

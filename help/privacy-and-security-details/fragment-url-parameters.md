---
description: Hide URL parameters from server logs using fragment URLs
---

# Fragment URL Parameters

Put a password after the first `#` in a VDO.Ninja link to keep it out of the HTTP request for the page.

```
https://vdo.ninja/?push=cam1#p=secret
```

The web host receives `/?push=cam1` when the page loads. The browser passes `p=secret` to the app locally. Anyone who receives the full link or sees the address bar can still read the password. To keep it out of the link altogether, have participants enter it when prompted. [How URL fragments work](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment).

### More than one parameter

Use `&` between parameters after the first `#`. If the same parameter name appears in both the query and fragment, the fragment value wins.

```
https://vdo.ninja/?push=cam1#room=myroom&p=secret
```

The fragment only changes how the parameters reach the page. Features can still use those values in later connections. For example, joining a room uses signaling to find the other participants.

### If the sharing app strips the fragment

Include the matching password hash before the `#`. For example, on vdo.ninja the password `secret` gives the four-character hash `ecdb`.

```
https://vdo.ninja/?push=cam1&hash=ecdb#p=secret
```

If the fragment arrives, VDO.Ninja uses the password in it. If the sharing app removes the fragment, the participant is prompted for the password. Generate the hash for your own password and deployment. [Password hashes](../../newly-added-parameters/and-hash.md).

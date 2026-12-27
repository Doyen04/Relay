type AuthEmail = {
    to: string;
    subject: string;
    label: string;
    url: string;
    html: string;
    text: string;
};

type TemplateInput = {
    heading: string;
    description: string;
    button: string;
    note: string;
    url: string;
};

function escapeHtml(value: string) {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function renderTemplate(input: TemplateInput) {
    const url = escapeHtml(input.url);
    const heading = escapeHtml(input.heading);
    const description = escapeHtml(input.description);
    const button = escapeHtml(input.button);
    const note = escapeHtml(input.note);

    const html = `<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>${heading} · Relay</title>
</head>
<body style="margin:0;padding:0;background-color:#fcf6e9;font-family:Arial,Helvetica,sans-serif;color:#29183e;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#fcf6e9;font-size:1px;line-height:1px;mso-hide:all;">${description}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background-color:#fcf6e9;">
        <tr>
            <td align="center" style="padding:32px 16px;">
                <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;background-color:#ffffff;border:1px solid #e9dcf8;border-radius:16px;">
                    <tr>
                        <td style="padding:22px 30px;background-color:#29183e;border-radius:16px 16px 0 0;">
                            <span style="font-size:22px;line-height:28px;font-weight:700;letter-spacing:0.2px;color:#ffffff;">Relay</span>
                            <span style="display:block;padding-top:3px;font-size:13px;line-height:18px;color:#e9dcf8;">Church Administration</span>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:34px 30px 30px;">
                            <h1 style="margin:0 0 14px;font-size:25px;line-height:32px;font-weight:700;color:#29183e;">${heading}</h1>
                            <p style="margin:0 0 26px;font-size:16px;line-height:25px;color:#242424;">${description}</p>
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                                <tr>
                                    <td align="center" style="border-radius:9px;background-color:#622ba2;">
                                        <a href="${url}" style="display:inline-block;padding:14px 22px;border:1px solid #622ba2;border-radius:9px;font-size:15px;line-height:20px;font-weight:700;text-decoration:none;color:#ffffff;">${button}</a>
                                    </td>
                                </tr>
                            </table>
                            <p style="margin:25px 0 8px;font-size:13px;line-height:20px;color:#595959;">${note}</p>
                            <p style="margin:0;font-size:13px;line-height:20px;color:#595959;">If the button doesn’t work, copy this link into your browser:</p>
                            <p style="margin:6px 0 0;overflow-wrap:anywhere;font-size:13px;line-height:20px;">
                                <a href="${url}" style="color:#622ba2;text-decoration:underline;">${url}</a>
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:18px 30px;border-top:1px solid #e9dcf8;background-color:#fffaf0;border-radius:0 0 16px 16px;">
                            <p style="margin:0;font-size:12px;line-height:18px;color:#595959;">This is an automated account email from Relay. Please don’t reply to this message.</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;

    const text = `${input.heading}\n\n${input.description}\n\n${input.button}: ${input.url}\n\n${input.note}\n\nIf the button doesn't work, copy this link into your browser:\n${input.url}\n\nThis is an automated account email from Relay. Please don't reply to this message.`;

    return { html, text };
}

async function deliverAuthEmail(email: AuthEmail) {
    if (process.env.NODE_ENV !== "production") {
        console.info(`[auth] ${email.label} for ${email.to}: ${email.url}`);
        return;
    }

    const apiKey = process.env.BREVO_API_KEY;
    const fromEmail = process.env.BREVO_FROM_EMAIL;
    const fromName = process.env.BREVO_FROM_NAME || "Relay";
    if (!apiKey || !fromEmail) {
        throw new Error(
            "Configure BREVO_API_KEY and BREVO_FROM_EMAIL to send auth emails in production.",
        );
    }

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
            "api-key": apiKey,
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: JSON.stringify({
            sender: { name: fromName, email: fromEmail },
            to: [{ email: email.to }],
            subject: email.subject,
            htmlContent: email.html,
            textContent: email.text,
        }),
    });

    if (!response.ok) {
        const details = (await response.text()).slice(0, 500);
        console.error(`Brevo auth email failed (${response.status}): ${details}`);
        throw new Error(`Brevo auth email delivery failed (${response.status}).`);
    }
}

export async function sendVerificationEmail(to: string, url: string) {
    const content = renderTemplate({
        heading: "Confirm your email address",
        description:
            "Verify your email to activate your Relay account and continue to your workspace.",
        button: "Verify email address",
        note: "If you didn’t request a Relay account, you can ignore this email.",
        url,
    });
    await deliverAuthEmail({
        to,
        subject: "Verify your Relay email",
        label: "Verification link",
        url,
        ...content,
    });
}

export async function sendPasswordResetEmail(to: string, url: string) {
    const content = renderTemplate({
        heading: "Reset your password",
        description: "Use the secure link below to choose a new password for your Relay account.",
        button: "Reset password",
        note: "If you didn’t request a password reset, you can ignore this email. Your password won’t change.",
        url,
    });
    await deliverAuthEmail({
        to,
        subject: "Reset your Relay password",
        label: "Password reset link",
        url,
        ...content,
    });
}

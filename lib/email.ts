
import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY
    ? new Resend(process.env.RESEND_API_KEY)
    : null;

export async function sendEmail(to: string, subject: string, html: string) {
    if (resend) {
        try {
            await resend.emails.send({
                from: process.env.RESEND_FROM_EMAIL || 'OneEdu <onboarding@resend.dev>', // Default testing domain
                to,
                subject,
                html
            });
            console.log(`[Email Sent] From: ${process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev'} | To: ${to} | Subject: ${subject}`);
            return true;
        } catch (error) {
            console.error("[Email Failed]", JSON.stringify(error, null, 2));
            return false;
        }
    } else {
        // Dev Mode: Log to console
        console.log("================ EMAIL SIMULATION ================");
        console.log(`To: ${to}`);
        console.log(`Subject: ${subject}`);
        console.log(`Body: ${html}`);
        console.log("==================================================");
        return true;
    }
}
